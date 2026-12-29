import Papa from "papaparse";
import type { TableData } from "../dataset/types";

export function serializeCsv(table: TableData): string {
  return Papa.unparse(
    {
      fields: table.columns.map((column) => column.name),
      data: table.rows.map((row) => [...row.cells]),
    },
    {
      delimiter: ",",
      header: true,
      newline: "\r\n",
      skipEmptyLines: false,
      // A single empty field must remain a record instead of becoming a blank line.
      quotes: (value) => value === "",
    },
  );
}

export function resultFilename(sourceName: string): string {
  return sourceName.replace(/\.csv$/i, "") + "-hasil.csv";
}
