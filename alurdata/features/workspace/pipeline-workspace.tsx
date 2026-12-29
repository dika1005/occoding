"use client";

import { useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Download,
  LoaderCircle,
  Play,
  Plus,
  Trash2,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { resultFilename, serializeCsv } from "@/core/csv/serialize";
import type { ColumnKind, DatasetSource } from "@/core/dataset/types";
import { sameConfig } from "@/core/pipeline/schemas";
import {
  STEP_LABELS,
  type FlowStep,
  type StepConfig,
  type ValidationIssue,
} from "@/core/pipeline/types";
import { downloadCsv } from "@/lib/browser/download-csv";
import { StepConfigEditor } from "./components/config/step-config-editor";
import { DatasetPreview } from "./components/results/dataset-preview";
import { formatCount, formatNumber } from "./format";
import { useRunPipeline } from "./hooks/use-run-pipeline";
import {
  useWorkspaceStore,
  useWorkspaceStoreApi,
} from "./state/workspace-provider";
import { currentExportResult, isWorkspaceBusy } from "./state/workspace-store";

export function PipelineWorkspace({
  source,
  sourceDetails,
}: {
  source: DatasetSource;
  sourceDetails: ReactNode;
}) {
  const state = useWorkspaceStore((state) => state);
  const store = useWorkspaceStoreApi();
  const runPipeline = useRunPipeline();
  const [drafts, setDrafts] = useState<Record<string, StepConfig>>({});
  const [inputKinds, setInputKinds] = useState<Record<string, ColumnKind>>({});
  const [formIssues, setFormIssues] = useState<
    Record<string, ValidationIssue[]>
  >({});
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const selected =
    state.flow.steps.find((step) => step.id === state.selectedStepId) ??
    state.flow.steps[0];
  const index = state.flow.steps.indexOf(selected);
  const config = drafts[selected.id] ?? selected.config;
  const busy = isWorkspaceBusy(state);
  const hasDrafts =
    Object.keys(drafts).length > 0 || Object.keys(inputKinds).length > 0;
  const dirty =
    selected.config.kind === "INPUT"
      ? Object.keys(inputKinds).length > 0
      : !!drafts[selected.id];
  const result = state.results[selected.id];
  const exportResult = currentExportResult(state);
  const issues =
    formIssues[selected.id] ??
    state.run.issues.filter((issue) => issue.stepId === selected.id);

  function changeDraft(next: StepConfig) {
    setFormIssues((current) => ({ ...current, [selected.id]: [] }));
    setDrafts((current) => {
      const updated = { ...current };
      if (sameConfig(selected.config, next)) delete updated[selected.id];
      else updated[selected.id] = next;
      return updated;
    });
  }
  function discard() {
    if (selected.config.kind === "INPUT") setInputKinds({});
    setDrafts((current) => {
      const updated = { ...current };
      delete updated[selected.id];
      return updated;
    });
    setFormIssues((current) => ({ ...current, [selected.id]: [] }));
  }
  function apply() {
    if (busy || !dirty) return;
    if (selected.config.kind === "INPUT") {
      const message = state.applyColumnKinds(inputKinds);
      if (message)
        setFormIssues((current) => ({
          ...current,
          [selected.id]: [{ stepId: selected.id, field: "types", message }],
        }));
      else discard();
    } else {
      const validation = state.applyStepConfig(selected.id, config);
      setFormIssues((current) => ({ ...current, [selected.id]: validation }));
      if (!validation.length) discard();
    }
    setNotice(null);
  }
  function stepStatus(step: FlowStep) {
    if (
      drafts[step.id] ||
      (step.config.kind === "INPUT" && Object.keys(inputKinds).length)
    )
      return "Draf";
    if (state.run.activeStepId === step.id) return "Memproses";
    if (state.run.error?.stepId === step.id) return "Gagal";
    if (state.run.issues.some((issue) => issue.stepId === step.id))
      return "Periksa pengaturan";
    if (state.results[step.id])
      return (
        formatCount(state.results[step.id].outputRows) +
        " baris" +
        (step.config.kind === "CHART" ? "; belum dipilih" : "")
      );
    if (step.config.kind === "INPUT") return "Sumber siap";
    if (state.run.status === "STALE") return "Perlu dijalankan ulang";
    if (state.run.status === "FAILED") return "Tidak dijalankan";
    return "Belum dijalankan";
  }
  function handleAction(action: () => string | null) {
    setActionError(action());
    setNotice(null);
  }
  function download() {
    if (hasDrafts || busy) return;
    const current = currentExportResult(store.getState());
    if (!current) {
      setActionError(
        "Jalankan alur hingga selesai sebelum mengunduh hasil yang sesuai pengaturan aktif.",
      );
      return;
    }
    try {
      downloadCsv(serializeCsv(current.table), resultFilename(source.name));
      setNotice("Unduhan CSV dimulai.");
      setActionError(null);
    } catch {
      setActionError(
        "Unduhan CSV belum dapat dimulai. Coba lagi melalui tombol Unduh CSV.",
      );
    }
  }

  return (
    <div className="pipeline-workspace">
      {source.origin === "sample" && (
        <Alert role="note">
          <AlertTitle>Coba alur contoh</AlertTitle>
          <AlertDescription>
            Pada Bersihkan, hapus baris kosong di jumlah dan harga_satuan, lalu
            aktifkan Hapus duplikat. Pada Filter, pilih jumlah ≥ 2. Terapkan
            setiap pengaturan dan jalankan alur; hasil akhirnya 5 baris.
          </AlertDescription>
        </Alert>
      )}
      <section className="pipeline-panel" aria-label="Alur pengolahan">
        <div className="pipeline-toolbar">
          <div>
            <h2>Alur pengolahan</h2>
            <p>
              Atur langkah, terapkan pengaturan, lalu jalankan dari sumber asli.
            </p>
          </div>
          <div className="pipeline-run-actions">
            <Button
              onClick={() => {
                setNotice(null);
                setActionError(null);
                void runPipeline();
              }}
              disabled={busy || hasDrafts}
              aria-label="Jalankan alur"
            >
              {state.run.status === "RUNNING" ? (
                <LoaderCircle
                  data-icon="inline-start"
                  className="loading-icon"
                  aria-hidden="true"
                />
              ) : (
                <Play data-icon="inline-start" aria-hidden="true" />
              )}
              Jalankan alur
            </Button>
            <Button
              variant="outline"
              onClick={download}
              disabled={!exportResult || busy || hasDrafts}
            >
              <Download data-icon="inline-start" aria-hidden="true" />
              Unduh CSV
            </Button>
          </div>
        </div>
        <div className="pipeline-editor-grid">
          <nav className="step-navigation" aria-label="Langkah pengolahan">
            <ol>
              {state.flow.steps.map((step, position) => (
                <li key={step.id}>
                  <Button
                    variant={step.id === selected.id ? "secondary" : "ghost"}
                    className="step-select"
                    aria-label={
                      "Pilih langkah " +
                      (position + 1) +
                      ": " +
                      STEP_LABELS[step.config.kind]
                    }
                    aria-current={step.id === selected.id ? "step" : undefined}
                    onClick={() => state.selectStep(step.id)}
                  >
                    <span className="step-order">{position + 1}</span>
                    <span className="step-name">
                      <span>{STEP_LABELS[step.config.kind]}</span>
                      <span className="step-status">{stepStatus(step)}</span>
                    </span>
                  </Button>
                </li>
              ))}
            </ol>
            <div className="add-step-actions">
              <p>Tambah setelah langkah terpilih</p>
              <Button
                size="sm"
                variant="outline"
                disabled={busy || hasDrafts || state.flow.steps.length >= 8}
                onClick={() => handleAction(() => state.addStep("CLEAN"))}
              >
                <Plus data-icon="inline-start" aria-hidden="true" />
                Tambah Bersihkan
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={busy || hasDrafts || state.flow.steps.length >= 8}
                onClick={() => handleAction(() => state.addStep("FILTER"))}
              >
                <Plus data-icon="inline-start" aria-hidden="true" />
                Tambah Filter
              </Button>
              {!state.flow.steps.some(
                (step) => step.config.kind === "CHART",
              ) && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy || hasDrafts || state.flow.steps.length >= 8}
                  onClick={() => handleAction(() => state.addStep("CHART"))}
                >
                  <Plus data-icon="inline-start" aria-hidden="true" />
                  Tambah Visualisasi
                </Button>
              )}
              <span>{state.flow.steps.length}/8 langkah</span>
            </div>
          </nav>
          <div className="step-configuration">
            <div className="step-config-heading">
              <div>
                <h3>Pengaturan {STEP_LABELS[selected.config.kind]}</h3>
                <Badge variant={dirty ? "outline" : "secondary"}>
                  {dirty ? "Perubahan belum diterapkan" : "Pengaturan aktif"}
                </Badge>
              </div>
              {!["INPUT", "EXPORT"].includes(selected.config.kind) && (
                <div className="flex items-center gap-1">
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Naikkan langkah"
                    disabled={busy || hasDrafts || index <= 1}
                    onClick={() =>
                      handleAction(() => state.moveStep(selected.id, -1))
                    }
                  >
                    <ArrowUp aria-hidden="true" />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Turunkan langkah"
                    disabled={
                      busy || hasDrafts || index >= state.flow.steps.length - 2
                    }
                    onClick={() =>
                      handleAction(() => state.moveStep(selected.id, 1))
                    }
                  >
                    <ArrowDown aria-hidden="true" />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="destructive"
                    aria-label="Hapus langkah"
                    disabled={busy || hasDrafts}
                    onClick={() =>
                      handleAction(() => state.removeStep(selected.id))
                    }
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              )}
            </div>
            <StepConfigEditor
              key={selected.id}
              step={selected}
              config={config}
              columns={source.table.columns}
              inputKinds={inputKinds}
              issues={issues}
              dirty={dirty}
              disabled={busy}
              onChange={changeDraft}
              onApply={apply}
              onDiscard={discard}
              onKindChange={(id, kind) => {
                setInputKinds((current) => {
                  const next = { ...current };
                  if (
                    source.table.columns.find((column) => column.id === id)
                      ?.kind === kind
                  )
                    delete next[id];
                  else next[id] = kind;
                  return next;
                });
                setFormIssues((current) => ({ ...current, [selected.id]: [] }));
              }}
            />
          </div>
        </div>
      </section>

      {hasDrafts && (
        <Alert role="status">
          <AlertTitle>Ada perubahan yang belum diterapkan</AlertTitle>
          <AlertDescription>
            Terapkan atau batalkan draf sebelum menjalankan, mengunduh hasil,
            atau mengubah urutan langkah. Draf tetap tersimpan saat berpindah
            langkah.
          </AlertDescription>
        </Alert>
      )}
      {actionError && (
        <Alert variant="destructive">
          <AlertTitle>Tindakan belum dapat diselesaikan</AlertTitle>
          <AlertDescription>{actionError}</AlertDescription>
        </Alert>
      )}
      {state.run.status === "INVALID" && (
        <Alert variant="destructive">
          <AlertTitle>Periksa pengaturan sebelum menjalankan</AlertTitle>
          <AlertDescription>
            {state.run.issues.map((issue, index) => (
              <p key={index}>
                {
                  STEP_LABELS[
                    state.flow.steps.find((step) => step.id === issue.stepId)
                      ?.config.kind ?? "INPUT"
                  ]
                }
                : {issue.message}
              </p>
            ))}
          </AlertDescription>
        </Alert>
      )}
      {state.run.error && (
        <Alert variant="destructive">
          <AlertTitle>
            Alur berhenti pada langkah{" "}
            {
              STEP_LABELS[
                state.flow.steps.find(
                  (step) => step.id === state.run.error?.stepId,
                )?.config.kind ?? "INPUT"
              ]
            }
          </AlertTitle>
          <AlertDescription>
            {state.run.error.message} Hasil langkah yang sudah sukses tetap
            dapat diperiksa.
          </AlertDescription>
        </Alert>
      )}
      <p
        className="pipeline-status"
        role="status"
        data-testid="pipeline-status"
      >
        {state.run.status === "RUNNING"
          ? "Memproses " +
            STEP_LABELS[
              state.flow.steps.find(
                (step) => step.id === state.run.activeStepId,
              )?.config.kind ?? "INPUT"
            ] +
            "…"
          : state.run.status === "SUCCEEDED"
            ? "Selesai. Hasil akhir " +
              formatCount(
                state.results[state.flow.steps.at(-1)!.id]?.outputRows ?? 0,
              ) +
              " baris."
            : state.run.status === "STALE"
              ? "Pengaturan berubah. Hasil terdampak perlu dijalankan ulang."
              : state.run.status === "IDLE"
                ? "Alur belum dijalankan. Semua langkah mulai tanpa mengubah data."
                : "Perbaiki pengaturan lalu jalankan ulang alur."}
        {notice && " " + notice}
      </p>

      <div className="workspace-grid">
        <div className="step-output" aria-label="Hasil langkah terpilih">
          {result && (
            <div
              className="step-result-metrics"
              data-testid="step-result-metrics"
            >
              <dl>
                <div>
                  <dt>Masuk</dt>
                  <dd>{formatCount(result.inputRows)}</dd>
                </div>
                <div>
                  <dt>Keluar</dt>
                  <dd>{formatCount(result.outputRows)}</dd>
                </div>
                <div>
                  <dt>Selisih</dt>
                  <dd>{formatCount(result.outputRows - result.inputRows)}</dd>
                </div>
                <div>
                  <dt>Waktu proses</dt>
                  <dd>
                    {formatNumber(Math.round(result.durationMs * 100) / 100)} ms
                  </dd>
                </div>
              </dl>
              {selected.config.kind === "CLEAN" && (
                <p>
                  {formatCount(result.metrics.removedMissingRows)} baris kosong
                  dihapus; {formatCount(result.metrics.removedDuplicateRows)}{" "}
                  duplikat dihapus; {formatCount(result.metrics.filledCells)}{" "}
                  sel diisi.
                </p>
              )}
              {selected.config.kind === "FILTER" && (
                <p>
                  {formatCount(result.metrics.filteredRows)} baris tidak
                  memenuhi kondisi.
                </p>
              )}
            </div>
          )}
          {selected.config.kind === "INPUT" ? (
            <DatasetPreview
              key={source.id + "-" + source.sourceVersion}
              source={source}
            />
          ) : result ? (
            <DatasetPreview
              key={result.runId + "-" + selected.id}
              source={result}
              title={"Hasil " + STEP_LABELS[selected.config.kind]}
              badgeLabel="Hasil langkah"
              regionLabel="Tabel hasil langkah"
              emptyTitle={
                selected.config.kind === "FILTER"
                  ? "Tidak ada baris yang cocok"
                  : "Tidak ada baris pada hasil ini"
              }
              emptyDescription="Hasil kosong ini valid. Ubah pengaturan bila diperlukan, lalu jalankan ulang alur. CSV hasil tetap memuat header."
            />
          ) : (
            <section className="preview-panel">
              <Empty className="min-h-64">
                <EmptyHeader>
                  <EmptyTitle>
                    {state.run.status === "STALE"
                      ? "Hasil perlu dijalankan ulang"
                      : "Belum ada hasil untuk langkah ini"}
                  </EmptyTitle>
                  <EmptyDescription>
                    Terapkan pengaturan dan tekan Jalankan alur. Sumber asli
                    tetap dapat diperiksa melalui Input CSV.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            </section>
          )}
        </div>
        {sourceDetails}
      </div>
    </div>
  );
}
