import { isMissing, parseNumericCell } from "../dataset/infer-types";
import type { TableData } from "../dataset/types";
import { validateStepConfig } from "../pipeline/schemas";
import {
  emptyMetrics,
  type FilterConfig,
  type TransformResult,
} from "../pipeline/types";

export function filterData(
  table: TableData,
  config: FilterConfig,
): TransformResult {
  const issues = validateStepConfig("filter", config, table);
  if (issues.length) throw new Error(issues[0].message);
  const conditions = config.conditions.map((condition) => ({
    ...condition,
    index: table.columns.findIndex(
      (column) => column.id === condition.columnId,
    ),
    operand: parseNumericCell(condition.value),
  }));
  const rows = table.rows.filter((row) =>
    conditions.every((condition) => {
      const value = row.cells[condition.index];
      const missing = isMissing(value);
      if (condition.operator === "IS_MISSING") return missing;
      if (condition.operator === "NOT_MISSING") return !missing;
      if (missing) return false;
      if (condition.operator === "TEXT_EQ")
        return value.toLowerCase() === condition.value.toLowerCase();
      if (condition.operator === "CONTAINS")
        return value.toLowerCase().includes(condition.value.toLowerCase());
      const numeric = parseNumericCell(value);
      if (numeric === null || condition.operand === null)
        throw new Error(
          "Nilai kolom Angka tidak valid pada record " +
            row.sourceRecordIndex +
            ". Periksa tipe dan nilai sumber.",
        );
      switch (condition.operator) {
        case "EQ":
          return numeric === condition.operand;
        case "NE":
          return numeric !== condition.operand;
        case "GT":
          return numeric > condition.operand;
        case "GTE":
          return numeric >= condition.operand;
        case "LT":
          return numeric < condition.operand;
        case "LTE":
          return numeric <= condition.operand;
      }
    }),
  );
  return {
    table:
      rows.length === table.rows.length
        ? table
        : { columns: table.columns, rows },
    metrics: {
      ...emptyMetrics(),
      filteredRows: table.rows.length - rows.length,
    },
  };
}
