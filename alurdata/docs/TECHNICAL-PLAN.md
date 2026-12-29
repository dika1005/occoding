# AlurData — Struktur Kode dan Kebutuhan Library

Tanggal: 29 Desember 2026. Status: rekomendasi teknis untuk MVP pada PRD v0.1.

Dokumen ini menjelaskan target struktur, tanggung jawab modul, library, dan kapan backend dibutuhkan. Tahap kedua sudah mencakup dataset/CSV, ringkasan, adapter baca/unduh, store, formulir, perubahan tipe, pembersihan/filter, eksekusi, invalidasi hasil, dan ekspor. Canvas/grafik belum tersedia. Lihat [status implementasi](IMPLEMENTATION.md) untuk membedakan kode tersedia dari bagian struktur yang masih direncanakan.

Pelengkap rancangan: [UML AlurData](uml/README.md) dan [skenario UC01–UC11](uml/USE-CASE-SCENARIOS.md).

## 1. Keputusan dasar

Pertahankan starter yang sudah tersedia: Next.js App Router, React, TypeScript strict, Tailwind CSS, ESLint, dan npm. Struktur app tetap di root proyek; alias @/ sudah menunjuk root. Semua pengolahan CSV MVP berjalan di browser sesuai PRD.

| Bagian | Pilihan |
| --- | --- |
| Framework | Next.js App Router yang sudah dipakai proyek |
| Bahasa | TypeScript; tipe untuk dataset, langkah, dan hasil |
| UI | shadcn/ui berbasis Base UI dan Tailwind |
| Canvas | React Flow, paket @xyflow/react |
| State | Zustand, dibuat untuk setiap workspace |
| CSV | Papa Parse |
| Tabel | TanStack Table dengan pagination 50 baris |
| Grafik | Recharts untuk batang dan scatter |
| Validasi | Zod untuk konfigurasi dan struktur alur |
| Mesin transformasi | Fungsi TypeScript terpisah dari React |
| Penyimpanan P0 | Memori sesi; refresh menghapus pekerjaan |
| Backend pengolah data | Belum diperlukan untuk P0 |
| Pengujian | Vitest untuk core; Playwright untuk perjalanan utama |

Ini rancangan satu aplikasi. Hosting Next.js dapat menjalankan server untuk penyajian halaman, tetapi MVP tidak mengirim CSV pengguna ke server dan tidak memerlukan endpoint pengolahan data.

## 2. Struktur folder

