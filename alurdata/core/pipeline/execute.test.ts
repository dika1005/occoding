import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { parseCsv } from "../csv/parse";
import { summarizeDataset } from "../dataset/summarize";
import { executePipeline } from "./execute";
import {
  createInitialFlow,
  defaultCleanConfig,
  type RunSnapshot,
} from "./types";

function snapshot(csv: string): RunSnapshot {
  const table = parseCsv(csv);
  return {
    runId: "run-1",
    sourceId: "source-1",
    sourceVersion: 1,
    flowRevision: 1,
    table,
    summary: summarizeDataset(table),
    steps: createInitialFlow().steps,
  };
}

describe("pipeline execution", () => {
  it("executes the real sample against an independent expected fixture", async () => {
    const run = snapshot(
      readFileSync(
        new URL("../../public/samples/penjualan-contoh.csv", import.meta.url),
        "utf8",
      ),
    );
    run.steps[1].config = {
      ...defaultCleanConfig(),
      missingMode: "DROP",
      targetColumnIds: ["column-2", "column-3"],
      deduplicate: true,
    };
    run.steps[2].config = {
      kind: "FILTER",
      conditions: [
        { id: "c1", columnId: "column-2", operator: "GTE", value: "2" },
      ],
    };
    const original = JSON.stringify(run.table);
    const yieldControl = vi.fn().mockResolvedValue(undefined);
    const results = await executePipeline(run, { yieldControl });
    expect(results.map((result) => result.outputRows)).toEqual([
      10, 7, 5, 5, 5,
    ]);
    expect(results[1].metrics).toMatchObject({
      removedMissingRows: 2,
      removedDuplicateRows: 1,
    });
    const expected = parseCsv(
      readFileSync(
        new URL(
          "../../tests/fixtures/penjualan-hasil-diharapkan.csv",
          import.meta.url,
        ),
        "utf8",
      ),
    );
    expect(results.at(-1)!.table.rows.map((row) => row.cells)).toEqual(
      expected.rows.map((row) => row.cells),
    );
    expect(
      results.at(-1)!.table.rows.map((row) => row.sourceRecordIndex),
    ).toEqual([2, 3, 7, 9, 11]);
    expect(results[3].table).toBe(results[2].table);
    expect(results[4].summary).toBe(results[2].summary);
    expect(JSON.stringify(run.table)).toBe(original);
    expect(yieldControl).toHaveBeenCalledTimes(5);
    expect(
      results.every(
        (result) =>
          result.durationMs >= 0 &&
          result.runId === run.runId &&
          result.flowRevision === run.flowRevision,
      ),
    ).toBe(true);
  });
  it("validates every config before starting any step", async () => {
    const run = snapshot("n\n1");
    run.steps[2].config = {
      kind: "FILTER",
      conditions: [
        { id: "c", columnId: "column-0", operator: "GT", value: "wrong" },
      ],
    };
    const onStep = vi.fn();
    const onStepStart = vi.fn();
    await expect(
      executePipeline(run, { onStep, onStepStart }),
    ).rejects.toMatchObject({ stepId: "filter-1" });
    expect(onStep).not.toHaveBeenCalled();
    expect(onStepStart).not.toHaveBeenCalled();
  });
  it("stops on runtime failure and emits only successful upstream steps", async () => {
    const run = snapshot("n\n1");
    run.table = {
      ...run.table,
      rows: [{ sourceRecordIndex: 2, cells: ["broken"] }],
    };
    run.steps[2].config = {
      kind: "FILTER",
      conditions: [
        { id: "c", columnId: "column-0", operator: "GT", value: "0" },
      ],
    };
    const accepted: string[] = [];
    await expect(
      executePipeline(run, {
        onStep: (result) => {
          accepted.push(result.stepId);
        },
      }),
    ).rejects.toMatchObject({
      stepId: "filter-1",
      message: expect.stringContaining("record 2"),
    });
    expect(accepted).toEqual(["input", "clean-1"]);
  });
  it("treats zero rows and chart NONE as a successful result", async () => {
    const results = await executePipeline(snapshot("a,b\n"));
    expect(results).toHaveLength(5);
    expect(results.every((result) => result.outputRows === 0)).toBe(true);
  });
});
