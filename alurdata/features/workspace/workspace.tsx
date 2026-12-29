"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowDownToLine,
  Check,
  Database,
  FileSpreadsheet,
  FlaskConical,
  HardDrive,
  Info,
  LoaderCircle,
  RotateCcw,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { DatasetSource } from "@/core/dataset/types";
import { PipelineWorkspace } from "./pipeline-workspace";
import { isWorkspaceBusy } from "./state/workspace-store";
import { CsvUpload } from "./components/upload/csv-upload";
import { formatBytes, formatCount } from "./format";
import { useImportCsv } from "./hooks/use-import-csv";
import {
  WorkspaceProvider,
  useWorkspaceStore,
} from "./state/workspace-provider";

type SourceAction =
  | { kind: "file"; file: File }
  | { kind: "sample" }
  | { kind: "reset" };

function DatasetMetrics({ source }: { source: DatasetSource }) {
  const metrics = [
    {
      label: "Baris data",
      value: source.summary.rowCount,
      note: "di luar header",
      id: "rows",
    },
    {
      label: "Kolom",
      value: source.summary.columnCount,
      note: "Teks dan Angka",
      id: "columns",
    },
    {
      label: "Sel kosong",
      value: source.summary.missingCellCount,
      note: "termasuk whitespace",
      id: "missing",
    },
    {
      label: "Duplikat tambahan",
      value: source.summary.duplicateRowCount,
      note: "setelah kemunculan pertama",
      id: "duplicates",
    },
  ];
  return (
    <dl className="dataset-metrics">
      {metrics.map((metric) => (
        <div key={metric.id} data-testid={"metric-" + metric.id}>
          <dt>{metric.label}</dt>
          <dd>{formatCount(metric.value)}</dd>
          <span>{metric.note}</span>
        </div>
      ))}
    </dl>
  );
}

function SourceDetails({ source }: { source: DatasetSource }) {
  const numericCount = source.table.columns.filter(
    (column) => column.kind === "NUMBER",
  ).length;
  const affectedColumns = source.summary.columns.filter(
    (column) => column.missingCount > 0,
  ).length;
  return (
    <aside className="source-aside" aria-label="Informasi sumber">
      <section className="source-details">
        <div className="aside-heading">
          <FileSpreadsheet aria-hidden="true" />
          <h2>Sumber aktif</h2>
        </div>
        <p className="source-filename">{source.name}</p>
        <Badge variant="outline">
          {source.origin === "sample" ? "Data contoh sintetis" : "Berkas lokal"}
        </Badge>
        <dl className="source-properties">
          <div>
            <dt>Ukuran</dt>
            <dd>{formatBytes(source.sizeBytes)}</dd>
          </div>
          <div>
            <dt>Format</dt>
            <dd>CSV / UTF-8</dd>
          </div>
          <div>
            <dt>Delimiter</dt>
            <dd>Koma (,)</dd>
          </div>
          <div>
            <dt>Kolom angka</dt>
            <dd>{formatCount(numericCount)}</dd>
          </div>
          <div>
            <dt>Kolom teks</dt>
            <dd>{formatCount(source.table.columns.length - numericCount)}</dd>
          </div>
        </dl>
      </section>
      <section className="data-notes">
        <h2>Catatan data</h2>
        <div className="data-note">
          <Info aria-hidden="true" />
          <p>
            {source.summary.missingCellCount
              ? formatCount(source.summary.missingCellCount) +
                " sel kosong ditemukan di " +
                formatCount(affectedColumns) +
                " kolom."
              : "Tidak ada sel kosong pada sumber ini."}
          </p>
        </div>
        <div className="data-note">
          <Info aria-hidden="true" />
          <p>
            {source.summary.duplicateRowCount
              ? formatCount(source.summary.duplicateRowCount) +
                " baris duplikat tambahan memiliki nilai yang sama persis."
              : "Tidak ada baris duplikat tambahan."}
          </p>
        </div>
        <p className="data-note-footer">
          Ringkasan ini membaca sumber tanpa mengubah atau menghapus nilainya.
        </p>
      </section>
    </aside>
  );
}