Struktur berikut adalah target penempatan berkas saat implementasi. Folder dan README sudah dibuat; berkas konfigurasi/fitur yang belum ada ditambahkan ketika bagiannya dikerjakan. Tidak perlu membuat stub kosong untuk seluruh nama sekaligus.

    alurdata/
    ├── app/                              # Routing dan susunan halaman Next.js
    │   ├── layout.tsx                    # Font, metadata, dan CSS global
    │   ├── globals.css                   # Token desain dan Tailwind
    │   ├── page.tsx                      # Halaman awal dan pintu masuk workspace
    │   └── error.tsx                     # Dibuat saat error boundary diperlukan
    ├── components/
    │   └── ui/                           # Komponen dasar dari shadcn/ui
    │       ├── button.tsx
    │       ├── select.tsx
    │       ├── field.tsx
    │       ├── table.tsx
    │       ├── tabs.tsx
    │       └── resizable.tsx
    ├── features/
    │   └── workspace/                    # Pengalaman kerja AlurData
    │       ├── workspace.tsx             # Batas client dan komposisi fitur
    │       ├── components/
    │       │   ├── layout/               # Toolbar, panel, dan status
    │       │   ├── upload/               # Pemilih CSV dan data contoh
    │       │   ├── canvas/               # Canvas, kartu blok, daftar langkah
    │       │   ├── config/               # Form konfigurasi per blok
    │       │   └── results/              # Tabel, ringkasan, dan grafik
    │       ├── state/
    │       │   ├── workspace-store.ts    # Factory state dan actions
    │       │   ├── workspace-provider.tsx
    │       │   └── selectors.ts
    │       ├── hooks/
    │       │   ├── use-import-csv.ts
    │       │   └── use-run-pipeline.ts
    │       └── adapters/
    │           └── flow-view.ts          # Langkah domain -> nodes/edges
    ├── core/                             # Mesin data terpisah dari React
    │   ├── dataset/
    │   │   ├── types.ts                  # Dataset, Column, Row, versi sumber
    │   │   ├── limits.ts                 # Batas dari PRD
    │   │   ├── infer-types.ts
    │   │   └── summarize.ts
    │   ├── csv/
    │   │   ├── parse.ts                  # String CSV -> tabel string
    │   │   ├── serialize.ts              # Tabel -> string CSV
    │   │   └── parse.test.ts
    │   ├── transforms/
    │   │   ├── clean.ts
    │   │   ├── filter.ts
    │   │   ├── clean.test.ts
    │   │   └── filter.test.ts
    │   ├── pipeline/
    │   │   ├── types.ts                  # Jenis langkah dan hasil
    │   │   ├── schemas.ts                # Schema konfigurasi dan alur
    │   │   ├── execute.ts                # Jalankan operasi berurutan
    │   │   ├── invalidate.ts             # Aturan pembatalan hasil
    │   │   └── execute.test.ts
    │   └── visualization/
    │       ├── bar-series.ts             # Frekuensi kategori
    │       └── scatter-series.ts         # Pasangan angka dan record sumber
    ├── lib/
    │   ├── utils.ts                      # cn() dari setup UI
    │   └── browser/
    │       ├── read-csv-file.ts          # File dan decoding UTF-8
    │       └── download-csv.ts           # Blob dan unduhan
    ├── public/
    │   └── samples/
    │       └── penjualan-contoh.csv      # Contoh sintetis untuk aplikasi
    ├── tests/
    │   ├── fixtures/
    │   │   └── penjualan-hasil-diharapkan.csv
    │   └── e2e/
    │       └── workspace.spec.ts
    ├── docs/
    │   ├── TECHNICAL-PLAN.md             # Dokumen ini
    │   └── ASSISTANCE.md                 # Bantuan aktual untuk lomba
    ├── components.json                  # Dibuat saat inisialisasi shadcn
    ├── vitest.config.mts                 # Konfigurasi pengujian core/adapters/state
    ├── playwright.config.ts             # Dibuat saat persiapan E2E
    ├── AGENTS.md                        # Instruksi lokal yang sudah ada
    ├── next.config.ts
    ├── eslint.config.mjs
    ├── tsconfig.json
    ├── package.json
    └── package-lock.json

Folder yang belum berisi implementasi memiliki README atau .gitkeep agar tercatat di Git. Hapus .gitkeep ketika folder mulai diimplementasikan.

## 3. Tanggung jawab dan aturan impor

| Area | Boleh bergantung pada | Hindari |
| --- | --- | --- |
| app | Workspace dan komponen tampilan | Algoritme CSV/filter di page.tsx |
| features/workspace | core, components/ui, lib, library React | Transformasi dataset tersebar dalam komponen |
| components/ui | Primitive UI dan lib/utils | Akses dataset atau aturan domain |
| core | Modul core lain, Papa Parse, Zod | React, Next.js, Zustand, DOM, akses jaringan |
| lib/browser | Browser API | Aturan pengambilan keputusan filter/pembersihan |
| tests | Implementasi dan fixture | Algoritme pembanding yang menyalin implementasi |

Gunakan nama berkas kebab-case, komponen PascalCase, dan union bertipe untuk konfigurasi. Letakkan tipe dekat modul pemiliknya. Folder types global, services, repositories, controllers, dan monorepo belum memiliki tanggung jawab pada MVP ini.

app/page.tsx dapat tetap menjadi Server Component yang merender Workspace. State, canvas, pemilih berkas, dan interaksi dimulai pada batas client di features/workspace/workspace.tsx. Panggil API browser setelah interaksi atau mount yang sesuai; Client Component tetap dapat diprarender Next.js. [S1]

## 4. Library UI dan keputusan UX

shadcn/ui berbasis Base UI sudah diinisialisasi dengan preset base-nova. Komponen sumber di components/ui dapat disesuaikan di proyek. Gunakan satu basis primitive secara konsisten. [S2]

| Kebutuhan | Komponen |
| --- | --- |
| Aksi dan status | Button, Badge, Progress, Spinner |
| Konfigurasi blok | Field, Input, Select, Checkbox |
| Hasil dan navigasi | Tabs, Table, Pagination, ScrollArea |
| Susunan panel | Resizable, Separator |
| Reset/ganti sumber | AlertDialog |
| Kesalahan di formulir | Alert dan pesan validasi Field |
| Hasil kosong | Empty |
| Notifikasi | Toast dari basis Base UI |

