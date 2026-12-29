import { describe, expect, it } from "vitest";
import { parseCsv } from "../csv/parse";
import {
  defaultCleanConfig,
  type FilterConfig,
  type FilterOperator,
} from "../pipeline/types";
import { cleanData } from "./clean";
import { filterData } from "./filter";

const condition = (
  columnId: string,
  operator: FilterOperator,
  value = "",
  id = "c1",
) => ({ id, columnId, operator, value });

describe("cleaning semantics", () => {
  it("starts as a passthrough and does not mutate source tables", () => {
    const table = parseCsv("a,b\nx,\nx,0\nx, \nx,0");
    const original = JSON.stringify(table);
    expect(cleanData(table, defaultCleanConfig()).table).toBe(table);
    const result = cleanData(table, {
      ...defaultCleanConfig(),
      missingMode: "FILL",
      targetColumnIds: ["column-1"],
      fillValue: "0",
      deduplicate: true,
    });
    expect(result.table.rows).toEqual([
      { sourceRecordIndex: 2, cells: ["x", "0"] },
    ]);
    expect(result.metrics).toMatchObject({
      filledCells: 2,
      removedDuplicateRows: 3,
      removedMissingRows: 0,
    });
    expect(JSON.stringify(table)).toBe(original);
    expect(result.table.columns).toBe(table.columns);
  });
  it("drops missing values only in selected columns, retaining zero and literal NA/null", () => {
    const table = parseCsv("a,b\n0,\n,0\nNA,\nnull, ");
    const result = cleanData(table, {
      ...defaultCleanConfig(),
      missingMode: "DROP",
      targetColumnIds: ["column-0"],
    });
    expect(result.table.rows.map((row) => row.cells)).toEqual([
      ["0", ""],
      ["NA", ""],
      ["null", " "],
    ]);
    expect(result.metrics.removedMissingRows).toBe(1);
  });
  it("deduplicates exact full rows and preserves first source record/order", () => {
    const table = parseCsv("a,b\na,1\na,1\nA,1\na,1.0\n a,1\na,1");
    const result = cleanData(table, {
      ...defaultCleanConfig(),
      deduplicate: true,
    });
    expect(result.table.rows.map((row) => row.sourceRecordIndex)).toEqual([
      2, 4, 5, 6,
    ]);
    expect(result.metrics.removedDuplicateRows).toBe(2);
  });
  it("validates targets and fill constants even for zero-row datasets", () => {
    const table = parseCsv("n\n1");
    expect(() =>
      cleanData(table, { ...defaultCleanConfig(), missingMode: "DROP" }),
    ).toThrow(/kolom sasaran/);
    expect(() =>
      cleanData(table, {
        ...defaultCleanConfig(),
        missingMode: "FILL",
        targetColumnIds: ["column-0"],
        fillValue: "NA",
      }),
    ).toThrow(/Angka/);
    expect(() =>
      cleanData(table, {
        ...defaultCleanConfig(),
        missingMode: "FILL",
        targetColumnIds: ["column-0"],
        fillValue: " ",
      }),
    ).toThrow(/whitespace/);
    expect(() =>
      cleanData(parseCsv("n"), {
        ...defaultCleanConfig(),
        missingMode: "DROP",
        targetColumnIds: ["missing"],
      }),
    ).toThrow(/tidak ditemukan/);
  });
});

describe("filter semantics", () => {
  const numeric = parseCsv('n\n2\n10\n0\n-1\n""');
  it.each<[FilterOperator, string[]]>([
    ["EQ", ["2"]],
    ["NE", ["10", "0", "-1"]],
    ["GT", ["10"]],
    ["GTE", ["2", "10"]],
    ["LT", ["0", "-1"]],
    ["LTE", ["2", "0", "-1"]],
  ])(
    "compares numbers using %s and excludes missing cells",
    (operator, values) => {
      const result = filterData(numeric, {
        kind: "FILTER",
        conditions: [condition("column-0", operator, "2")],
      });
      expect(result.table.rows.map((row) => row.cells[0])).toEqual(values);
      expect(result.metrics.filteredRows).toBe(
        numeric.rows.length - values.length,
      );
    },
  );
  it("combines up to three AND conditions without trimming text", () => {
    const table = parseCsv("name,n\nAlpha,10\n alpha,10\nALPHABET,2\nBeta,5");
    const config: FilterConfig = {
      kind: "FILTER",
      conditions: [
        condition("column-0", "CONTAINS", "ALPHA", "a"),
        condition("column-1", "GTE", "2", "b"),
        condition("column-0", "TEXT_EQ", "alpha", "c"),
      ],
    };
    expect(
      filterData(table, config).table.rows.map((row) => row.cells),
    ).toEqual([["Alpha", "10"]]);
    expect(
      filterData(table, {
        kind: "FILTER",
        conditions: [condition("column-0", "TEXT_EQ", " alpha")],
      }).table.rows[0].cells[0],
    ).toBe(" alpha");
    expect(() =>
      filterData(table, {
        ...config,
        conditions: [
          ...config.conditions,
          condition("column-0", "TEXT_EQ", "x", "d"),
        ],
      }),
    ).toThrow(/Maksimal tiga/);
  });
  it("uses explicit missing operators and preserves original source indices", () => {
    expect(
      filterData(numeric, {
        kind: "FILTER",
        conditions: [condition("column-0", "IS_MISSING")],
      }).table.rows.map((row) => row.sourceRecordIndex),
    ).toEqual([6]);
    expect(
      filterData(numeric, {
        kind: "FILTER",
        conditions: [condition("column-0", "NOT_MISSING")],
      }).table.rows,
    ).toHaveLength(4);
    expect(filterData(numeric, { kind: "FILTER", conditions: [] }).table).toBe(
      numeric,
    );
  });
  it("supports valid zero-row results and rejects missing columns, bad operands, and type mismatch", () => {
    expect(
      filterData(numeric, {
        kind: "FILTER",
        conditions: [condition("column-0", "GT", "100")],
      }).table.rows,
    ).toEqual([]);
    expect(() =>
      filterData(numeric, {
        kind: "FILTER",
        conditions: [condition("column-0", "GT", "1e3")],
      }),
    ).toThrow(/desimal/);
    expect(() =>
      filterData(numeric, {
        kind: "FILTER",
        conditions: [condition("column-0", "CONTAINS", "1")],
      }),
    ).toThrow(/tidak cocok/);
    expect(() =>
      filterData(numeric, {
        kind: "FILTER",
        conditions: [condition("missing", "EQ", "1")],
      }),
    ).toThrow(/Pilih kolom/);
  });
  it("distinguishes missing strings from present values in text comparisons", () => {
    const table = parseCsv('v\n""\n \n0\nNA\nnull\n');
    expect(
      filterData(table, {
        kind: "FILTER",
        conditions: [condition("column-0", "CONTAINS", "")],
      }).table.rows.map((row) => row.cells[0]),
    ).toEqual(["0", "NA", "null"]);
    expect(
      filterData(table, {
        kind: "FILTER",
        conditions: [condition("column-0", "TEXT_EQ", "")],
      }).table.rows,
    ).toHaveLength(0);
  });
});