function WorkspaceContent() {
  const source = useWorkspaceStore((state) => state.source);
  const busy = useWorkspaceStore(isWorkspaceBusy);
  const importing = useWorkspaceStore((state) => state.isImporting);
  const error = useWorkspaceStore((state) => state.importError);
  const reset = useWorkspaceStore((state) => state.reset);
  const reportError = useWorkspaceStore((state) => state.reportImportError);
  const { importFile, importSample } = useImportCsv();
  const [pending, setPending] = useState<SourceAction | null>(null);

  function execute(action: SourceAction) {
    if (busy) return;
    if (action.kind === "reset") reset();
    else if (action.kind === "sample") void importSample();
    else void importFile(action.file);
  }

  function request(action: SourceAction) {
    if (busy) return;
    if (source) setPending(action);
    else execute(action);
  }

  return (
    <div className="app-shell">
      <a href="#workspace" className="skip-link">
        Langsung ke ruang kerja
      </a>
      <header className="app-header">
        <div className="header-content">
          <div className="brand">
            <span className="brand-mark">
              <Workflow aria-hidden="true" />
            </span>
            <span>AlurData</span>
          </div>
          <span className="header-context">Ruang kerja data</span>
          <div className="local-status">
            <ShieldCheck aria-hidden="true" />
            <span>Diproses di perangkatmu</span>
          </div>
        </div>
      </header>

      <main id="workspace" className="workspace-main" tabIndex={-1}>
        <div className="workspace-title-row">
          <div>
            <div className="workspace-breadcrumb">
              <Database aria-hidden="true" />
              <span>Sumber data</span>
              <span aria-hidden="true">/</span>
              <span>Input CSV</span>
            </div>
            <h1>{source ? "Periksa sumber datamu." : "Mulai dari datamu."}</h1>
            <p>
              {source
                ? "Kenali isi, tipe kolom, dan kualitas data sebelum melanjutkan pengolahan."
                : "Buka CSV, lihat isinya, dan pahami apa yang perlu dirapikan."}
            </p>
          </div>
          {source && (
            <div className="source-actions">
              <CsvUpload
                compact
                busy={busy}
                onFile={(file) => request({ kind: "file", file })}
                onError={reportError}
              />
              <Button
                variant="ghost"
                disabled={busy}
                onClick={() => request({ kind: "reset" })}
              >
                <RotateCcw data-icon="inline-start" aria-hidden="true" />
                Mulai ulang
              </Button>
            </div>
          )}
        </div>
        <p className="desktop-note">
          Tabel lebih nyaman diperiksa di layar desktop. Pada layar kecil, geser
          tabel ke samping untuk melihat kolom lainnya.
        </p>
        <div role="status" aria-live="polite" className="sr-only">
          {importing
            ? "Sedang membaca dan memvalidasi CSV."
            : source
              ? source.name +
                " siap. " +
                formatCount(source.summary.rowCount) +
                " baris, " +
                formatCount(source.summary.columnCount) +
                " kolom."
              : "Belum ada dataset aktif."}
        </div>
        {importing && (
          <Alert role="status">
            <LoaderCircle className="loading-icon" aria-hidden="true" />
            <AlertTitle>Membaca CSV…</AlertTitle>
            <AlertDescription>
              Memvalidasi struktur dan menghitung ringkasan seluruh data.
            </AlertDescription>
          </Alert>
        )}
        {error && (
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>CSV belum dapat dimuat</AlertTitle>
            <AlertDescription>
              {error}
              {source && <p>Sumber aktif sebelumnya tetap tersedia.</p>}
            </AlertDescription>
          </Alert>
        )}

        {source ? (
          <div aria-busy={busy} className="loaded-workspace">
            <DatasetMetrics source={source} />
            <PipelineWorkspace
              key={source.id}
              source={source}
              sourceDetails={<SourceDetails source={source} />}
            />
          </div>
        ) : (
          <div className="workspace-grid" aria-busy={busy}>
            <section className="import-panel" aria-label="Impor dataset">
              <div className="import-heading">
                <span className="input-marker">
                  <ArrowDownToLine aria-hidden="true" />
                </span>
                <div>
                  <h2>Tambahkan sumber CSV</h2>
                  <p>Satu sumber untuk memulai eksplorasi.</p>
                </div>
                <Badge variant="outline">Input</Badge>
              </div>
              <CsvUpload
                busy={busy}
                onFile={(file) => request({ kind: "file", file })}
                onError={reportError}
              />
              <div className="import-bottom">
                <ShieldCheck aria-hidden="true" />
                <p>Isi file tidak dikirim ke server.</p>
              </div>
            </section>
            <aside className="source-aside">
              <section className="sample-panel">
                <div className="sample-icon">
                  <FlaskConical aria-hidden="true" />
                </div>
                <h2>Belum punya dataset?</h2>
                <p>
                  Coba data penjualan sintetis. Ada nilai kosong dan transaksi
                  berulang untuk diperiksa.
                </p>
                <div className="sample-description">
                  <FileSpreadsheet aria-hidden="true" />
                  <span>10 baris, 5 kolom</span>
                </div>
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() => request({ kind: "sample" })}
                >
                  Coba data contoh
                </Button>
              </section>
              <section className="import-guide">
                <h2>Sebelum mengimpor</h2>
                <ul>
                  <li>
                    <Check aria-hidden="true" />
                    <span>CSV UTF-8, delimiter koma</span>
                  </li>
                  <li>
                    <Check aria-hidden="true" />
                    <span>Header terisi dan unik</span>
                  </li>
                  <li>
                    <Check aria-hidden="true" />
                    <span>Maksimal 10.000 baris data</span>
                  </li>
                  <li>
                    <Check aria-hidden="true" />
                    <span>Maksimal 50 kolom</span>
                  </li>
                </ul>
              </section>
            </aside>
          </div>
        )}
        <footer className="workspace-footer">
          <HardDrive aria-hidden="true" />
          <p>
            Data disimpan sementara di memori. Refresh halaman menghapus dataset
            aktif.
          </p>
        </footer>
      </main>

      <AlertDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pending?.kind === "reset"
                ? "Mulai ulang ruang kerja?"
                : "Ganti sumber dataset?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pending?.kind === "reset"
                ? "Dataset, pengaturan, draf, dan hasil aktif akan dihapus dari sesi ini. Kamu bisa memilih file atau data contoh lagi."
                : "Sumber dan pengaturan alur akan diganti setelah CSV baru selesai divalidasi. Jika impor gagal, dataset serta hasil saat ini tetap tersedia."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const action = pending;
                setPending(null);
                if (action) execute(action);
              }}
            >
              {pending?.kind === "reset" ? "Ya, mulai ulang" : "Ganti sumber"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function Workspace() {
  return (
    <WorkspaceProvider>
      <WorkspaceContent />
    </WorkspaceProvider>
  );
}
