import { describe, expect, it } from "vitest";
import { parseCsv } from "../csv/parse";
import { changeColumnKinds } from "./change-types";

describe("explicit column types", () => {
  it("permits explicit leading-zero numeric metadata without rewriting raw strings", () => {
    const table = parseCsv("kode\n0012\n0");
    const result = changeColumnKinds(table, { "column-0": "NUMBER" });
    expect(result.columns[0].kind).toBe("NUMBER");
    expect(result.rows).toBe(table.rows);
    expect(table.columns[0].kind).toBe("TEXT");
    expect(result.rows[0].cells[0]).toBe("0012");
  });
  it("rejects incompatible types with the original record and keeps the source", () => {
    const table = parseCsv("nilai\n1\noops");
    expect(() => changeColumnKinds(table, { "column-0": "NUMBER" })).toThrow(
      /record 3/,
    );
    expect(table.columns[0].kind).toBe("TEXT");
    expect(changeColumnKinds(table, { "column-0": "TEXT" })).toBe(table);
  });
});
