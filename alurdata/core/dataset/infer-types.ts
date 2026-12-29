import type { ColumnKind } from "./types";

const PLAIN_DECIMAL = /^-?(?:\d+(?:\.\d*)?|\.\d+)$/;
const LEADING_ZERO_INTEGER = /^-?0\d+$/;

export function isMissing(value: string): boolean {
  return value.trim().length === 0;
}

/** Parse only the numeric grammar in the PRD; never rewrite the original cell. */
export function parseNumericCell(value: string): number | null {
  const trimmed = value.trim();
  if (!PLAIN_DECIMAL.test(trimmed)) return null;

  const numeric = Number(trimmed);
  if (
    !Number.isFinite(numeric) ||
    Math.abs(numeric) > Number.MAX_SAFE_INTEGER
  ) {
    return null;
  }
  return numeric;
}

export function inferColumnKind(values: Iterable<string>): ColumnKind {
  let hasValue = false;
  for (const value of values) {
    if (isMissing(value)) continue;
    hasValue = true;
    if (
      LEADING_ZERO_INTEGER.test(value.trim()) ||
      parseNumericCell(value) === null
    ) {
      return "TEXT";
    }
  }
  return hasValue ? "NUMBER" : "TEXT";
}
