# Pengujian

Unit test core dekat implementasi sebagai *.test.ts. Folder ini untuk fixture dan pengujian browser lintas modul.

- fixtures/penjualan-hasil-diharapkan.csv: hasil acuan PRD, 5 baris.
- e2e/workspace.spec.ts: perjalanan impor/contoh, pergantian sumber, tabel, ringkasan, reset, keyboard, dan layar kecil.
- e2e/pipeline.spec.ts: draf/konfigurasi, bersihkan/filter, tiga kondisi AND, versi hasil, tipe kolom, struktur alur, eksekusi, hasil kosong, serta unduhan penuh terhadap fixture.

Sumber di ../public/samples/penjualan-contoh.csv. Transformasi yang diuji: 10 → 8 setelah membuang kosong → 7 sesudah deduplikasi → 5 setelah jumlah ≥ 2. Nilai dan urutan hasil akhir diperiksa terhadap fixture independen, termasuk CSV yang diunduh melalui browser.

Perintah dari root aplikasi:

    npm test
    npm run typecheck
    npm run lint

Vitest menggunakan environment Node dan hanya menemukan *.test.ts pada core, lib, dan features. Tidak memakai file E2E sebagai unit test.

Pengujian browser:

    npx playwright install chromium
    npm run build
    npm run test:e2e

Playwright menjalankan production server pada 127.0.0.1:3100, atau memakai server yang sudah tersedia pada alamat tersebut di lingkungan lokal. Screenshot dan trace kegagalan disimpan di test-results/ dan diabaikan Git. Pengujian browser saat ini memakai Chromium; belum memverifikasi Firefox/WebKit.
