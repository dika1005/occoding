# Core pengolahan data

Modul TypeScript untuk dataset, CSV, transformasi, eksekusi, dan seri grafik. Tidak mengimpor React, Next.js, Zustand, DOM, atau akses jaringan.

- dataset: tipe, batas, inferensi tipe, ringkasan.
- csv: string CSV menjadi tabel string dan serialisasi.
- transforms: pembersihan/filter yang tidak mengubah sumber.
- pipeline: jenis langkah, validasi, urutan eksekusi, pembatalan hasil.
- visualization: frekuensi kategori dan scatter dengan indeks record sumber.

Unit test dekat implementasinya, misalnya transforms/filter.test.ts. Fixture hasil ada di ../tests/fixtures. Kontrak terperinci ada di ../docs/TECHNICAL-PLAN.md.
