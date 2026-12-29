import { isMissing, parseNumericCell } from "./infer-types";
import type { ColumnKind, TableData } from "./types";

export function changeColumnKinds(
  table: TableData,
  kinds: Record<string, ColumnKind>,
): TableData {
  for (const [id, kind] of Object.entries(kinds)) {
    if (
      !table.columns.some((column) => column.id === id) ||
      !["TEXT", "NUMBER"].includes(kind)
    )
      throw new Error(
        "Kolom atau pilihan tipe tidak valid. Pilih ulang tipe kolom.",
      );
  }
  let changed = false;
  const columns = table.columns.map((column, index) => {
    const kind = kinds[column.id] ?? column.kind;
    if (kind === column.kind) return column;
    if (kind === "NUMBER")
      for (const row of table.rows) {
        if (
          !isMissing(row.cells[index]) &&
          parseNumericCell(row.cells[index]) === null
        )
          throw new Error(
            "Kolom “" +
              column.name +
              "” tidak dapat dibaca sebagai Angka pada record " +
              row.sourceRecordIndex +
              ". Periksa sumber atau gunakan tipe Teks.",
          );
      }
    changed = true;
    return { ...column, kind };
  });
  return changed ? { columns, rows: table.rows } : table;
}
