import { afterEach, describe, expect, it, vi } from "vitest";
import { DATASET_LIMITS } from "@/core/dataset/limits";
import { decodeCsvBytes, readCsvFile, readSampleCsv } from "./read-csv-file";

afterEach(() => vi.unstubAllGlobals());

describe("local CSV boundary", () => {
  it("decodes UTF-8 with optional BOM and rejects malformed bytes", () => {
    expect(
      decodeCsvBytes(new Uint8Array([0xef, 0xbb, 0xbf, 0x61]).buffer),
    ).toBe("a");
    expect(() => decodeCsvBytes(new Uint8Array([0xc3, 0x28]).buffer)).toThrow(
      /UTF-8/,
    );
  });

  it("enforces byte size at the exact 5 MiB boundary", () => {
    expect(
      decodeCsvBytes(new ArrayBuffer(DATASET_LIMITS.maxBytes)),
    ).toHaveLength(DATASET_LIMITS.maxBytes);
    expect(() =>
      decodeCsvBytes(new ArrayBuffer(DATASET_LIMITS.maxBytes + 1)),
    ).toThrow(/5 MiB/);
  });

  it("checks declared file size before reading, and explains read failures", async () => {
    const read = vi.fn();
    const tooLarge = {
      name: "large.csv",
      size: DATASET_LIMITS.maxBytes + 1,
      arrayBuffer: read,
    } as unknown as File;
    await expect(readCsvFile(tooLarge)).rejects.toMatchObject({
      code: "FILE_TOO_LARGE",
    });
    expect(read).not.toHaveBeenCalled();
    const broken = {
      name: "broken.csv",
      size: 1,
      arrayBuffer: () => Promise.reject(new Error("disk")),
    } as unknown as File;
    await expect(readCsvFile(broken)).rejects.toMatchObject({
      code: "READ_FAILED",
    });
  });

  it("profiles a local file without any network request", async () => {
    const network = vi.fn();
    vi.stubGlobal("fetch", network);
    const source = await readCsvFile(
      new File(["kode,nilai\n0012,0\n"], "lokal.csv", { type: "text/csv" }),
    );
    expect(source).toMatchObject({
      name: "lokal.csv",
      origin: "file",
      summary: { rowCount: 1, missingCellCount: 0 },
    });
    expect(source.table.rows[0].cells).toEqual(["0012", "0"]);
    expect(network).not.toHaveBeenCalled();
  });

  it("validates samples through the same parser and handles unavailable assets", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("a,a\n1,2"))
      .mockResolvedValueOnce(new Response("missing", { status: 404 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(readSampleCsv()).rejects.toMatchObject({
      code: "DUPLICATE_HEADER",
    });
    await expect(readSampleCsv()).rejects.toMatchObject({
      code: "SAMPLE_UNAVAILABLE",
    });
    expect(fetchMock).toHaveBeenCalledWith("/samples/penjualan-contoh.csv");
  });
});
