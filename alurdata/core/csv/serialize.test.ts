import { describe, expect, it } from "vitest";
import { parseCsv } from "./parse";
import { resultFilename, serializeCsv } from "./serialize";

describe("CSV serialization", () => {
  it.each([
    'a,b\n"x,y","two\nlines"\n"quoted ""word""",0012',
    'one\n""\n" "\n0\n=1+2',
    "nama,nilai\n",
  ])("roundtrips all raw strings and header-only outputs: %j", (csv) => {
    const table = parseCsv(csv);
    const result = parseCsv(serializeCsv(table));
    expect(result.columns.map((column) => column.name)).toEqual(
      table.columns.map((column) => column.name),
    );
    expect(result.rows.map((row) => row.cells)).toEqual(
      table.rows.map((row) => row.cells),
    );
  });
  it("serializes every row independent of table pagination", () => {
    const table = parseCsv(
      "n\n" + Array.from({ length: 125 }, (_, index) => index).join("\n"),
    );
    expect(parseCsv(serializeCsv(table)).rows).toHaveLength(125);
  });
  it("names the result from the source file", () => {
    expect(resultFilename("Data.CSV")).toBe("Data-hasil.csv");
    expect(resultFilename("data")).toBe("data-hasil.csv");
  });
});
