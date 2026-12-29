import { describe, expect, it } from "vitest";
import { parseCsv } from "@/core/csv/parse";
import { summarizeDataset } from "@/core/dataset/summarize";
import {
  executePipeline,
  PipelineExecutionError,
} from "@/core/pipeline/execute";
import { defaultCleanConfig, type StepResult } from "@/core/pipeline/types";
import {
  createWorkspaceStore,
  currentExportResult,
  type WorkspaceStore,
} from "./workspace-store";

function loadedStore() {
  const store = createWorkspaceStore();
  const table = parseCsv("nama,nilai\nA,2\nB,10\nA,2\nC,");
  store
    .getState()
    .commitImport(store.getState().beginImport()!, {
      name: "data.csv",
      sizeBytes: 30,
      origin: "file",
      table,
      summary: summarizeDataset(table),
    });
  return store;
}
async function run(store: WorkspaceStore) {
  const snapshot = store.getState().startRun();
  if (!snapshot) throw new Error("Expected a runnable snapshot");
  await executePipeline(snapshot, {
    onStepStart: (id) => store.getState().setActiveStep(snapshot.runId, id),
    onStep: (result) => {
      expect(store.getState().acceptStep(result)).toBe(true);
    },
  });
  store.getState().completeRun(snapshot.runId);
  return snapshot;
}

