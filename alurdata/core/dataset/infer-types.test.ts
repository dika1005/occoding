import { describe, expect, it } from "vitest";
import { inferColumnKind, isMissing, parseNumericCell } from "./infer-types";

describe("numeric grammar and missing values", () => {
  it.each(["", " ", "\t\n"])(
    "recognizes whitespace-only cells as missing: %j",
    (value) => {
      expect(isMissing(value)).toBe(true);
      expect(parseNumericCell(value)).toBeNull();
    },
  );

  it.each(["0", "NA", "null"])(
    "does not treat a present value as missing: %j",
    (value) => {
      expect(isMissing(value)).toBe(false);
    },
  );

  it.each([
    ["0", 0],
    [" -12.5 ", -12.5],
    [".25", 0.25],
    ["1.", 1],
    ["9007199254740991", Number.MAX_SAFE_INTEGER],
    ["0012", 12],
  ])("parses explicit numeric value %j", (value, expected) => {
    expect(parseNumericCell(value as string)).toBe(expected);
  });

  it.each([
    "+1",
    "1e3",
    "1,2",
    "1,000",
    "Infinity",
    "NaN",
    "9007199254740992",
    "-9007199254740992",
    "1 2",
    "--1",
  ])("rejects unsupported numeric syntax %j", (value) => {
    expect(parseNumericCell(value)).toBeNull();
  });

  it("infers across all nonempty cells, preserving identifiers with leading zeroes", () => {
    expect(inferColumnKind(["1", "2.5", "", " -3 "])).toBe("NUMBER");
    expect(inferColumnKind(["0", "0012"])).toBe("TEXT");
    expect(inferColumnKind(["-01"])).toBe("TEXT");
    expect(inferColumnKind(["1", "oops"])).toBe("TEXT");
    expect(inferColumnKind(["", " "])).toBe("TEXT");
    expect(inferColumnKind([])).toBe("TEXT");
  });
});
