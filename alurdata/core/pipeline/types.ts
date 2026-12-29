import type { DatasetSummary, TableData } from "../dataset/types";

export interface CleanConfig {
  kind: "CLEAN";
  missingMode: "KEEP" | "DROP" | "FILL";
  targetColumnIds: string[];
  fillValue: string;
  deduplicate: boolean;
}

export type FilterOperator =
  | "TEXT_EQ"
  | "CONTAINS"
  | "EQ"
  | "NE"
  | "GT"
  | "GTE"
  | "LT"
  | "LTE"
  | "IS_MISSING"
  | "NOT_MISSING";
export interface FilterCondition {
  id: string;
  columnId: string;
  operator: FilterOperator;
  value: string;
}
export interface FilterConfig {
  kind: "FILTER";
  conditions: FilterCondition[];
}
export type StepConfig =
  | { kind: "INPUT" }
  | CleanConfig
  | FilterConfig
  | { kind: "CHART"; chartType: "NONE" }
  | { kind: "EXPORT" };
export interface FlowStep {
  id: string;
  config: StepConfig;
}
export interface FlowDefinition {
  revision: number;
  steps: FlowStep[];
}
export interface ValidationIssue {
  stepId: string;
  field: string;
  message: string;
}
export interface OperationMetrics {
  removedMissingRows: number;
  removedDuplicateRows: number;
  filledCells: number;
  filteredRows: number;
}
export interface TransformResult {
  table: TableData;
  metrics: OperationMetrics;
}
export interface RunSnapshot {
  runId: string;
  sourceId: string;
  sourceVersion: number;
  flowRevision: number;
  table: TableData;
  summary: DatasetSummary;
  steps: FlowStep[];
}
export interface StepResult extends TransformResult {
  stepId: string;
  runId: string;
  sourceId: string;
  sourceVersion: number;
  flowRevision: number;
  inputRows: number;
  outputRows: number;
  durationMs: number;
  summary: DatasetSummary;
}
export interface PipelineRun {
  status: "IDLE" | "STALE" | "RUNNING" | "SUCCEEDED" | "FAILED" | "INVALID";
  runId: string | null;
  activeStepId: string | null;
  error: { stepId: string; message: string } | null;
  issues: ValidationIssue[];
}

export const emptyMetrics = (): OperationMetrics => ({
  removedMissingRows: 0,
  removedDuplicateRows: 0,
  filledCells: 0,
  filteredRows: 0,
});
export const idleRun = (): PipelineRun => ({
  status: "IDLE",
  runId: null,
  activeStepId: null,
  error: null,
  issues: [],
});

export function defaultCleanConfig(): CleanConfig {
  return {
    kind: "CLEAN",
    missingMode: "KEEP",
    targetColumnIds: [],
    fillValue: "",
    deduplicate: false,
  };
}
export function createInitialFlow(): FlowDefinition {
  return {
    revision: 0,
    steps: [
      { id: "input", config: { kind: "INPUT" } },
      { id: "clean-1", config: defaultCleanConfig() },
      { id: "filter-1", config: { kind: "FILTER", conditions: [] } },
      { id: "chart", config: { kind: "CHART", chartType: "NONE" } },
      { id: "export", config: { kind: "EXPORT" } },
    ],
  };
}
export const STEP_LABELS: Record<StepConfig["kind"], string> = {
  INPUT: "Input CSV",
  CLEAN: "Bersihkan",
  FILTER: "Filter",
  CHART: "Visualisasi",
  EXPORT: "Ekspor CSV",
};
