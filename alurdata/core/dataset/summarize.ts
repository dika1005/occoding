import { isMissing, parseNumericCell } from "./infer-types";
import type { DatasetSummary, TableData } from "./types";

export function summarizeDataset(table: TableData): DatasetSummary {
  let missingCellCount = 0;
  let duplicateRowCount = 0;
  const seenRows = new Set<string>();

  for (const row of table.rows) {
    const key = JSON.stringify(row.cells);
    if (seenRows.has(key)) duplicateRowCount += 1;
    else seenRows.add(key);
  }

  const columns = table.columns.map((column, index) => {
    let missingCount = 0;
    let numericCount = 0;
    let total = 0;
    let min = Infinity;
    let max = -Infinity;
    const unique = new Set<string>();

    for (const row of table.rows) {
      const value = row.cells[index];
      if (isMissing(value)) {
        missingCount += 1;
        continue;
      }
      unique.add(value);
      if (column.kind === "NUMBER") {
        const numeric = parseNumericCell(value);
        if (numeric !== null) {
          numericCount += 1;
          total += numeric;
          min = Math.min(min, numeric);
          max = Math.max(max, numeric);
        }
      }
    }

    missingCellCount += missingCount;
    return {
      columnId: column.id,
      missingCount,
      uniqueCount: unique.size,
      numeric: numericCount ? { min, max, mean: total / numericCount } : null,
    };
  });

  return {
    rowCount: table.rows.length,
    columnCount: table.columns.length,
    missingCellCount,
    duplicateRowCount,
    columns,
  };
}
