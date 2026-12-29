"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  MISSING_OPERATORS,
  OPERATOR_LABELS,
  operatorsFor,
} from "@/core/pipeline/schemas";
import type { Column, ColumnKind } from "@/core/dataset/types";
import type {
  FilterCondition,
  FilterOperator,
  FlowStep,
  StepConfig,
  ValidationIssue,
} from "@/core/pipeline/types";

interface EditorProps {
  step: FlowStep;
  config: StepConfig;
  columns: readonly Column[];
  inputKinds: Record<string, ColumnKind>;
  onKindChange: (id: string, kind: ColumnKind) => void;
  issues: ValidationIssue[];
  disabled: boolean;
  dirty: boolean;
  onChange: (config: StepConfig) => void;
  onApply: () => void;
  onDiscard: () => void;
}

export function StepConfigEditor({
  step,
  config,
  columns,
  inputKinds,
  onKindChange,
  issues,
  disabled,
  dirty,
  onChange,
  onApply,
  onDiscard,
}: EditorProps) {
  const prefix = "config-" + step.id;
  const errorsFor = (field: string) =>
    issues.filter((issue) => issue.field === field);
  const invalid = (field: string) => errorsFor(field).length > 0;
  const fieldError = (field: string) => (
    <FieldError
      id={prefix + "-" + field + "-error"}
      errors={errorsFor(field)}
    />
  );

  function editCondition(id: string, change: Partial<FilterCondition>) {
    if (config.kind === "FILTER")
      onChange({
        ...config,
        conditions: config.conditions.map((condition) =>
          condition.id === id ? { ...condition, ...change } : condition,
        ),
      });
  }

  return (
    <form
      className="step-form"
      onSubmit={(event) => {
        event.preventDefault();
        onApply();
      }}
      aria-label="Pengaturan langkah"
    >
      <FieldGroup>
        {config.kind === "INPUT" && (
          <>
            <p className="config-help">
              Tipe kolom adalah metadata untuk perhitungan. Nilai asli tetap
              disimpan; perubahan tipe membatalkan seluruh hasil alur.
            </p>
            <div className="column-type-grid">
              {columns.map((column) => (
                <Field key={column.id} data-disabled={disabled}>
                  <FieldLabel htmlFor={prefix + column.id}>
                    {column.name}
                  </FieldLabel>
                  <NativeSelect
                    id={prefix + column.id}
                    disabled={disabled}
                    value={inputKinds[column.id] ?? column.kind}
                    onChange={(event) =>
                      onKindChange(column.id, event.target.value as ColumnKind)
                    }
                  >
                    <NativeSelectOption value="TEXT">Teks</NativeSelectOption>
                    <NativeSelectOption value="NUMBER">
                      Angka
                    </NativeSelectOption>
                  </NativeSelect>
                </Field>
              ))}
            </div>
          </>
        )}

        {config.kind === "CLEAN" && (
          <>
            <Field
              data-invalid={invalid("missingMode")}
              data-disabled={disabled}
            >
              <FieldLabel htmlFor={prefix + "-mode"}>
                Penanganan nilai kosong
              </FieldLabel>
              <NativeSelect
                id={prefix + "-mode"}
                disabled={disabled}
                value={config.missingMode}
                onChange={(event) =>
                  onChange({
                    ...config,
                    missingMode: event.target.value as "KEEP" | "DROP" | "FILL",
                  })
                }
              >
                <NativeSelectOption value="KEEP">
                  Pertahankan
                </NativeSelectOption>
                <NativeSelectOption value="DROP">
                  Hapus baris
                </NativeSelectOption>
                <NativeSelectOption value="FILL">
                  Isi konstanta
                </NativeSelectOption>
              </NativeSelect>
              <FieldDescription>
                String kosong dan whitespace dianggap kosong. Angka 0, NA, dan
                null tetap merupakan nilai.
              </FieldDescription>
            </Field>
            {config.missingMode !== "KEEP" && (
              <FieldSet disabled={disabled}>
                <FieldLegend variant="label">Kolom sasaran</FieldLegend>
                <FieldGroup
                  className="target-column-grid"
                  data-slot="checkbox-group"
                >
                  {columns.map((column) => (
                    <Field
                      key={column.id}
                      orientation="horizontal"
                      data-invalid={invalid("targetColumnIds")}
                    >
                      <Checkbox
                        id={prefix + "-target-" + column.id}
                        disabled={disabled}
                        checked={config.targetColumnIds.includes(column.id)}
                        aria-invalid={invalid("targetColumnIds")}
                        aria-describedby={
                          invalid("targetColumnIds")
                            ? prefix + "-targetColumnIds-error"
                            : undefined
                        }
                        onCheckedChange={(checked) =>
                          onChange({
                            ...config,
                            targetColumnIds: checked
                              ? [...config.targetColumnIds, column.id]
                              : config.targetColumnIds.filter(
                                  (id) => id !== column.id,
                                ),
                          })
                        }
                      />
                      <FieldLabel htmlFor={prefix + "-target-" + column.id}>
                        {column.name}
                      </FieldLabel>
                    </Field>
                  ))}
                </FieldGroup>
                {fieldError("targetColumnIds")}
              </FieldSet>
            )}
            {config.missingMode === "FILL" && (
              <Field
                data-invalid={invalid("fillValue")}
                data-disabled={disabled}
              >
                <FieldLabel htmlFor={prefix + "-fill"}>
                  Konstanta pengisi
                </FieldLabel>
                <Input
                  id={prefix + "-fill"}
                  value={config.fillValue}
                  disabled={disabled}
                  aria-invalid={invalid("fillValue")}
                  aria-describedby={
                    invalid("fillValue")
                      ? prefix + "-fillValue-error"
                      : undefined
                  }
                  onChange={(event) =>
                    onChange({ ...config, fillValue: event.target.value })
                  }
                />
                <FieldDescription>
                  Gunakan angka desimal dengan titik bila sasaran mencakup kolom
                  Angka.
                </FieldDescription>
                {fieldError("fillValue")}
              </Field>
            )}
            <FieldSet disabled={disabled}>
              <FieldLegend variant="label">Duplikat</FieldLegend>
              <Field orientation="horizontal">
                <Checkbox
                  id={prefix + "-dedup"}
                  disabled={disabled}
                  checked={config.deduplicate}
                  onCheckedChange={(checked) =>
                    onChange({ ...config, deduplicate: checked })
                  }
                />
                <FieldLabel htmlFor={prefix + "-dedup"}>
                  Hapus duplikat
                </FieldLabel>
              </Field>
              <FieldDescription>
                Dijalankan setelah penanganan kosong. Bandingkan seluruh sel
                secara persis dan pertahankan kemunculan pertama.
              </FieldDescription>
            </FieldSet>
          </>
        )}

        {config.kind === "FILTER" && (
          <>
            <p className="config-help">
              Semua kondisi memakai AND. Nol kondisi meneruskan seluruh baris.
              Perbandingan teks mengabaikan kapitalisasi dan mempertahankan arti
              spasi.
            </p>
            {config.conditions.map((condition, index) => {
              const column = columns.find(
                (column) => column.id === condition.columnId,
              );
              const path = "conditions." + index;
              return (
                <FieldSet
                  key={condition.id}
                  disabled={disabled}
                  className="condition-fields"
                >
                  <FieldLegend variant="label">Kondisi {index + 1}</FieldLegend>
                  <div className="condition-grid">
                    <Field data-invalid={invalid(path + ".columnId")}>
                      <FieldLabel htmlFor={prefix + "-column-" + condition.id}>
                        Kolom {index + 1}
                      </FieldLabel>
                      <NativeSelect
                        id={prefix + "-column-" + condition.id}
                        value={condition.columnId}
                        disabled={disabled}
                        aria-invalid={invalid(path + ".columnId")}
                        onChange={(event) => {
                          const selected = columns.find(
                            (column) => column.id === event.target.value,
                          );
                          editCondition(condition.id, {
                            columnId: event.target.value,
                            operator: operatorsFor(selected?.kind ?? "TEXT")[0],
                            value: "",
                          });
                        }}
                      >
                        <NativeSelectOption value="">
                          Pilih kolom
                        </NativeSelectOption>
                        {columns.map((column) => (
                          <NativeSelectOption key={column.id} value={column.id}>
                            {column.name}
                          </NativeSelectOption>
                        ))}
                      </NativeSelect>
                      {fieldError(path + ".columnId")}
                    </Field>
                    <Field data-invalid={invalid(path + ".operator")}>
                      <FieldLabel
                        htmlFor={prefix + "-operator-" + condition.id}
                      >
                        Operator {index + 1}
                      </FieldLabel>
                      <NativeSelect
                        id={prefix + "-operator-" + condition.id}
                        value={condition.operator}
                        disabled={disabled || !column}
                        aria-invalid={invalid(path + ".operator")}
                        onChange={(event) =>
                          editCondition(condition.id, {
                            operator: event.target.value as FilterOperator,
                          })
                        }
                      >
                        {!operatorsFor(column?.kind ?? "TEXT").includes(
                          condition.operator,
                        ) && (
                          <NativeSelectOption
                            value={condition.operator}
                            disabled
                          >
                            {OPERATOR_LABELS[condition.operator]} (pilih ulang)
                          </NativeSelectOption>
                        )}
                        {operatorsFor(column?.kind ?? "TEXT").map(
                          (operator) => (
                            <NativeSelectOption key={operator} value={operator}>
                              {OPERATOR_LABELS[operator]}
                            </NativeSelectOption>
                          ),
                        )}
                      </NativeSelect>
                      {fieldError(path + ".operator")}
                    </Field>
                    {!MISSING_OPERATORS.includes(condition.operator) && (
                      <Field data-invalid={invalid(path + ".value")}>
                        <FieldLabel htmlFor={prefix + "-value-" + condition.id}>
                          Nilai {index + 1}
                        </FieldLabel>
                        <Input
                          id={prefix + "-value-" + condition.id}
                          disabled={disabled}
                          inputMode={
                            column?.kind === "NUMBER" ? "decimal" : "text"
                          }
                          value={condition.value}
                          aria-invalid={invalid(path + ".value")}
                          aria-describedby={
                            invalid(path + ".value")
                              ? prefix + "-" + path + ".value-error"
                              : undefined
                          }
                          onChange={(event) =>
                            editCondition(condition.id, {
                              value: event.target.value,
                            })
                          }
                        />
                        {fieldError(path + ".value")}
                      </Field>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                      onChange({
                        ...config,
                        conditions: config.conditions.filter(
                          (item) => item.id !== condition.id,
                        ),
                      })
                    }
                  >
                    <Trash2 data-icon="inline-start" aria-hidden="true" />
                    Hapus kondisi {index + 1}
                  </Button>
                </FieldSet>
              );
            })}
            <Button
              type="button"
              variant="outline"
              disabled={disabled || config.conditions.length >= 3}
              onClick={() =>
                onChange({
                  ...config,
                  conditions: [
                    ...config.conditions,
                    {
                      id: crypto.randomUUID(),
                      columnId: "",
                      operator: "TEXT_EQ",
                      value: "",
                    },
                  ],
                })
              }
            >
              <Plus data-icon="inline-start" aria-hidden="true" />
              Tambah kondisi ({config.conditions.length}/3)
            </Button>
          </>
        )}
        {config.kind === "CHART" && (
          <p className="config-help">
            Visualisasi belum dipilih. Langkah ini meneruskan seluruh data tanpa
            perubahan.
          </p>
        )}
        {config.kind === "EXPORT" && (
          <p className="config-help">
            Unduhan memakai seluruh hasil akhir alur yang sukses dan masih
            sesuai pengaturan. Tabel dan pagination tidak membatasi isi CSV.
          </p>
        )}
        {issues.length > 0 && <FieldError errors={issues} />}
        {["INPUT", "CLEAN", "FILTER"].includes(config.kind) && (
          <div className="config-actions">
            <Button type="submit" disabled={disabled || !dirty}>
              Terapkan
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={disabled || !dirty}
              onClick={onDiscard}
            >
              Batalkan perubahan
            </Button>
          </div>
        )}
      </FieldGroup>
    </form>
  );
}
