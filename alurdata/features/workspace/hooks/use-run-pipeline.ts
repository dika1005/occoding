"use client";

import { useCallback } from "react";
import {
  executePipeline,
  PipelineExecutionError,
} from "@/core/pipeline/execute";
import { useWorkspaceStoreApi } from "../state/workspace-provider";

export function useRunPipeline() {
  const store = useWorkspaceStoreApi();
  return useCallback(async () => {
    const snapshot = store.getState().startRun();
    if (!snapshot) return;
    try {
      await executePipeline(snapshot, {
        onStepStart: (id) => store.getState().setActiveStep(snapshot.runId, id),
        onStep: (result) => {
          if (!store.getState().acceptStep(result))
            throw new Error(
              "Hasil eksekusi sudah tidak sesuai dengan sumber atau pengaturan aktif.",
            );
        },
        yieldControl: () => new Promise((resolve) => setTimeout(resolve, 0)),
      });
      store.getState().completeRun(snapshot.runId);
    } catch (error) {
      store
        .getState()
        .failRun(
          snapshot.runId,
          error instanceof PipelineExecutionError
            ? error.stepId
            : snapshot.steps[0].id,
          error instanceof Error
            ? error.message
            : "Alur gagal dijalankan. Periksa pengaturan dan coba lagi.",
        );
    }
  }, [store]);
}
