import { createStore } from "zustand/vanilla";
import { changeColumnKinds } from "@/core/dataset/change-types";
import { summarizeDataset } from "@/core/dataset/summarize";
import type {
  ColumnKind,
  DatasetSource,
  SourceCandidate,
} from "@/core/dataset/types";
import {
  firstChangedStep,
  retainUpstreamResults,
} from "@/core/pipeline/invalidate";
import {
  sameConfig,
  stepConfigSchema,
  validateFlow,
  validateStepConfig,
  validateTopology,
} from "@/core/pipeline/schemas";
import {
  createInitialFlow,
  defaultCleanConfig,
  idleRun,
  type FlowDefinition,
  type FlowStep,
  type PipelineRun,
  type RunSnapshot,
  type StepConfig,
  type StepResult,
  type ValidationIssue,
} from "@/core/pipeline/types";

export interface WorkspaceState {
  source: DatasetSource | null;
  isImporting: boolean;
  importError: string | null;
  activeImportId: number | null;
  sourceVersion: number;
  flow: FlowDefinition;
  selectedStepId: string;
  results: Record<string, StepResult>;
  run: PipelineRun;
}
export interface WorkspaceActions {
  beginImport: () => number | null;
  commitImport: (importId: number, candidate: SourceCandidate) => void;
  failImport: (importId: number, message: string) => void;
  reportImportError: (message: string) => void;
  reset: () => void;
  selectStep: (id: string) => void;
  applyStepConfig: (id: string, config: StepConfig) => ValidationIssue[];
  applyColumnKinds: (kinds: Record<string, ColumnKind>) => string | null;
  addStep: (kind: "CLEAN" | "FILTER" | "CHART") => string | null;
  removeStep: (id: string) => string | null;
  moveStep: (id: string, direction: -1 | 1) => string | null;
  startRun: () => RunSnapshot | null;
  setActiveStep: (runId: string, stepId: string) => void;
  acceptStep: (result: StepResult) => boolean;
  completeRun: (runId: string) => void;
  failRun: (runId: string, stepId: string, message: string) => void;
}

export const isWorkspaceBusy = (state: WorkspaceState) =>
  state.isImporting || state.run.status === "RUNNING";

export function currentExportResult(state: WorkspaceState): StepResult | null {
  const last = state.flow.steps.at(-1);
  const result = last ? state.results[last.id] : null;
  return !isWorkspaceBusy(state) &&
    state.source &&
    last?.config.kind === "EXPORT" &&
    state.run.status === "SUCCEEDED" &&
    result &&
    result.runId === state.run.runId &&
    result.sourceId === state.source.id &&
    result.sourceVersion === state.sourceVersion &&
    result.flowRevision === state.flow.revision
    ? result
    : null;
}

