# AlurData

Aplikasi web untuk menyiapkan dan memahami CSV melalui alur visual:
Input → Bersihkan → Filter → Visualisasi → Ekspor.

Status: impor, ringkasan, perubahan tipe kolom, pembersihan, filter, eksekusi berurutan, hasil tiap langkah, dan ekspor CSV sudah berjalan. Langkah ditata lewat daftar dengan tombol tambah/naik/turun/hapus; canvas dan grafik masih tahap berikutnya. Visualisasi saat ini meneruskan data tanpa perubahan.

## Panduan pengembangan

- [Struktur kode, library, dan backend](docs/TECHNICAL-PLAN.md)
- [UML: use case, activity, sequence, dan class](docs/uml/README.md)
- [Skenario use case UC01–UC11](docs/uml/USE-CASE-SCENARIOS.md)
- [Daftar bantuan aktual](docs/ASSISTANCE.md)
- [Tanggung jawab workspace](features/workspace/README.md)
- [Kontrak core pengolahan](core/README.md)
- [Rencana pengujian](tests/README.md)
- [Status implementasi dan pemeriksaan](docs/IMPLEMENTATION.md)

## Struktur utama

    app/                  Routing dan susunan halaman
    components/ui/        Komponen dasar shadcn/ui
    features/workspace/   Canvas, konfigurasi, upload, hasil, dan state
    core/                 CSV, dataset, transformasi, pipeline, dan seri grafik
    lib/browser/          Baca file dan unduhan di browser
    public/samples/       CSV contoh sintetis
    tests/                Fixture hasil dan rencana E2E
    docs/                 Rencana teknis dan dokumentasi

## Menjalankan aplikasi

Gunakan npm sesuai package-lock.json proyek.

    npm ci
    npm run dev

Buka localhost pada port yang ditampilkan terminal. Pilih Coba data contoh atau impor satu CSV. Berkas dibaca lokal; tidak ada endpoint upload. Refresh halaman menghapus sumber, draf, pengaturan, dan hasil aktif.

Contoh pengolahan:

1. Pilih Coba data contoh.
2. Pada Bersihkan, pilih Hapus baris untuk jumlah dan harga_satuan, aktifkan Hapus duplikat, lalu Terapkan.
3. Pada Filter, tambahkan kondisi jumlah ≥ 2, lalu Terapkan.
4. Tekan Jalankan alur, pilih tiap langkah untuk memeriksa hasil, lalu Unduh CSV.

Hasil akhir adalah lima transaksi: T001, T002, T005, T007, dan T009. Formulir memakai draf lokal; Terapkan menyimpan pengaturan dan Jalankan alur memprosesnya. Ekspor dan eksekusi dinonaktifkan selama ada draf yang belum diterapkan/dibatalkan.

Perintah yang sudah tersedia:

    npm run lint
    npm run typecheck
    npm test
    npm run build
    npm run start

Pengujian browser memakai production build dan menjalankan server pengujian pada port 3100:

    npx playwright install chromium
    npm run build
    npm run test:e2e

## Arah implementasi

Mesin data, state versi, konfigurasi, daftar langkah, dan ekspor sudah diimplementasikan. Berikutnya: canvas dan grafik, lalu pengukuran performa batas maksimum serta penyempurnaan rilis. Rencana keseluruhan ada di docs/TECHNICAL-PLAN.md; pasang library yang tersisa sesuai tahapnya.

Contoh sumber terdapat di public/samples/penjualan-contoh.csv. Hasil pengolahan diuji terhadap tests/fixtures/penjualan-hasil-diharapkan.csv. Rangkaian operasi menghasilkan 10 → 8 setelah menghapus kosong → 7 sesudah deduplikasi → 5 sesudah filter. Satu langkah Bersihkan menjalankan dua operasi pertama dan menampilkan metriknya.

## Batas MVP

Satu CSV UTF-8, maksimal 5 MiB, 10.000 baris data, 50 kolom, dan satu jalur maksimal delapan langkah. Semua pemrosesan berjalan lokal di browser dengan data di memori sesi. Backend pengolah data, akun, dan database ditambahkan hanya bila kebutuhan produk berkembang.