Resizable menggunakan react-resizable-panels dan mendukung interaksi keyboard. Basis Base UI memiliki komponen Toast sendiri. [S3] Gunakan lucide-react untuk ikon. Tema gelap, command palette, dan animasi khusus menunggu kebutuhan nyata; CSS transition cukup untuk umpan balik awal.

Susunan layar: header untuk sumber/status/aksi; canvas di tengah; konfigurasi di kanan; tab Tabel/Ringkasan/Grafik di bawah. Daftar langkah juga menyediakan tombol naik/turun/tambah/hapus sehingga drag bukan syarat penggunaan.

Gunakan token semantik Tailwind di app/globals.css, label Bahasa Indonesia, dan status berupa teks/ikon selain warna. Simpan draft formulir lokal sampai tombol Terapkan agar setiap karakter yang diketik tidak membatalkan hasil. Sesudah Terapkan, hasil terdampak dibatalkan; tombol Jalankan alur tetap memulai eksekusi secara terpisah. Ini rincian UX implementasi dari perubahan konfigurasi dalam PRD.

## 5. Library data dan state

| Library | Kegunaan dan keputusan |
| --- | --- |
| @xyflow/react | Canvas, blok, garis, pan, zoom. Impor stylesheet dan beri ukuran container. Urutan eksekusi mengikuti langkah domain, bukan koordinat. [S4] |
| papaparse | Parse dan serialize CSV. Delimiter koma dan dynamicTyping: false agar nilai mentah tetap string. [S5] |
| zustand | Sumber, konfigurasi, pilihan blok, hasil, dan versi. Factory/provider per workspace; Server Component tidak membaca/menulis store. [S6] |
| @tanstack/react-table | Model tabel dan pagination pada hasil core. Pembatasan halaman hanya untuk tampilan. [S7] |
| recharts | Batang dan scatter; seri dibentuk di core/visualization. Tambahkan react-is dengan versi yang cocok dengan React. [S8] |
| zod | Validasi bentuk konfigurasi/operasi dan pesan field. Periksa referensi kolom dan kecocokan tipe sebelum eksekusi. [S9] |

Validasi UTF-8 secara ketat dengan TextDecoder sebelum parsing. Parse sebagai array dengan header: false, validasi header sendiri, lalu pisahkan baris pertama. Papa Parse dapat mengganti nama header duplikat otomatis saat header: true; perilaku itu berbeda dari PRD yang mewajibkan penolakan. Jumlah field tiap record dan batas dataset juga divalidasi aplikasi. [S5]

TanStack Table dipakai untuk pratinjau. Filter bisnis berada di core, bukan menjadi filter tambahan tabel. Unduhan memakai seluruh hasil pipeline, bukan halaman aktif atau subset yang digambar grafik.

## 6. Kontrak mesin data

1. lib/browser memeriksa ukuran dan membaca UTF-8.
2. core/csv menghasilkan tabel string dengan indeks record sumber; validasi selesai sebelum sumber aktif diganti.
3. core/dataset menghitung tipe dan ringkasan tanpa mengubah string sumber.
4. core/pipeline memvalidasi konfigurasi, mengambil snapshot versi sumber/alur, lalu mengeksekusi langkah berurutan.
5. core/transforms menghasilkan data baru secara logis tanpa memodifikasi sumber; indeks record tetap dapat ditelusuri.
6. core/visualization membentuk seri baca; tabel diteruskan utuh ke langkah selanjutnya.
7. Store menerima hasil per langkah, metrik, status, dan versinya; UI menggunakan selector.
8. Ekspor hanya memakai hasil dengan versi yang cocok. Serializer menghasilkan string CSV, kemudian adapter browser mengunduhnya.

Dataset lengkap disimpan pada state sumber/hasil, tidak disalin ke data setiap node React Flow. Node cukup memuat ID langkah, status, dan metrik tampilan. Pisahkan versi sumber, versi konfigurasi, dan posisi canvas. Perpindahan posisi visual tidak membatalkan hasil.

Perubahan operasi membatalkan hasil langkah tersebut dan seluruh langkah setelahnya; hasil hulu tetap dapat dilihat. Gunakan referensi node stabil dan selector secukupnya agar UI tidak merender ulang seluruh hasil untuk perubahan kecil.

