import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseCsv } from "../csv/parse";
import { summarizeDataset } from "./summarize";

describe("dataset summary", () => {
  it("computes all-row sample metrics without deleting missing or duplicate rows", () => {
    const table = parseCsv(
      readFileSync(
        new URL("../../public/samples/penjualan-contoh.csv", import.meta.url),
        "utf8",
      ),
    );
    const summary = summarizeDataset(table);
    expect(summary).toMatchObject({
      rowCount: 10,
      columnCount: 5,
      missingCellCount: 2,
      duplicateRowCount: 1,
    });
    expect(summary.columns[1]).toMatchObject({
      missingCount: 0,
      uniqueCount: 3,
      numeric: null,
    });
    expect(summary.columns[2]).toMatchObject({
      missingCount: 1,
      uniqueCount: 6,
      numeric: { min: 1, max: 10, mean: 33 / 9 },
    });
    expect(table.rows).toHaveLength(10);
  });

  it("compares duplicates and distinct values literally, excluding only missing cells", () => {
    const summary = summarizeDataset(
      parseCsv("a,b\n0,NA\n0,NA\n0,NA\n 0 ,NA\n0,na\n, \n"),
    );
    expect(summary).toMatchObject({
      missingCellCount: 2,
      duplicateRowCount: 2,
    });
    expect(summary.columns[0]).toMatchObject({
      uniqueCount: 2,
      missingCount: 1,
    });
    expect(summary.columns[1]).toMatchObject({
      uniqueCount: 2,
      missingCount: 1,
    });
  });

  it("returns empty statistics without NaN for a header-only dataset", () => {
    expect(summarizeDataset(parseCsv("a,b"))).toMatchObject({
      rowCount: 0,
      missingCellCount: 0,
      duplicateRowCount: 0,
      columns: [
        { uniqueCount: 0, numeric: null },
        { uniqueCount: 0, numeric: null },
      ],
    });
  });
});
