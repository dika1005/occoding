import { isMissing } from "../dataset/infer-types";
import type { DataRow, TableData } from "../dataset/types";
import { validateStepConfig } from "../pipeline/schemas";
import {
  emptyMetrics,
  type CleanConfig,
  type TransformResult,
} from "../pipeline/types";

export function cleanData(
  table: TableData,
  config: CleanConfig,
): TransformResult {
  const issues = validateStepConfig("clean", config, table);
  if (issues.length) throw new Error(issues[0].message);
  const targets = config.targetColumnIds.map((id) =>
    table.columns.findIndex((column) => column.id === id),
  );
  const metrics = emptyMetrics();
  const seen = new Set<string>();
  const rows: DataRow[] = [];
  for (const row of table.rows) {
    if (
      config.missingMode === "DROP" &&
      targets.some((index) => isMissing(row.cells[index]))
    ) {
      metrics.removedMissingRows++;
      continue;
    }
    let current = row;
    if (config.missingMode === "FILL") {
      let cells: string[] | null = null;
      for (const index of targets)
        if (isMissing(row.cells[index])) {
          cells ??= [...row.cells];
          cells[index] = config.fillValue;
          metrics.filledCells++;
        }
      if (cells) current = { ...row, cells };
    }
    if (config.deduplicate) {
      const key = JSON.stringify(current.cells);
      if (seen.has(key)) {
        metrics.removedDuplicateRows++;
        continue;
      }
      seen.add(key);
    }
    rows.push(current);
  }
  const changed =
    metrics.filledCells ||
    metrics.removedMissingRows ||
    metrics.removedDuplicateRows;
  return { table: changed ? { columns: table.columns, rows } : table, metrics };
}
