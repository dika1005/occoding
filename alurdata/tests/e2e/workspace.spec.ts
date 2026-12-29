import { test as base, expect } from "@playwright/test";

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

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("opens a sample and computes dataset and per-column metrics", async ({
  page,
}) => {
  await expect(
    page.getByRole("heading", { name: "Mulai dari datamu." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Coba data contoh" }).click();
  await expect(page.getByTestId("metric-rows")).toContainText("10");
  await expect(page.getByTestId("metric-columns")).toContainText("5");
  await expect(page.getByTestId("metric-missing")).toContainText("2");
  await expect(page.getByTestId("metric-duplicates")).toContainText("1");
  await expect(
    page.getByRole("cell", { name: "T001", exact: true }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Ringkasan kolom" }).click();
  const amount = page
    .getByRole("row")
    .filter({ has: page.getByRole("cell", { name: "jumlah", exact: true }) });
  await expect(amount).toContainText("Angka");
  await expect(amount).toContainText("3,666667");
});

test("uploads locally and paginates all rows while preserving identifiers and zero", async ({
  page,
}) => {
  const uploads: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET") uploads.push(request.url());
  });
  const rows = Array.from(
    { length: 51 },
    (_, index) => String(index).padStart(4, "0") + "," + index,
  );
  await page
    .getByLabel("Berkas CSV")
    .setInputFiles({
      name: "lokal.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("kode,nilai\n" + rows.join("\n")),
    });
  await expect(page.getByTestId("metric-rows")).toContainText("51");
  await expect(
    page.getByRole("cell", { name: "0000", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("cell", { name: "0", exact: true }),
  ).toBeVisible();
  await expect(page.getByTestId("metric-missing").locator("dd")).toHaveText(
    "0",
  );
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(51);
  await page.getByRole("button", { name: "Halaman berikutnya" }).click();
  await expect(
    page.getByRole("cell", { name: "0050", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(2);
  await expect(
    page.getByRole("button", { name: "Halaman berikutnya" }),
  ).toBeDisabled();
  expect(uploads).toEqual([]);
});

test("requires confirmation and retains the source after an invalid replacement", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Coba data contoh" }).click();
  await expect(page.getByTestId("metric-rows")).toBeVisible();
  const replacement = {
    name: "baru.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("a\n99"),
  };
  await page.getByLabel("Berkas CSV").setInputFiles(replacement);
  await page.getByRole("button", { name: "Batal", exact: true }).click();
  await expect(
    page.getByText("penjualan-contoh.csv", { exact: true }),
  ).toBeVisible();
  await page
    .getByLabel("Berkas CSV")
    .setInputFiles({
      name: "salah.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("a,a\n1,2"),
    });
  await page.getByRole("button", { name: "Ganti sumber", exact: true }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "CSV belum dapat dimuat" }),
  ).toContainText("berulang");
  await expect(
    page.getByText("penjualan-contoh.csv", { exact: true }),
  ).toBeVisible();
  await expect(page.getByTestId("metric-rows").locator("dd")).toHaveText("10");
  await page.getByLabel("Berkas CSV").setInputFiles(replacement);
  await page.getByRole("button", { name: "Ganti sumber", exact: true }).click();
  await expect(page.getByText("baru.csv", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("alert").filter({ hasText: "CSV belum dapat dimuat" }),
  ).toHaveCount(0);
  await expect(page.getByTestId("metric-rows").locator("dd")).toHaveText("1");
});

test("accepts header-only data, confirms reset, and clears the session on refresh", async ({
  page,
}) => {
  await page
    .getByLabel("Berkas CSV")
    .setInputFiles({
      name: "kosong.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("nama,nilai\n"),
    });
  await expect(
    page.getByText("Header terbaca, belum ada baris data"),
  ).toBeVisible();
  await expect(page.getByTestId("metric-rows").locator("dd")).toHaveText("0");
  await page.getByRole("button", { name: "Mulai ulang", exact: true }).click();
  await page.getByRole("button", { name: "Batal", exact: true }).click();
  await expect(page.getByText("kosong.csv", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Mulai ulang", exact: true }).click();
  await page
    .getByRole("button", { name: "Ya, mulai ulang", exact: true })
    .click();
  await page.getByRole("button", { name: "Coba data contoh" }).click();
  await expect(page.getByTestId("metric-rows")).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Mulai dari datamu." }),
  ).toBeVisible();
});

test("handles sample failures, locks controls during import, and permits retry", async ({
  page,
}) => {
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/samples/penjualan-contoh.csv", async (route) => {
    await gate;
    await route.fulfill({ status: 503, body: "unavailable" });
  });
  await page.getByRole("button", { name: "Coba data contoh" }).click();
  await expect(
    page.getByRole("button", { name: "Coba data contoh" }),
  ).toBeDisabled();
  await expect(
    page.getByRole("button", { name: "Pilih CSV", exact: true }),
  ).toBeDisabled();
  release();
  await expect(
    page.getByRole("alert").filter({ hasText: "CSV belum dapat dimuat" }),
  ).toContainText("Data contoh belum dapat dimuat");
  await page.unroute("**/samples/penjualan-contoh.csv");
  await page.getByRole("button", { name: "Coba data contoh" }).click();
  await expect(page.getByTestId("metric-rows")).toBeVisible();
});

test("supports file drop including quoted multiline cells", async ({
  page,
}) => {
  const dataTransfer = await page.evaluateHandle(() => {
    const transfer = new DataTransfer();
    transfer.items.add(
      new File(
        ['nama,catatan\nDika,"Halo, dunia\nbaris kedua"\n'],
        "drop.csv",
        { type: "text/csv" },
      ),
    );
    return transfer;
  });
  await page
    .getByTestId("csv-dropzone")
    .dispatchEvent("drop", { dataTransfer });
  await dataTransfer.dispose();
  await expect(
    page.getByRole("cell", { name: "Halo, dunia baris kedua", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("drop.csv", { exact: true })).toBeVisible();
});

test("keeps small screens within the viewport and supports keyboard controls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByText(/Tabel lebih nyaman diperiksa/)).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Langsung ke ruang kerja" }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Coba data contoh" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("metric-rows")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("tab", { name: "Tabel", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    page.getByRole("tab", { name: "Ringkasan kolom" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("tab", { name: "Ringkasan kolom" }),
  ).toHaveAttribute("aria-selected", "true");
});
