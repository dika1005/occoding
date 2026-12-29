import { readFileSync } from "node:fs";
import { test as base, expect, type Page } from "@playwright/test";

const test = base.extend<{ pageErrors: string[] }>({
  pageErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await use(errors);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});
const choose = (page: Page, position: number, label: string) =>
  page
    .getByRole("button", {
      name: "Pilih langkah " + position + ": " + label,
      exact: true,
    })
    .click();
const apply = (page: Page) =>
  page.getByRole("button", { name: "Terapkan", exact: true }).click();
async function sample(page: Page) {
  await page.getByRole("button", { name: "Coba data contoh" }).click();
  await expect(page.getByTestId("metric-rows")).toBeVisible();
}
async function configureSample(page: Page) {
  await sample(page);
  await choose(page, 2, "Bersihkan");
  await page.getByLabel("Penanganan nilai kosong").selectOption("DROP");
  await page.getByRole("checkbox", { name: "jumlah", exact: true }).check();
  await page
    .getByRole("checkbox", { name: "harga_satuan", exact: true })
    .check();
  await page
    .getByRole("checkbox", { name: "Hapus duplikat", exact: true })
    .check();
  await apply(page);
  await choose(page, 3, "Filter");
  await page
    .getByRole("button", { name: "Tambah kondisi (0/3)", exact: true })
    .click();
  await page.getByLabel("Kolom 1", { exact: true }).selectOption("column-2");
  await page.getByLabel("Operator 1", { exact: true }).selectOption("GTE");
  await page.getByLabel("Nilai 1", { exact: true }).fill("2");
  await apply(page);
}
async function run(page: Page, expected: number) {
  await page
    .getByRole("button", { name: "Jalankan alur", exact: true })
    .click();
  await expect(page.getByTestId("pipeline-status")).toContainText(
    "Selesai. Hasil akhir " + expected + " baris.",
  );
}
async function download(page: Page) {
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Unduh CSV", exact: true }).click(),
  ]);
  return {
    name: file.suggestedFilename(),
    csv: readFileSync((await file.path())!, "utf8"),
  };
}
test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("cleans and filters the sample and downloads exactly the expected final fixture", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET") requests.push(request.url());
  });
  await configureSample(page);
  await expect(
    page.getByRole("button", { name: "Unduh CSV", exact: true }),
  ).toBeDisabled();
  await run(page, 5);
  await expect(page.getByTestId("step-result-metrics")).toContainText(
    "2 baris tidak memenuhi kondisi",
  );
  await choose(page, 2, "Bersihkan");
  await expect(page.getByTestId("step-result-metrics")).toContainText(
    "2 baris kosong dihapus; 1 duplikat dihapus",
  );
  await choose(page, 5, "Ekspor CSV");
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(6);
  const file = await download(page);
  expect(file.name).toBe("penjualan-contoh-hasil.csv");
  const expected = readFileSync(
    "tests/fixtures/penjualan-hasil-diharapkan.csv",
    "utf8",
  );
  expect(file.csv.replaceAll("\r\n", "\n").trim()).toBe(expected.trim());
  await choose(page, 1, "Input CSV");
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(11);
  expect(requests).toEqual([]);
});

test("preserves per-step drafts and prevents execution before applying them", async ({
  page,
}) => {
  await sample(page);
  await choose(page, 2, "Bersihkan");
  await page
    .getByRole("checkbox", { name: "Hapus duplikat", exact: true })
    .check();
  await expect(
    page.getByRole("button", { name: "Jalankan alur", exact: true }),
  ).toBeDisabled();
  await choose(page, 3, "Filter");
  await choose(page, 2, "Bersihkan");
  await expect(
    page.getByRole("checkbox", { name: "Hapus duplikat", exact: true }),
  ).toBeChecked();
  await page
    .getByRole("button", { name: "Batalkan perubahan", exact: true })
    .click();
  await expect(
    page.getByRole("checkbox", { name: "Hapus duplikat", exact: true }),
  ).not.toBeChecked();
  await run(page, 10);
});