export function createWorkspaceStore() {
  let importSequence = 0;
  let runSequence = 0;
  let stepSequence = 1;
  return createStore<WorkspaceState & WorkspaceActions>((set, get) => {
    const updateFlow = (steps: FlowStep[]) => {
      const state = get();
      const from = firstChangedStep(state.flow.steps, steps);
      set({
        flow: { revision: state.flow.revision + 1, steps },
        results: retainUpstreamResults(state.results, steps, from),
        run: { ...idleRun(), status: "STALE" },
        selectedStepId: steps.some((step) => step.id === state.selectedStepId)
          ? state.selectedStepId
          : steps[Math.min(from, steps.length - 1)].id,
      });
    };
    const canReceive = (runId: string) =>
      get().run.status === "RUNNING" && get().run.runId === runId;
    return {
      source: null,
      isImporting: false,
      importError: null,
      activeImportId: null,
      sourceVersion: 0,
      flow: createInitialFlow(),
      selectedStepId: "input",
      results: {},
      run: idleRun(),
      beginImport() {
        if (isWorkspaceBusy(get())) return null;
        const importId = ++importSequence;
        set({ isImporting: true, importError: null, activeImportId: importId });
        return importId;
      },
      commitImport(importId, candidate) {
        if (get().activeImportId !== importId) return;
        const version = get().sourceVersion + 1;
        set({
          source: {
            ...candidate,
            id: "source-" + version,
            sourceVersion: version,
          },
          sourceVersion: version,
          isImporting: false,
          activeImportId: null,
          importError: null,
          flow: createInitialFlow(),
          selectedStepId: "input",
          results: {},
          run: idleRun(),
        });
      },
      failImport(importId, message) {
        if (get().activeImportId !== importId) return;
        set({ isImporting: false, activeImportId: null, importError: message });
      },
      reportImportError(message) {
        if (!isWorkspaceBusy(get())) set({ importError: message });
      },
      reset() {
        if (isWorkspaceBusy(get())) return;
        set({
          source: null,
          importError: null,
          activeImportId: null,
          flow: createInitialFlow(),
          selectedStepId: "input",
          results: {},
          run: idleRun(),
        });
      },
      selectStep(id) {
        if (get().flow.steps.some((step) => step.id === id))
          set({ selectedStepId: id });
      },
      applyStepConfig(id, config) {
        const state = get();
        const reject = (message: string): ValidationIssue[] => [
          { stepId: id, field: "config", message },
        ];
        if (isWorkspaceBusy(state))
          return reject("Tunggu proses selesai sebelum mengubah pengaturan.");
        const step = state.flow.steps.find((step) => step.id === id);
        if (!state.source || !step || config.kind !== step.config.kind)
          return reject("Langkah atau sumber tidak ditemukan.");
        const issues = validateStepConfig(id, config, state.source.table);
        if (issues.length) return issues;
        const parsed = stepConfigSchema.parse(config);
        if (!sameConfig(step.config, parsed))
          updateFlow(
            state.flow.steps.map((item) =>
              item.id === id ? { ...item, config: parsed } : item,
            ),
          );
        return [];
      },
      applyColumnKinds(kinds) {
        const state = get();
        if (!state.source || isWorkspaceBusy(state))
          return "Tunggu proses selesai dan pastikan sumber tersedia.";
        try {
          const table = changeColumnKinds(state.source.table, kinds);
          if (table === state.source.table) return null;
          const version = state.sourceVersion + 1;
          set({
            source: {
              ...state.source,
              sourceVersion: version,
              table,
              summary: summarizeDataset(table),
            },
            sourceVersion: version,
            flow: { ...state.flow, revision: state.flow.revision + 1 },
            results: {},
            run: { ...idleRun(), status: "STALE" },
          });
          return null;
        } catch (error) {
          return error instanceof Error
            ? error.message
            : "Tipe kolom tidak dapat diubah.";
        }
      },
      addStep(kind) {
        const state = get();
        if (!state.source || isWorkspaceBusy(state))
          return "Tunggu proses selesai sebelum menambah langkah.";
        if (!["CLEAN", "FILTER", "CHART"].includes(kind))
          return "Jenis langkah tidak didukung.";
        const config: StepConfig =
          kind === "CLEAN"
            ? defaultCleanConfig()
            : kind === "FILTER"
              ? { kind: "FILTER", conditions: [] }
              : { kind: "CHART", chartType: "NONE" };
        const step: FlowStep = {
          id: kind.toLowerCase() + "-" + ++stepSequence,
          config,
        };
        const insertion = Math.min(
          state.flow.steps.length - 1,
          Math.max(
            1,
            state.flow.steps.findIndex(
              (item) => item.id === state.selectedStepId,
            ) + 1,
          ),
        );
        const steps = [...state.flow.steps];
        steps.splice(insertion, 0, step);
        const issues = validateTopology(steps);
        if (issues.length) return issues[0].message;
        updateFlow(steps);
        set({ selectedStepId: step.id });
        return null;
      },
      removeStep(id) {
        const state = get();
        if (isWorkspaceBusy(state))
          return "Tunggu proses selesai sebelum menghapus langkah.";
        const step = state.flow.steps.find((step) => step.id === id);
        if (!step || ["INPUT", "EXPORT"].includes(step.config.kind))
          return "Input dan Ekspor harus tetap berada dalam alur.";
        const steps = state.flow.steps.filter((step) => step.id !== id);
        updateFlow(steps);
        return null;
      },
      moveStep(id, direction) {
        const state = get();
        if (isWorkspaceBusy(state))
          return "Tunggu proses selesai sebelum mengurutkan langkah.";
        const index = state.flow.steps.findIndex((step) => step.id === id);
        const target = index + direction;
        if (
          ![-1, 1].includes(direction) ||
          index <= 0 ||
          index >= state.flow.steps.length - 1 ||
          target <= 0 ||
          target >= state.flow.steps.length - 1
        )
          return "Input tetap di awal dan Ekspor tetap di akhir.";
        const steps = [...state.flow.steps];
        [steps[index], steps[target]] = [steps[target], steps[index]];
        updateFlow(steps);
        return null;
      },
      startRun() {
        const state = get();
        if (!state.source || isWorkspaceBusy(state)) return null;
        const issues = validateFlow(state.flow.steps, state.source.table);
        if (issues.length) {
          set({ run: { ...idleRun(), status: "INVALID", issues } });
          return null;
        }
        const runId = "run-" + ++runSequence;
        const snapshot: RunSnapshot = {
          runId,
          sourceId: state.source.id,
          sourceVersion: state.sourceVersion,
          flowRevision: state.flow.revision,
          table: state.source.table,
          summary: state.source.summary,
          steps: state.flow.steps.map((step) => ({
            id: step.id,
            config: stepConfigSchema.parse(step.config),
          })),
        };
        set({ results: {}, run: { ...idleRun(), status: "RUNNING", runId } });
        return snapshot;
      },
      setActiveStep(runId, stepId) {
        if (canReceive(runId))
          set({ run: { ...get().run, activeStepId: stepId } });
      },
      acceptStep(result) {
        const state = get();
        if (
          !canReceive(result.runId) ||
          result.sourceId !== state.source?.id ||
          result.sourceVersion !== state.sourceVersion ||
          result.flowRevision !== state.flow.revision ||
          result.stepId !== state.run.activeStepId
        )
          return false;
        set({ results: { ...state.results, [result.stepId]: result } });
        return true;
      },
      completeRun(runId) {
        if (!canReceive(runId)) return;
        const state = get();
        const complete = state.flow.steps.every(
          (step) => state.results[step.id]?.runId === runId,
        );
        set({
          run: {
            ...state.run,
            status: complete ? "SUCCEEDED" : "FAILED",
            activeStepId: null,
            error: complete
              ? null
              : {
                  stepId: state.flow.steps.at(-1)!.id,
                  message: "Hasil alur belum lengkap. Jalankan ulang alur.",
                },
          },
        });
      },
      failRun(runId, stepId, message) {
        if (canReceive(runId))
          set({
            run: {
              ...get().run,
              status: "FAILED",
              activeStepId: null,
              error: { stepId, message },
            },
          });
      },
    };
  });
}
export type WorkspaceStore = ReturnType<typeof createWorkspaceStore>;
