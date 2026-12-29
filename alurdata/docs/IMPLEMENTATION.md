# Status implementasi AlurData

Tanggal: 29 Desember 2026. Status setelah tahap kedua: impor, pengolahan, pratinjau, dan ekspor CSV.

## Tersedia

- Pemilihan satu file, drag-and-drop, dan data penjualan contoh sintetis.
- Validasi 5 MiB, decoding UTF-8 ketat/BOM, header trim/unik, jumlah field, 10.000 baris data, dan 50 kolom.
- Parser mempertahankan string asli, kutip, koma, serta baris baru di dalam field. Delimiter selalu koma; tidak melakukan deteksi delimiter otomatis.
- Hanya baris fisik benar-benar kosong yang dilewati. Record berkutip kosong, whitespace, atau delimiter tetap menjadi data.
- Pengenalan tipe Teks/Angka tanpa mengubah string. Semua nilai nonkosong diperiksa, integer berawalan nol tetap Teks, dan kolom seluruhnya kosong bertipe Teks.
- Angka menerima minus opsional, titik desimal, serta whitespace tepi untuk perhitungan. Contoh yang diterima: -2, 0, 1.5, .5, 1.; plus, notasi ilmiah, pemisah ribuan, nonfinite, dan nilai di luar batas aman ditolak sebagai angka.
- Ringkasan seluruh sumber: baris, kolom, sel kosong, duplikat tambahan; per kolom: kosong, unik nonkosong, minimum, maksimum, dan rata-rata numerik.
- Tabel sumber dengan pagination 50 baris dan tab ringkasan kolom. Angka ringkasan maksimal enam angka desimal; sel asli tetap utuh.
- Store Zustand terisolasi per workspace, penguncian impor, identitas/versi sumber, dan commit setelah kandidat selesai divalidasi.
- Konfirmasi ganti/reset sumber. Kegagalan impor mempertahankan sumber sebelumnya; callback usang diabaikan.
- Label Bahasa Indonesia, status pembacaan, navigasi keyboard, tabel dapat digeser, dan pemberitahuan sesi sementara.
- Perubahan tipe kolom melalui Input CSV dengan validasi seluruh nilai nonkosong. Perubahan ditolak secara atomik jika ada record tidak cocok; nilai mentah tidak dikonversi.
- Alur awal lima langkah: Input, Bersihkan, Filter, Visualisasi NONE, Ekspor. Langkah tengah dapat ditambah, diurutkan, atau dihapus lewat tombol; maksimal delapan langkah, satu Input, satu Ekspor, satu Visualisasi.
- Bersihkan mendukung pertahankan/hapus/isi kosong pada kolom sasaran dan deduplikasi setelahnya, dengan metrik terpisah. Sel sumber, urutan, dan record asal tetap terjaga.
- Filter mendukung maksimal tiga kondisi AND, operator menurut tipe, serta kosong/tidak kosong. Nol kondisi meneruskan data; hasil nol baris valid.
- Eksekutor menjalankan snapshot sumber/konfigurasi secara berurutan setelah seluruh pengaturan lolos validasi. UI dan store mengunci perubahan selama proses, serta menolak hasil dari run/versi yang tidak cocok.
- Hasil setiap langkah memuat tabel, ringkasan seluruh hasil, baris masuk/keluar/selisih, durasi, dan metrik operasi. Kegagalan runtime menghentikan hilir dan mempertahankan hasil hulu yang telah sukses.
- Draf formulir bertahan saat berpindah langkah. Pengguna menerapkan atau membatalkan draf sebelum menjalankan, mengunduh, atau mengubah struktur alur. Menerapkan pengaturan membatalkan hasil langkah tersebut dan semua hilir; hulu tetap bisa diperiksa. Perubahan tipe sumber membatalkan seluruh hasil.
- Unduhan CSV UTF-8 memakai seluruh hasil akhir run sukses dengan versi aktif, termasuk header-only untuk nol baris. Pengubahan nilai hanya berasal dari operasi isi konstanta yang dipilih pengguna. Kutip, multiline, kode, spasi, dan record satu sel kosong dipertahankan saat impor ulang.
- Petunjuk contoh tersedia di workspace; contoh dikonfigurasi pengguna dan diuji terhadap fixture lima baris.

Nomor record sumber dimulai dari 1 untuk header; baris data pertama bernomor 2. Baris fisik kosong yang diabaikan tidak menambah nomor record. Record multiline dihitung satu kali.

## Belum tersedia

Canvas drag/pan/zoom dan grafik batang/scatter belum tersedia. Visualisasi hanya memiliki pilihan NONE dan meneruskan data; konfigurasi grafik tidak ditawarkan. Daftar langkah menjadi editor berurutan sementara. PRD dan UML menggambarkan target MVP lengkap, bukan klaim seluruh fitur telah selesai.

Backend pengolah data, akun, database, persistensi sesi, dan ML tetap di luar P0. Impor lokal tidak membuat permintaan jaringan; data contoh diambil dari aset aplikasi sendiri.

## Pemeriksaan setelah tahap kedua

| Pemeriksaan | Hasil |
| --- | --- |
| npm test | 80 tes lolos pada 10 berkas |
| npm run typecheck | Lolos |
| npm run lint | Lolos |
| npm run build | Lolos, halaman utama berhasil diprarender |
| npm run test:e2e | 15 perjalanan browser lolos di Chromium |
| Pemeriksaan visual | Impor, pengaturan bersihkan, hasil, tabel, dan ringkasan pada desktop 1440 px; layar kecil 390 px tanpa overflow halaman |

Lingkungan lokal: Linux x64, Node 26.15.1, npm 12.2.3. Tes batas parser mencakup tepat 10.000 × 50 sel dan penolakan ketika batas dilampaui. Ini bukan pengukuran performa browser formal; target ≤3 detik dan uji calon pengguna belum dinyatakan tercapai. Firefox/WebKit belum diuji.

Tes browser mencakup sumber contoh, metrik seluruh dataset, 51 baris/pagination, kode berawalan nol, angka nol, unggah tanpa pengiriman jaringan, pembatalan dan kegagalan ganti sumber, reset/refresh, gagal memuat aset contoh dan retry, drag-and-drop CSV multiline, serta keyboard/viewport kecil. Tahap kedua menambah pembandingan CSV unduhan dengan fixture, tiga kondisi AND, isi-konstanta sebelum deduplikasi, retensi draf, hasil usang/hulu, hasil nol baris, perubahan tipe yang bertentangan dengan filter, pengurutan/batas delapan langkah, dan ekspor 125 baris saat tabel hanya menampilkan 50.

Tes core/state juga mencakup sumber immutable, perbandingan literal duplikat, semua operator numerik, spasi/kapitalisasi teks, penolakan konfigurasi sebelum eksekusi, runtime failure, penguncian store, callback usang, versi hasil, dan impor/ekspor ulang string berkutip atau kosong.

## Tahap berikutnya

Tambahkan canvas sebagai representasi daftar langkah kanonis yang sudah ada, lalu seri/grafik batang dan scatter. Pastikan perubahan posisi visual tidak mengubah revisi atau hasil. Setelah fitur P0 lengkap, ukur performa browser pada dataset maksimum, lakukan percobaan tugas, dan siapkan deployment.