test("combines three AND conditions and enforces the form limit", async ({
  page,
}) => {
  await configureSample(page);
  await page
    .getByRole("button", { name: "Tambah kondisi (1/3)", exact: true })
    .click();
  await page.getByLabel("Kolom 2", { exact: true }).selectOption("column-1");
  await page.getByLabel("Nilai 2", { exact: true }).fill("buku");
  await page
    .getByRole("button", { name: "Tambah kondisi (2/3)", exact: true })
    .click();
  await page.getByLabel("Kolom 3", { exact: true }).selectOption("column-4");
  await page.getByLabel("Operator 3", { exact: true }).selectOption("CONTAINS");
  await page.getByLabel("Nilai 3", { exact: true }).fill("ban");
  await expect(
    page.getByRole("button", { name: "Tambah kondisi (3/3)", exact: true }),
  ).toBeDisabled();
  await apply(page);
  await run(page, 1);
  await expect(
    page.getByRole("cell", { name: "T001", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(2);
});

test("invalidates downstream results, retains upstream, and exports a valid zero-row result", async ({
  page,
}) => {
  await configureSample(page);
  await run(page, 5);
  await page.getByLabel("Nilai 1", { exact: true }).fill("100");
  await expect(
    page.getByRole("button", { name: "Unduh CSV", exact: true }),
  ).toBeDisabled();
  await apply(page);
  await expect(
    page.getByText("Hasil perlu dijalankan ulang", { exact: true }),
  ).toBeVisible();
  await choose(page, 2, "Bersihkan");
  await expect(
    page.getByRole("heading", { name: "Hasil Bersihkan", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(8);
  await choose(page, 3, "Filter");
  await run(page, 0);
  await expect(
    page.getByText("Tidak ada baris yang cocok", { exact: true }),
  ).toBeVisible();
  const file = await download(page);
  expect(file.csv.trim()).toBe(
    "transaksi_id,kategori,jumlah,harga_satuan,kota",
  );
});

test("validates numeric fills, then fills before deduplicating without changing source", async ({
  page,
}) => {
  await page
    .getByLabel("Berkas CSV")
    .setInputFiles({
      name: "isi.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("a,n\nx,\nx,0\nx, \ny,1"),
    });
  await choose(page, 2, "Bersihkan");
  await page.getByLabel("Penanganan nilai kosong").selectOption("FILL");
  await page.getByRole("checkbox", { name: "n", exact: true }).check();
  await page.getByLabel("Konstanta pengisi").fill("oops");
  await apply(page);
  await expect(
    page
      .getByText(
        "Konstanta untuk kolom Angka harus berupa angka desimal yang valid.",
      )
      .first(),
  ).toBeVisible();
  await page.getByLabel("Konstanta pengisi").fill("0");
  await page
    .getByRole("checkbox", { name: "Hapus duplikat", exact: true })
    .check();
  await apply(page);
  await run(page, 2);
  await expect(page.getByTestId("step-result-metrics")).toContainText(
    "2 duplikat dihapus; 2 sel diisi",
  );
  await choose(page, 1, "Input CSV");
  await expect(page.getByTestId("metric-rows").locator("dd")).toHaveText("4");
  await expect(page.getByTestId("metric-missing").locator("dd")).toHaveText(
    "2",
  );
});

test("adds, reorders, and removes steps while enforcing boundaries and max eight steps", async ({
  page,
}) => {
  await sample(page);
  await choose(page, 3, "Filter");
  await page
    .getByRole("button", { name: "Naikkan langkah", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Pilih langkah 2: Filter", exact: true }),
  ).toHaveAttribute("aria-current", "step");
  for (let i = 0; i < 3; i++)
    await page
      .getByRole("button", { name: "Tambah Filter", exact: true })
      .click();
  await expect(page.getByText("8/8 langkah", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Tambah Filter", exact: true }),
  ).toBeDisabled();
  await page
    .getByRole("button", { name: "Hapus langkah", exact: true })
    .click();
  await expect(page.getByText("7/8 langkah", { exact: true })).toBeVisible();
  await choose(page, 1, "Input CSV");
  await expect(
    page.getByRole("button", { name: "Hapus langkah", exact: true }),
  ).toHaveCount(0);
  await run(page, 10);
});

test("validates source type overrides and blocks incompatible applied filters before execution", async ({
  page,
}) => {
  await configureSample(page);
  await run(page, 5);
  await choose(page, 1, "Input CSV");
  await page.getByLabel("kategori", { exact: true }).selectOption("NUMBER");
  await apply(page);
  await expect(
    page.getByText(
      /Kolom “kategori” tidak dapat dibaca sebagai Angka pada record 2/,
    ),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Batalkan perubahan", exact: true })
    .click();
  await page.getByLabel("jumlah", { exact: true }).selectOption("TEXT");
  await apply(page);
  await expect(
    page.getByRole("button", { name: "Unduh CSV", exact: true }),
  ).toBeDisabled();
  await page
    .getByRole("button", { name: "Jalankan alur", exact: true })
    .click();
  await expect(
    page.getByText("Periksa pengaturan sebelum menjalankan", { exact: true }),
  ).toBeVisible();
  await choose(page, 3, "Filter");
  await page.getByLabel("Operator 1", { exact: true }).selectOption("TEXT_EQ");
  await apply(page);
  await run(page, 2);
});

test("downloads all final rows while the table displays only one page", async ({
  page,
}) => {
  const rows = Array.from(
    { length: 125 },
    (_, index) => "id-" + index + "," + index,
  );
  await page
    .getByLabel("Berkas CSV")
    .setInputFiles({
      name: "banyak.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("id,n\n" + rows.join("\n")),
    });
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(51);
  await run(page, 125);
  const file = await download(page);
  expect(file.csv.replaceAll("\r\n", "\n").trim().split("\n")).toEqual([
    "id,n",
    ...rows,
  ]);
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(51);
});
