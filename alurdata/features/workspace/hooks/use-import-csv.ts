"use client";

import { useCallback } from "react";
import { CsvImportError } from "@/core/csv/errors";
import type { SourceCandidate } from "@/core/dataset/types";
import { readCsvFile, readSampleCsv } from "@/lib/browser/read-csv-file";
import { useWorkspaceStoreApi } from "../state/workspace-provider";

export function useImportCsv() {
  const store = useWorkspaceStoreApi();
  const runImport = useCallback(
    async (read: () => Promise<SourceCandidate>) => {
      const importId = store.getState().beginImport();
      if (importId === null) return;
      try {
        const candidate = await read();
        store.getState().commitImport(importId, candidate);
      } catch (error) {
        const message =
          error instanceof CsvImportError
            ? error.message
            : "CSV belum dapat dibaca. Pilih ulang berkas atau coba data contoh.";
        store.getState().failImport(importId, message);
      }
    },
    [store],
  );

  return {
    importFile: (file: File) => runImport(() => readCsvFile(file)),
    importSample: () => runImport(readSampleCsv),
  };
}
