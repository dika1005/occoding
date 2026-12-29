import { describe, expect, it } from "vitest";
import { parseCsv } from "@/core/csv/parse";
import { summarizeDataset } from "@/core/dataset/summarize";
import type { SourceCandidate } from "@/core/dataset/types";
import { createWorkspaceStore } from "./workspace-store";

const table = parseCsv("a\n1");
const candidate: SourceCandidate = {
  name: "data.csv",
  sizeBytes: 3,
  origin: "file",
  table,
  summary: summarizeDataset(table),
};

describe("atomic source state", () => {
  it("keeps the previous source during import and after a failed replacement", () => {
    const store = createWorkspaceStore();
    store.getState().commitImport(store.getState().beginImport()!, candidate);
    const previous = store.getState().source;
    const importId = store.getState().beginImport()!;
    expect(store.getState().source).toBe(previous);
    expect(store.getState().beginImport()).toBeNull();
    store.getState().reset();
    expect(store.getState().source).toBe(previous);
    store.getState().failImport(importId, "Invalid CSV");
    expect(store.getState()).toMatchObject({
      source: previous,
      isImporting: false,
      importError: "Invalid CSV",
      sourceVersion: 1,
    });
  });

  it("ignores late callbacks and advances source identity even after reset", () => {
    const store = createWorkspaceStore();
    const first = store.getState().beginImport()!;
    store.getState().commitImport(first, candidate);
    store.getState().reset();
    const second = store.getState().beginImport()!;
    store.getState().commitImport(first, candidate);
    store.getState().failImport(first, "late error");
    expect(store.getState()).toMatchObject({
      source: null,
      isImporting: true,
      importError: null,
    });
    store.getState().commitImport(second, { ...candidate, name: "new.csv" });
    expect(store.getState().source).toMatchObject({
      id: "source-2",
      sourceVersion: 2,
      name: "new.csv",
    });
  });

  it("creates independent workspaces without shared data", () => {
    const first = createWorkspaceStore();
    const second = createWorkspaceStore();
    first.getState().commitImport(first.getState().beginImport()!, candidate);
    expect(second.getState().source).toBeNull();
  });
});
