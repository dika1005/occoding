import { z } from "zod";
import { isMissing, parseNumericCell } from "../dataset/infer-types";
import type { TableData } from "../dataset/types";
import type {
  FilterOperator,
  FlowStep,
  StepConfig,
  ValidationIssue,
} from "./types";

export const stepConfigSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("INPUT") }),
  z.object({
    kind: z.literal("CLEAN"),
    missingMode: z.enum(["KEEP", "DROP", "FILL"]),
    targetColumnIds: z.array(z.string()),
    fillValue: z.string(),
    deduplicate: z.boolean(),
  }),
  z.object({
    kind: z.literal("FILTER"),
    conditions: z
      .array(
        z.object({
          id: z.string().min(1),
          columnId: z.string(),
          operator: z.enum([
            "TEXT_EQ",
            "CONTAINS",
            "EQ",
            "NE",
            "GT",
            "GTE",
            "LT",
            "LTE",
            "IS_MISSING",
            "NOT_MISSING",
          ]),
          value: z.string(),
        }),
      )
      .max(3, "Maksimal tiga kondisi filter dengan hubungan AND."),
  }),
  z.object({ kind: z.literal("CHART"), chartType: z.literal("NONE") }),
  z.object({ kind: z.literal("EXPORT") }),
]);

export const NUMERIC_OPERATORS: FilterOperator[] = [
  "EQ",
  "NE",
  "GT",
  "GTE",
  "LT",
  "LTE",
];
export const MISSING_OPERATORS: FilterOperator[] = [
  "IS_MISSING",
  "NOT_MISSING",
];
export const OPERATOR_LABELS: Record<FilterOperator, string> = {
  TEXT_EQ: "Sama dengan",
  CONTAINS: "Mengandung",
  EQ: "=",
  NE: "≠",
  GT: ">",
  GTE: "≥",
  LT: "<",
  LTE: "≤",
  IS_MISSING: "Kosong",
  NOT_MISSING: "Tidak kosong",
};

export function operatorsFor(kind: "TEXT" | "NUMBER"): FilterOperator[] {
  return [
    ...(kind === "NUMBER"
      ? NUMERIC_OPERATORS
      : (["TEXT_EQ", "CONTAINS"] as FilterOperator[])),
    ...MISSING_OPERATORS,
  ];
}

export function validateStepConfig(
  stepId: string,
  config: unknown,
  table: TableData,
): ValidationIssue[] {
  const parsed = stepConfigSchema.safeParse(config);
  if (!parsed.success)
    return parsed.error.issues.map((issue) => ({
      stepId,
      field: issue.path.join("."),
      message:
        issue.code === "too_big"
          ? "Maksimal tiga kondisi filter dengan hubungan AND."
          : "Bentuk pengaturan tidak valid. Periksa kembali pilihan dan nilainya.",
    }));
  const value = parsed.data;
  const issues: ValidationIssue[] = [];
  const add = (field: string, message: string) =>
    issues.push({ stepId, field, message });
  if (value.kind === "CLEAN") {
    if (value.missingMode !== "KEEP" && !value.targetColumnIds.length)
      add(
        "targetColumnIds",
        "Pilih minimal satu kolom sasaran untuk menangani nilai kosong.",
      );
    if (new Set(value.targetColumnIds).size !== value.targetColumnIds.length)
      add("targetColumnIds", "Kolom sasaran tidak boleh berulang.");
    for (const id of value.targetColumnIds)
      if (!table.columns.some((column) => column.id === id))
        add(
          "targetColumnIds",
          "Kolom sasaran tidak ditemukan. Pilih ulang kolom.",
        );
    if (value.missingMode === "FILL") {
      if (isMissing(value.fillValue))
        add(
          "fillValue",
          "Konstanta pengisi harus berisi nilai, bukan whitespace saja.",
        );
      else if (
        table.columns.some(
          (column) =>
            value.targetColumnIds.includes(column.id) &&
            column.kind === "NUMBER",
        ) &&
        parseNumericCell(value.fillValue) === null
      )
        add(
          "fillValue",
          "Konstanta untuk kolom Angka harus berupa angka desimal yang valid.",
        );
    }
  }
  if (value.kind === "FILTER") {
    if (
      new Set(value.conditions.map((condition) => condition.id)).size !==
      value.conditions.length
    )
      add("conditions", "Identitas kondisi filter tidak boleh berulang.");
    value.conditions.forEach((condition, index) => {
      const field = "conditions." + index;
      const column = table.columns.find(
        (item) => item.id === condition.columnId,
      );
      if (!column) {
        add(
          field + ".columnId",
          "Pilih kolom untuk kondisi ke-" + (index + 1) + ".",
        );
        return;
      }
      if (!operatorsFor(column.kind).includes(condition.operator))
        add(
          field + ".operator",
          "Operator kondisi ke-" +
            (index + 1) +
            " tidak cocok dengan tipe kolom “" +
            column.name +
            "”.",
        );
      if (
        NUMERIC_OPERATORS.includes(condition.operator) &&
        parseNumericCell(condition.value) === null
      )
        add(
          field + ".value",
          "Nilai kondisi ke-" +
            (index + 1) +
            " harus berupa angka desimal yang valid.",
        );
    });
  }
  return issues;
}

export function validateTopology(
  steps: readonly FlowStep[],
): ValidationIssue[] {
  const issue = (message: string): ValidationIssue[] => [
    { stepId: steps[0]?.id ?? "input", field: "flow", message },
  ];
  if (steps.length < 2 || steps.length > 8)
    return issue("Alur harus memiliki 2–8 langkah, termasuk Input dan Ekspor.");
  if (
    new Set(steps.map((step) => step.id)).size !== steps.length ||
    steps.some((step) => !step.id)
  )
    return issue("Identitas langkah harus unik dan terisi.");
  if (
    steps[0].config.kind !== "INPUT" ||
    steps.at(-1)?.config.kind !== "EXPORT"
  )
    return issue("Input harus di awal dan Ekspor harus di akhir alur.");
  for (const kind of ["INPUT", "EXPORT"] as const)
    if (steps.filter((step) => step.config.kind === kind).length !== 1)
      return issue("Alur hanya boleh memiliki satu Input dan satu Ekspor.");
  if (steps.filter((step) => step.config.kind === "CHART").length > 1)
    return issue("Maksimal satu langkah Visualisasi.");
  return [];
}

export function validateFlow(
  steps: readonly FlowStep[],
  table: TableData,
): ValidationIssue[] {
  return [
    ...validateTopology(steps),
    ...steps.flatMap((step) => validateStepConfig(step.id, step.config, table)),
  ];
}

export function sameConfig(a: StepConfig, b: StepConfig): boolean {
  return (
    JSON.stringify(stepConfigSchema.parse(a)) ===
    JSON.stringify(stepConfigSchema.parse(b))
  );
}