describe("pipeline state and result invalidation", () => {
  it("starts with a five-step identity flow and exports only a complete current run", async () => {
    const store = loadedStore();
    expect(store.getState().flow.steps.map((step) => step.config.kind)).toEqual(
      ["INPUT", "CLEAN", "FILTER", "CHART", "EXPORT"],
    );
    expect(currentExportResult(store.getState())).toBeNull();
    await run(store);
    expect(currentExportResult(store.getState())?.outputRows).toBe(4);
  });
  it("invalidates only changed steps and downstream, preserving valid upstream previews", async () => {
    const store = loadedStore();
    await run(store);
    const upstream = store.getState().results["clean-1"];
    store
      .getState()
      .applyStepConfig("filter-1", {
        kind: "FILTER",
        conditions: [
          { id: "c", columnId: "column-1", operator: "GT", value: "2" },
        ],
      });
    expect(Object.keys(store.getState().results)).toEqual(["input", "clean-1"]);
    expect(store.getState().results["clean-1"]).toBe(upstream);
    expect(currentExportResult(store.getState())).toBeNull();
    expect(store.getState().run.status).toBe("STALE");
    await run(store);
    expect(currentExportResult(store.getState())?.table.rows[0].cells).toEqual([
      "B",
      "10",
    ]);
    store
      .getState()
      .applyStepConfig("clean-1", {
        ...defaultCleanConfig(),
        deduplicate: true,
      });
    expect(Object.keys(store.getState().results)).toEqual(["input"]);
  });
  it("rejects invalid applied config atomically and avoids invalidating no-op edits", async () => {
    const store = loadedStore();
    await run(store);
    const before = store.getState();
    const issues = store
      .getState()
      .applyStepConfig("clean-1", {
        ...defaultCleanConfig(),
        missingMode: "DROP",
      });
    expect(issues).not.toHaveLength(0);
    expect(store.getState().flow).toBe(before.flow);
    expect(store.getState().results).toBe(before.results);
    expect(currentExportResult(store.getState())).not.toBeNull();
    expect(
      store.getState().applyStepConfig("clean-1", defaultCleanConfig()),
    ).toEqual([]);
    expect(store.getState().flow.revision).toBe(before.flow.revision);
  });
  it("locks source/config/structure changes and duplicate run requests while running", () => {
    const store = loadedStore();
    const snapshot = store.getState().startRun()!;
    const before = store.getState();
    expect(store.getState().startRun()).toBeNull();
    expect(store.getState().beginImport()).toBeNull();
    expect(
      store
        .getState()
        .applyStepConfig("clean-1", {
          ...defaultCleanConfig(),
          deduplicate: true,
        }),
    ).not.toEqual([]);
    expect(
      store.getState().applyColumnKinds({ "column-1": "TEXT" }),
    ).not.toBeNull();
    expect(store.getState().addStep("FILTER")).not.toBeNull();
    expect(store.getState().removeStep("clean-1")).not.toBeNull();
    expect(store.getState().moveStep("clean-1", 1)).not.toBeNull();
    store.getState().reset();
    expect(store.getState().source).toBe(before.source);
    expect(store.getState().flow).toBe(before.flow);
    store.getState().failRun(snapshot.runId, "input", "stop");
    expect(store.getState().beginImport()).not.toBeNull();
  });
  it("keeps upstream results after failure, unlocks, and ignores late callbacks", async () => {
    const store = loadedStore();
    const snapshot = store.getState().startRun()!;
    try {
      await executePipeline(snapshot, {
        onStepStart: (id) => {
          store.getState().setActiveStep(snapshot.runId, id);
          if (id === "filter-1") throw new Error("simulated runtime failure");
        },
        onStep: (result) => {
          store.getState().acceptStep(result);
        },
      });
      expect.fail("Expected failure");
    } catch (error) {
      expect(error).toBeInstanceOf(PipelineExecutionError);
      store
        .getState()
        .failRun(snapshot.runId, "filter-1", (error as Error).message);
    }
    expect(Object.keys(store.getState().results)).toEqual(["input", "clean-1"]);
    expect(store.getState().run.status).toBe("FAILED");
    expect(currentExportResult(store.getState())).toBeNull();
    const old = store.getState().results.input;
    const next = store.getState().startRun()!;
    expect(store.getState().acceptStep(old)).toBe(false);
    store.getState().failRun(snapshot.runId, "input", "late");
    store.getState().completeRun(snapshot.runId);
    expect(store.getState().run).toMatchObject({
      status: "RUNNING",
      runId: next.runId,
      error: null,
    });
  });
  it("prevents completion or export of partial and mismatched results", () => {
    const store = loadedStore();
    const snapshot = store.getState().startRun()!;
    expect(
      store
        .getState()
        .acceptStep({
          ...snapshot,
          stepId: "input",
          sourceVersion: 99,
        } as unknown as StepResult),
    ).toBe(false);
    store.getState().completeRun(snapshot.runId);
    expect(store.getState().run.status).toBe("FAILED");
    expect(currentExportResult(store.getState())).toBeNull();
  });
  it("enforces topology limits and invalidates from the earliest reordered index", async () => {
    const store = loadedStore();
    await run(store);
    expect(store.getState().moveStep("filter-1", -1)).toBeNull();
    expect(store.getState().flow.steps[1].id).toBe("filter-1");
    expect(Object.keys(store.getState().results)).toEqual(["input"]);
    expect(store.getState().removeStep("input")).not.toBeNull();
    expect(store.getState().removeStep("export")).not.toBeNull();
    expect(store.getState().moveStep("export", -1)).not.toBeNull();
    expect(store.getState().moveStep("input", 1)).not.toBeNull();
    expect(store.getState().addStep("CHART")).not.toBeNull();
    for (let index = 0; index < 3; index++)
      expect(store.getState().addStep("CLEAN")).toBeNull();
    expect(store.getState().flow.steps).toHaveLength(8);
    const before = store.getState().flow;
    expect(store.getState().addStep("FILTER")).not.toBeNull();
    expect(store.getState().flow).toBe(before);
    expect(store.getState().removeStep("chart")).toBeNull();
    expect(store.getState().addStep("CHART")).toBeNull();
  });
  it("validates type edits atomically and invalidates all derived results when accepted", async () => {
    const store = loadedStore();
    store
      .getState()
      .applyStepConfig("filter-1", {
        kind: "FILTER",
        conditions: [
          { id: "c", columnId: "column-1", operator: "GT", value: "2" },
        ],
      });
    await run(store);
    const before = store.getState();
    expect(
      store.getState().applyColumnKinds({ "column-0": "NUMBER" }),
    ).toContain("record 2");
    expect(store.getState().source).toBe(before.source);
    expect(store.getState().results).toBe(before.results);
    expect(
      store.getState().applyColumnKinds({ "column-1": "TEXT" }),
    ).toBeNull();
    expect(store.getState().sourceVersion).toBe(before.sourceVersion + 1);
    expect(store.getState().results).toEqual({});
    expect(store.getState().startRun()).toBeNull();
    expect(store.getState().run.status).toBe("INVALID");
    expect(store.getState().run.issues[0].message).toContain("tidak cocok");
  });
  it("temporarily disables export during imports and preserves the full old workspace on failure", async () => {
    const store = loadedStore();
    store
      .getState()
      .applyStepConfig("clean-1", {
        ...defaultCleanConfig(),
        deduplicate: true,
      });
    await run(store);
    const before = store.getState();
    const importId = store.getState().beginImport()!;
    expect(currentExportResult(store.getState())).toBeNull();
    store.getState().failImport(importId, "bad file");
    expect(store.getState().flow).toBe(before.flow);
    expect(store.getState().results).toBe(before.results);
    expect(currentExportResult(store.getState())?.outputRows).toBe(3);
    const table = parseCsv("new\n1");
    store
      .getState()
      .commitImport(store.getState().beginImport()!, {
        name: "new.csv",
        sizeBytes: 5,
        origin: "file",
        table,
        summary: summarizeDataset(table),
      });
    expect(store.getState().flow.revision).toBe(0);
    expect(store.getState().flow.steps[1].config).toEqual(defaultCleanConfig());
    expect(store.getState().results).toEqual({});
  });
});
