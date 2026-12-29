import { summarizeDataset } from "../dataset/summarize";
import type { DatasetSummary, TableData } from "../dataset/types";
import { cleanData } from "../transforms/clean";
import { filterData } from "../transforms/filter";
import { validateFlow } from "./schemas";
import { emptyMetrics, type RunSnapshot, type StepResult } from "./types";

export class PipelineExecutionError extends Error {
  constructor(
    public readonly stepId: string,
    message: string,
  ) {
    super(message);
    this.name = "PipelineExecutionError";
  }
}
export interface ExecutorOptions {
  onStepStart?: (stepId: string) => void;
  onStep?: (result: StepResult) => void;
  yieldControl?: () => Promise<void>;
  now?: () => number;
}

export async function executePipeline(
  snapshot: RunSnapshot,
  options: ExecutorOptions = {},
): Promise<StepResult[]> {
  const issues = validateFlow(snapshot.steps, snapshot.table);
  if (issues.length)
    throw new PipelineExecutionError(issues[0].stepId, issues[0].message);
  const now = options.now ?? (() => performance.now());
  const summaries = new Map<TableData, DatasetSummary>([
    [snapshot.table, snapshot.summary],
  ]);
  const results: StepResult[] = [];
  let table = snapshot.table;
  for (const step of snapshot.steps) {
    try {
      options.onStepStart?.(step.id);
      await options.yieldControl?.();
      const start = now();
      const inputRows = table.rows.length;
      const output =
        step.config.kind === "CLEAN"
          ? cleanData(table, step.config)
          : step.config.kind === "FILTER"
            ? filterData(table, step.config)
            : { table, metrics: emptyMetrics() };
      table = output.table;
      let summary = summaries.get(table);
      if (!summary) {
        summary = summarizeDataset(table);
        summaries.set(table, summary);
      }
      const result: StepResult = {
        ...output,
        summary,
        stepId: step.id,
        runId: snapshot.runId,
        sourceId: snapshot.sourceId,
        sourceVersion: snapshot.sourceVersion,
        flowRevision: snapshot.flowRevision,
        inputRows,
        outputRows: table.rows.length,
        durationMs: Math.max(0, now() - start),
      };
      options.onStep?.(result);
      results.push(result);
    } catch (error) {
      throw new PipelineExecutionError(
        step.id,
        error instanceof Error
          ? error.message
          : "Langkah gagal diproses. Periksa pengaturan lalu jalankan ulang.",
      );
    }
  }
  return results;
}
