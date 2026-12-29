import Papa from "papaparse";
import { inferColumnKind } from "../dataset/infer-types";
import { DATASET_LIMITS } from "../dataset/limits";
import type { DataRow, TableData } from "../dataset/types";
import { CsvImportError } from "./errors";

/** Input has already been decoded as UTF-8 by the browser adapter. */
export function parseCsv(text: string): TableData {
  const input = text.startsWith("\uFEFF") ? text.slice(1) : text;
  let headers: string[] | null = null;
  const rows: DataRow[] = [];
  let previousCursor = 0;
  let recordIndex = 0;
  let failure: CsvImportError | null = null;

  Papa.parse<string[]>(input, {
    delimiter: ",",
    header: false,
    dynamicTyping: false,
    skipEmptyLines: false,
    fastMode: false,
    step(result, parser) {
      // skipEmptyLines would also discard a quoted empty single-column record.
      // Inspect the consumed source so only physically empty lines are ignored.
      const raw = input.slice(previousCursor, result.meta.cursor);
      previousCursor = result.meta.cursor;
      if (raw.replace(/(?:\r\n|\r|\n)$/, "").length === 0) return;
      recordIndex += 1;

      const reject = (error: CsvImportError) => {
        failure = error;
        parser.abort();
      };

      if (result.errors.length > 0) {
        reject(
          new CsvImportError(
            "INVALID_CSV",
            `Format CSV bermasalah pada record ${recordIndex}. Periksa pasangan kutip ganda dan gunakan delimiter koma.`,
            recordIndex,
          ),
        );
        return;
      }

      if (headers === null) {
        const candidate = result.data.map((name) => name.trim());
        if (candidate.length > DATASET_LIMITS.maxColumns) {
          reject(
            new CsvImportError(
              "TOO_MANY_COLUMNS",
              "CSV memiliki lebih dari 50 kolom. Kurangi jumlah kolom lalu coba lagi.",
              1,
            ),
          );
          return;
        }
        const seen = new Set<string>();
        for (let index = 0; index < candidate.length; index += 1) {
          const name = candidate[index];
          if (!name) {
            reject(
              new CsvImportError(
                "INVALID_HEADER",
                `Nama kolom ke-${index + 1} kosong. Isi semua nama kolom pada header.`,
                1,
              ),
            );
            return;
          }
          if (seen.has(name)) {
            reject(
              new CsvImportError(
                "DUPLICATE_HEADER",
                `Nama kolom “${name}” berulang setelah spasi tepi dihapus. Gunakan nama kolom yang unik.`,
                1,
              ),
            );
            return;
          }
          seen.add(name);
        }
        headers = candidate;
        return;
      }

      if (result.data.length !== headers.length) {
        reject(
          new CsvImportError(
            "INVALID_ROW",
            `Record ${recordIndex} memiliki ${result.data.length} sel; seharusnya ${headers.length} sesuai header. Periksa delimiter dan kutipnya.`,
            recordIndex,
          ),
        );
        return;
      }
      if (rows.length >= DATASET_LIMITS.maxRows) {
        reject(
          new CsvImportError(
            "TOO_MANY_ROWS",
            "CSV memiliki lebih dari 10.000 baris data. Gunakan dataset yang lebih kecil.",
            recordIndex,
          ),
        );
        return;
      }
      rows.push({ sourceRecordIndex: recordIndex, cells: result.data });
    },
  });

  if (failure) throw failure;
  if (headers === null) {
    throw new CsvImportError(
      "EMPTY_FILE",
      "Berkas CSV kosong. Tambahkan baris header sebelum mengimpornya.",
    );
  }

  // TypeScript cannot observe assignments inside Papa Parse's synchronous callback.
  const names: string[] = headers;
  return {
    columns: names.map((name, index) => ({
      id: `column-${index}`,
      name,
      kind: inferColumnKind(rows.map((row) => row.cells[index])),
    })),
    rows,
  };
}
