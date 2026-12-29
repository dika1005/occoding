import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CsvImportError, type CsvImportErrorCode } from "./errors";
import { parseCsv } from "./parse";

function expectError(
  csv: string,
  code: CsvImportErrorCode,
  recordIndex?: number,
) {
  try {
    parseCsv(csv);
    expect.fail("Expected the CSV to be rejected");
  } catch (error) {
    expect(error).toBeInstanceOf(CsvImportError);
    expect(error).toMatchObject({ code });
    if (recordIndex !== undefined) expect(error).toMatchObject({ recordIndex });
  }
}

describe("CSV import contract", () => {
  it("loads the real sample without changing raw cells", () => {
    const csv = readFileSync(
      new URL("../../public/samples/penjualan-contoh.csv", import.meta.url),
      "utf8",
    );
    const table = parseCsv(csv);
    expect(table.rows).toHaveLength(10);
    expect(table.columns.map((column) => column.kind)).toEqual([
      "TEXT",
      "TEXT",
      "NUMBER",
      "NUMBER",
      "TEXT",
    ]);
    expect(table.rows[0]).toEqual({
      sourceRecordIndex: 2,
      cells: ["T001", "Buku", "2", "25000", "Bandung"],
    });
  });

  it("supports BOM, CRLF, quoted commas, escaped quotes, and multiline cells", () => {
    const table = parseCsv(
      '\uFEFF kode ,catatan\r\n0012,"Halo, ""Dika""\r\nbaris kedua"\r\n',
    );
    expect(table.columns.map((column) => column.name)).toEqual([
      "kode",
      "catatan",
    ]);
    expect(table.rows[0].cells).toEqual([
      "0012",
      'Halo, "Dika"\r\nbaris kedua',
    ]);
    expect(table.columns[0].kind).toBe("TEXT");
  });

  it("ignores only physically empty records, preserving quoted empties and whitespace", () => {
    const table = parseCsv('\nname\n\n""\n \n"\n"\n');
    expect(table.rows.map((row) => row.cells)).toEqual([[""], [" "], ["\n"]]);
    expect(table.rows.map((row) => row.sourceRecordIndex)).toEqual([2, 3, 4]);
  });

  it("retains delimiter-only records and original spaces, zero, NA, and null", () => {
    const table = parseCsv("a,b\n,\n 0 ,NA\nnull, value \n");
    expect(table.rows.map((row) => row.cells)).toEqual([
      ["", ""],
      [" 0 ", "NA"],
      ["null", " value "],
    ]);
  });

  it("accepts header-only CSV, case-sensitive names, and ordinary one-column CSV", () => {
    expect(parseCsv("Name,name\n").rows).toEqual([]);
    expect(parseCsv("value\n5\n").columns[0].kind).toBe("NUMBER");
    expect(parseCsv("only_header").columns[0].kind).toBe("TEXT");
  });

  it.each(["", "\uFEFF", "\r\n\r\n"])(
    "rejects input without a header: %j",
    (value) => {
      expectError(value, "EMPTY_FILE");
    },
  );

  it("rejects blank or duplicate trimmed headers without renaming them", () => {
    expectError("a, \n1,2", "INVALID_HEADER", 1);
    expectError("name, name \n1,2", "DUPLICATE_HEADER", 1);
  });

  it("reports logical CSV records rather than physical lines", () => {
    expectError('a,b\n"two\nlines",1\n\nwrong\n', "INVALID_ROW", 3);
    expectError("a,b\n1,2,3", "INVALID_ROW", 2);
  });

  it("rejects unclosed and improperly closed quotes", () => {
    expectError('a,b\n1,"unterminated', "INVALID_CSV", 2);
    expectError('a,b\n1,"wrong"tail', "INVALID_CSV", 2);
  });

  it("accepts the exact limits and rejects the next record or column", () => {
    const headers = Array.from({ length: 50 }, (_, index) => "c" + index);
    const row = Array.from({ length: 50 }, () => "0").join(",");
    const maximum =
      headers.join(",") +
      "\n" +
      Array.from({ length: 10_000 }, () => row).join("\n");
    const table = parseCsv(maximum);
    expect(table.rows).toHaveLength(10_000);
    expect(table.columns).toHaveLength(50);
    expectError(maximum + "\n" + row, "TOO_MANY_ROWS", 10_002);
    expectError([...headers, "overflow"].join(","), "TOO_MANY_COLUMNS");
  });
});
