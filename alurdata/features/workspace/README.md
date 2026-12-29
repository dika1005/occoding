# Workspace

Interaksi utama AlurData: memilih sumber, mengatur blok, menjalankan alur, dan memeriksa hasil. Rencana lengkap ada di ../../docs/TECHNICAL-PLAN.md.

- components/layout: toolbar, susunan panel, status.
- components/upload: pemilih CSV dan data contoh.
- components/canvas: React Flow, kartu, dan daftar langkah.
- components/config: formulir konfigurasi per jenis langkah.
- components/results: tabel, ringkasan, grafik.
- state: factory Zustand, provider per workspace, selectors.
- hooks: penghubung browser, state, dan core.
- adapters: pemetaan langkah domain ke tampilan canvas.

workspace.tsx adalah pintu Client Component. Store dibuat per WorkspaceProvider dan menerima sumber baru hanya setelah validasi selesai. pipeline-workspace.tsx menghubungkan daftar langkah, draf formulir, hasil terpilih, serta aksi eksekusi/unduh. Transformasi ada di core dan use-run-pipeline.ts menghubungkannya dengan callback store. Saat ini UI memakai daftar berurutan dan tabel sederhana dengan pagination; canvas serta grafik belum tersedia. Integrasi canvas nantinya memakai urutan langkah kanonis yang sama dengan eksekutor.
