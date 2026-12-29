import { CsvImportError } from "@/core/csv/errors";
import { parseCsv } from "@/core/csv/parse";
import { DATASET_LIMITS } from "@/core/dataset/limits";
import { summarizeDataset } from "@/core/dataset/summarize";
import type { SourceCandidate } from "@/core/dataset/types";

function validateSize(size: number) {
  if (size > DATASET_LIMITS.maxBytes) {
    throw new CsvImportError(
      "FILE_TOO_LARGE",
      "Ukuran berkas melebihi 5 MiB. Pilih CSV yang lebih kecil.",
    );
  }
}

export function decodeCsvBytes(bytes: ArrayBuffer): string {
  validateSize(bytes.byteLength);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new CsvImportError(
      "INVALID_UTF8",
      "Encoding berkas bukan UTF-8 yang valid. Simpan ulang sebagai CSV UTF-8 lalu coba lagi.",
    );
  }
}

function createCandidate(
  bytes: ArrayBuffer,
  name: string,
  origin: SourceCandidate["origin"],
): SourceCandidate {
  const table = parseCsv(decodeCsvBytes(bytes));
  return {
    name,
    sizeBytes: bytes.byteLength,
    origin,
    table,
    summary: summarizeDataset(table),
  };
}

export async function readCsvFile(file: File): Promise<SourceCandidate> {
  validateSize(file.size);
  let bytes: ArrayBuffer;
  try {
    bytes = await file.arrayBuffer();
  } catch {
    throw new CsvImportError(
      "READ_FAILED",
      "Berkas tidak dapat dibaca. Pilih ulang berkas dari perangkatmu.",
    );
  }
  return createCandidate(bytes, file.name, "file");
}

export async function readSampleCsv(): Promise<SourceCandidate> {
  let bytes: ArrayBuffer;
  try {
    const response = await fetch("/samples/penjualan-contoh.csv");
    if (!response.ok) throw new Error("Sample unavailable");
    bytes = await response.arrayBuffer();
  } catch {
    throw new CsvImportError(
      "SAMPLE_UNAVAILABLE",
      "Data contoh belum dapat dimuat. Coba lagi atau pilih CSV dari perangkatmu.",
    );
  }
  return createCandidate(bytes, "penjualan-contoh.csv", "sample");
}