## 7. Performa dan Web Worker

Mulai dari core yang dapat dipanggil dan diuji tanpa UI. Ukur batas PRD, termasuk 10.000 baris × 50 kolom. Jika eksekusi menghalangi interaksi atau indikator, pindahkan proses berat ke Web Worker.

Jika dibutuhkan, tambahkan features/workspace/workers/pipeline.worker.ts beserta adapter. Pesan menyertakan ID eksekusi/versi; tangani error dan cegah hasil pekerjaan lama diterapkan. Worker menjalankan proses lokal di browser dan tidak menambah backend. Folder worker belum dibuat karena keputusan bergantung pengukuran.

## 8. Kebutuhan backend

P0 tidak memerlukan database, autentikasi, endpoint upload, atau server transformasi. Sumber dan hasil berada di memori browser. Next.js menyajikan halaman aplikasi; paket hosting dipilih saat deployment.

Pilihan pengembangan berikut ditambahkan hanya setelah kebutuhan produk berubah:

| Kebutuhan baru | Pilihan rancangan |
| --- | --- |
| Simpan alur lintas perangkat | Next.js Route Handlers + PostgreSQL; Prisma dapat menjadi ORM setelah model data ditetapkan |
| Simpan dataset | Object storage untuk file, database untuk metadata, dan persetujuan pengiriman data pada alur produk |
| Akun dan proyek privat | Autentikasi serta otorisasi sesuai model kepemilikan |
| Pelatihan model di Python | Layanan FastAPI; library pengolahan dan model dipilih sesuai tugas |
| Pekerjaan lama | Antrean pekerjaan dan progres setelah kebutuhan resource/deployment diketahui |

Ini opsi arsitektur, bukan dependency P0. FastAPI melayani API Python, sedangkan Prisma menyediakan akses database di Node/TypeScript. [S10] Core TypeScript dapat dipakai kembali di worker atau lingkungan JavaScript. Jika menambah Python, pertahankan kontrak dan fixture; implementasi transformasi Python perlu ditulis serta diuji terpisah.

## 9. Versi dan urutan pemasangan

Versi starter dari package.json: Next.js 16.5.3, React/React DOM 19.3.1, Tailwind 4.3.3. Metadata registry diperiksa 29 Desember 2026. Daftar di bawah adalah rencana pemasangan per tahap. Papa Parse, Zustand, Zod, shadcn/Base UI, Vitest, dan Playwright sudah dipasang serta diperiksa melalui build; React Flow, TanStack Table, dan Recharts belum dipasang. Versi aktual selalu mengikuti package-lock.json; status rinci di IMPLEMENTATION.md.

| Paket | Versi teramati |
| --- | --- |
| @xyflow/react | 13.1.0 |
| papaparse / @types/papaparse | 5.7.2 / 5.5.3 |
| zustand | 5.1.1 |
| @tanstack/react-table | 9.3.8 |
| recharts | 3.11.3 |
| zod | 4.6.7 |
| shadcn CLI / @base-ui/react | 4.24.1 / 1.10.0 |
| lucide-react | 1.96.0 |
| vitest / @playwright/test | 5.1.2 / 1.66.1 |

React Flow 13 dan TanStack Table 9 harus memakai dokumentasi major yang sesuai; tutorial major lama dapat berbeda API. Lockfile menjadi catatan versi aktual setelah instalasi dan verifikasi.

Perintah dijalankan dari root alurdata ketika mulai mengerjakan bagian terkait.

### 9.1 Mesin data dan state

    npm install papaparse@5.7.2 zustand@5.1.1 zod@4.6.7
    npm install -D @types/papaparse@5.5.3

### 9.2 Canvas, tabel, grafik

    npm install @xyflow/react@13.1.0 @tanstack/react-table@9.3.8 recharts@3.11.3 react-is@19.3.1

react-is mengikuti versi React starter; sesuaikan bila React berubah.

### 9.3 UI

    npx shadcn@latest init --base base --preset nova --template next --no-monorepo
    npm install lucide-react@1.96.0

Rekomendasi sumber komponen adalah registry resmi @shadcn. Tambahkan komponen ketika mulai dipakai, dengan kelompok berikut sebagai acuan:

    npx shadcn@latest add @shadcn/button @shadcn/field @shadcn/input @shadcn/select @shadcn/checkbox @shadcn/tabs @shadcn/table @shadcn/badge
    npx shadcn@latest add @shadcn/resizable @shadcn/separator @shadcn/alert @shadcn/alert-dialog @shadcn/empty @shadcn/progress @shadcn/toast @shadcn/pagination @shadcn/scroll-area @shadcn/spinner

CLI menambahkan sumber dan dependency komponen yang dibutuhkan. Tahap pertama memakai cn, class-variance-authority, dan primitive Base UI sesuai hasil CLI. Periksa diff app/globals.css, components.json, dan lockfile; pertahankan alias @/ serta konfigurasi Tailwind starter.

### 9.4 Pengujian

    npm install -D vitest@5.1.2 vite @types/node@^26 @playwright/test@1.66.1
    npx playwright install chromium

Runtime lokal saat pemeriksaan adalah Node 26.15.1. Vitest 5 membutuhkan Node yang sesuai dan Vite untuk pengujian. @types/node sudah diselaraskan dari ^20 ke 26.6.12 pada tahap pertama. Vite dipakai test runner; aplikasi tetap dibangun dengan Next.js. [S11]

vitest.config.mts dan playwright.config.ts sudah tersedia. Ekstensi .mts membuat konfigurasi Vitest eksplisit sebagai ESM tanpa mengubah format modul seluruh aplikasi. Script test, test:watch, test:e2e, dan typecheck sudah ditambahkan. E2E memakai production build pada port 3100; jalankan npm run build terlebih dahulu.

## 10. Urutan menulis kode

| Tahap | Fokus | Bukti selesai |
| --- | --- | --- |
| 1 | Dataset dan CSV | Nilai mentah terjaga, sumber valid terbaca, input salah ditolak |
| 2 | Transformasi dan pipeline | Urutan jumlah baris contoh: 10 → 8 → 7 → 5 |
| 3 | State, provider, hooks, upload | Sumber diterapkan atomik; pembatalan hasil benar |
| 4 | Workspace, canvas, konfigurasi | Langkah dapat dipilih/diurutkan dan dijalankan manual |
| 5 | Tabel, ringkasan, grafik, ekspor | Seluruh hasil valid dapat diperiksa dan diunduh |
| 6 | E2E, performa, dokumentasi | Alur utama lulus dan batas PRD diverifikasi |

Kasus unit test penting: CSV berkutip, header duplikat, kode berawalan nol, angka nol, nilai kosong, duplikat, filter numerik, hasil kosong, pembatalan hasil, dan ekspor seluruh baris. E2E memeriksa perjalanan pengguna. Struktur folder dan dokumentasi ini sendiri tidak memerlukan suite test baru.

## 11. Contoh yang sudah disiapkan

- public/samples/penjualan-contoh.csv: data sintetis dari PRD, 10 baris data.
- tests/fixtures/penjualan-hasil-diharapkan.csv: hasil acuan 5 baris setelah menghapus kosong pada jumlah/harga_satuan, deduplikasi, dan filter jumlah ≥ 2.

Berkas berasal dari fixture yang sudah ada di workspace. Hasil acuan dipakai untuk pengujian, bukan untuk menggantikan hasil perhitungan mesin aplikasi.

## 12. Referensi

Dokumentasi primer berikut mendasari rekomendasi. Versi teramati pada bagian 9 diperoleh melalui metadata npm.

- [S1] Dokumentasi Next.js lokal: node_modules/next/dist/docs/app/getting-started/project-structure.md dan server-and-client-components.md. Daring: https://nextjs.org/docs/app/getting-started/server-and-client-components
- [S2] shadcn/ui: https://ui.shadcn.com/docs/installation/next
- [S3] Resizable: https://ui.shadcn.com/docs/components/base/resizable ; Toast: https://ui.shadcn.com/docs/changelog/2026-07-toast
- [S4] React Flow: https://reactflow.dev/learn/concepts/building-a-flow
- [S5] Papa Parse: https://www.papaparse.com/docs
- [S6] Zustand: https://zustand.docs.pmnd.rs/learn/guides/nextjs
- [S7] TanStack Table: https://tanstack.com/table/latest/docs/framework/react/guide/pagination
- [S8] Recharts: https://github.com/recharts/recharts
- [S9] Zod: https://zod.dev/basics
- [S10] FastAPI: https://fastapi.tiangolo.com/ ; Prisma: https://www.prisma.io/docs/orm
- [S11] Vitest: https://vitest.dev/guide/
