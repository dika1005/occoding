# AlurData

## Product Requirements Document

**Tagline:** Siapkan dan pahami dataset melalui alur visual.

| Informasi | Nilai |
| --- | --- |
| Versi | 0.1 — draf kerja untuk implementasi MVP |
| Tanggal | 29 Desember 2026 |
| Bentuk produk | Aplikasi web desktop dengan pemrosesan data di browser |
| Sasaran rilis | Mini Challenge Tahun Baru 2027 — OC Koding |
| Batas pengumpulan lomba | 4 Januari 2027, pukul 23.59 WIB |
| Sasaran pengguna utama | Mahasiswa dan pemula analisis data yang mengolah CSV |
| Lingkup dokumen | Tujuan, fitur, batasan, perilaku data, pengalaman pengguna, dan penerimaan MVP |

Dokumen ini menetapkan baseline produk yang diusulkan dari diskusi. Batas ukuran data, target performa, dan pembagian pekerjaan adalah keputusan perencanaan AlurData, bukan ketentuan panitia. Produk belum diimplementasikan dan targetnya belum diukur.

## 1. Ringkasan produk

AlurData membantu pengguna memahami isi CSV, membersihkan masalah sederhana, memilih data yang relevan, melihat pola melalui grafik, dan mengunduh hasilnya. Semua langkah ditampilkan sebagai blok dalam satu alur. Setiap blok memperlihatkan data yang masuk, hasil yang keluar, dan perubahan jumlah baris.

Contoh pekerjaan pengguna: “Saya menerima dataset penjualan. Saya ingin menghapus baris bermasalah, memilih transaksi dengan jumlah tertentu, melihat sebarannya, lalu mendapatkan CSV yang siap dianalisis lebih lanjut.”

**Alur utama:** Input CSV → Bersihkan → Filter → Visualisasi → Ekspor CSV.

Arah pengembangan produk adalah persiapan dan eksplorasi dataset sebelum analisis atau machine learning. MVP berakhir pada dataset yang telah diolah dan grafik eksplorasi; pelatihan model menjadi pengembangan berikutnya.

## 2. Masalah dan pengguna

### 2.1 Masalah yang ingin diselesaikan

- Pengguna perlu memeriksa nilai kosong dan baris duplikat sebelum melanjutkan analisis.
- Urutan perubahan data sulit dipahami ketika langkah pengerjaan tidak terlihat bersama hasilnya.
- Pengguna membutuhkan pratinjau untuk memastikan suatu filter atau pembersihan menghasilkan data yang diharapkan.
- Pengguna ingin melakukan eksplorasi awal dan membawa hasil pengolahannya ke alat lain.

Poin di atas adalah hipotesis masalah produk. Validasi awal dilakukan melalui percobaan tugas dengan calon pengguna, bukan dianggap sebagai temuan riset yang sudah terbukti.

### 2.2 Pengguna sasaran

| Pengguna | Kebutuhan | Keberhasilan yang terlihat |
| --- | --- | --- |
| Mahasiswa yang baru belajar data | Memahami perubahan pada dataset kecil | Dapat menjelaskan mengapa jumlah baris berubah |
| Pemula analisis data atau ML | Menyiapkan CSV sebelum eksperimen | Mendapatkan CSV bersih sesuai aturan yang dipilih |
| Juri atau pengunjung demo | Mencoba manfaat produk dengan cepat | Menyelesaikan contoh bawaan dan mengunduh hasil |

### 2.3 Cerita pengguna utama

- Sebagai pemula, saya ingin memeriksa ringkasan dataset agar tahu masalah yang perlu ditangani.
- Sebagai pengguna, saya ingin mengatur pembersihan dan filter melalui formulir agar tidak perlu menulis kode untuk langkah awal.
- Sebagai pembelajar, saya ingin membandingkan hasil setiap langkah agar mengerti pengaruh pengaturan saya.
- Sebagai pengguna, saya ingin hasil ekspor sesuai hasil pratinjau agar dapat melanjutkan pekerjaan di alat lain.

## 3. Tujuan dan ukuran keberhasilan

| ID | Tujuan | Target penerimaan |
| --- | --- | --- |
| G01 | Menyelesaikan satu pekerjaan pengolahan dari awal sampai akhir | CSV contoh berhasil melalui lima jenis blok dan diekspor dengan hasil yang sudah ditetapkan |
| G02 | Membuat perubahan data dapat dipahami | Setiap langkah sukses menampilkan jumlah baris masuk, keluar, dan selisihnya |
| G03 | Mempercepat percobaan pertama | Target pengguna menyelesaikan contoh bawaan dalam 3 menit setelah membuka aplikasi |
| G04 | Menjaga hasil dapat dipercaya | Hasil tidak mengikuti pembatasan tabel atau grafik; ekspor memakai seluruh hasil yang valid |
| G05 | Menjaga respons aplikasi | Target impor dan eksekusi masing-masing ≤ 3 detik pada dataset uji maksimum, dengan perangkat pengujian dicatat |

G03 diuji secara lokal dengan minimal tiga percobaan oleh calon pengguna jika tersedia. G05 adalah target pengukuran, bukan klaim performa. Jika pengujian pengguna belum dilakukan, statusnya ditulis “belum divalidasi”. MVP tidak memerlukan layanan analitik eksternal.

## 4. Ruang lingkup dan prioritas

### 4.1 P0 — wajib untuk rilis lomba

| ID | Fitur | Hasil yang harus tersedia |
| --- | --- | --- |
| F01 | Impor CSV | Dataset valid dapat dimuat; kesalahan format dijelaskan |
| F02 | Ringkasan dan tipe kolom | Jumlah baris/kolom, nilai kosong, duplikat, dan tipe kolom terlihat |
| F03 | Editor alur visual | Lima jenis blok tersambung dalam satu jalur dan dapat dikonfigurasi |
| F04 | Pembersihan | Penanganan nilai kosong dan penghapusan duplikat |
| F05 | Filter | Maksimal tiga kondisi dengan hubungan AND |
| F06 | Visualisasi | Grafik frekuensi kategori dan scatter dua kolom numerik |
| F07 | Eksekusi dan pratinjau | Jalankan alur, lihat hasil tiap langkah, serta tangani status usang dan error |
| F08 | Ekspor CSV | Unduh seluruh hasil alur yang terakhir sukses dan masih sesuai pengaturan |
| F09 | Contoh bawaan | Dataset sintetis, petunjuk singkat, dan hasil yang mudah diperiksa |

### 4.2 P1 — dikerjakan setelah seluruh P0 lulus

- Simpan dan muat konfigurasi alur sebagai JSON, dengan sumber CSV dipilih kembali secara terpisah.
- Pembatalan dan pengulangan perubahan konfigurasi alur.
- Pintasan keyboard tambahan dan penyempurnaan navigasi canvas.
- Statistik numerik tambahan, seperti median dan kuartil.

### 4.3 Pengembangan setelah lomba

- Gabungan beberapa CSV berdasarkan kolom kunci.
- Percabangan alur dan penggabungan hasil beberapa cabang.
- Imputasi mean/median, normalisasi, encoding kategori, dan pembagian data latih/uji.
- Pelatihan serta evaluasi model ML.
- Sumber Excel, JSON, SQL, dan integrasi API.
- Akun, kolaborasi, penyimpanan cloud, dan pembagian proyek melalui tautan.

Fitur pada bagian ini tidak termasuk kriteria selesai MVP.

## 5. Alur penggunaan dan susunan layar

### 5.1 Perjalanan utama

1. Pengguna membuka halaman awal, lalu memilih “Coba data contoh” atau “Pilih CSV”.
2. Aplikasi memvalidasi dan membaca dataset, kemudian menampilkan ringkasan sumber.
3. Canvas menampilkan alur awal: Input → Bersihkan → Filter → Visualisasi → Ekspor.
4. Pengguna mengatur blok yang diperlukan. Blok Bersihkan dan Filter awalnya meneruskan data tanpa perubahan. Visualisasi belum dipilih dan belum menggambar grafik.
5. Pengguna menekan “Jalankan alur”. Aplikasi mengeksekusi langkah dari kiri ke kanan.
6. Pengguna memilih blok untuk memeriksa ringkasan, tabel hasil, atau grafiknya.
7. Pengguna mengubah pengaturan jika diperlukan dan menjalankan ulang alur.
8. Pengguna mengunduh seluruh hasil melalui blok Ekspor.

### 5.2 Susunan ruang kerja

| Area | Isi dan fungsi |
| --- | --- |
| Header | Nama dataset, ringkasan singkat, Jalankan alur, dan Mulai ulang |
| Canvas | Blok dan garis penghubung berarah; dapat digeser dan diperbesar |
| Panel konfigurasi | Pengaturan blok yang dipilih, validasi, dan petunjuk singkat |
| Panel hasil | Tab Tabel, Ringkasan, dan Grafik jika sesuai; pagination tabel |
| Bilah status | Status eksekusi, pesan perlu dijalankan ulang, dan hasil terakhir |

### 5.3 Perilaku editor alur

- Hanya ada satu Input, selalu di awal; satu Ekspor, selalu di akhir.
- Bersihkan dan Filter dapat ditambah, dihapus, atau dipindah urutannya melalui tombol pada panel langkah.
- Maksimal satu blok Visualisasi dapat ditempatkan di antara Input dan Ekspor. Blok ini meneruskan data tanpa mengubah baris.
- Maksimal delapan blok dalam satu alur, termasuk Input dan Ekspor.
- Garis penghubung dibuat otomatis mengikuti urutan langkah. Perubahan posisi visual di canvas tidak mengubah urutan eksekusi.
- Semua tindakan utama juga tersedia melalui tombol; pengguna tidak wajib menggambar sambungan atau melakukan drag.
- Mengganti sumber CSV atau memilih Mulai ulang membutuhkan konfirmasi karena mengganti data serta konfigurasi aktif.

## 6. Spesifikasi fitur

### F01 — Impor CSV

**Perilaku:** pilih satu berkas melalui pemilih file atau drag-and-drop. Aplikasi memeriksa ukuran, encoding, struktur, header, jumlah kolom, dan jumlah baris sebelum menerima dataset.

**Ketentuan:** CSV UTF-8, dengan atau tanpa BOM; delimiter koma; baris pertama adalah header. Kutip ganda, koma dalam kutipan, kutip yang di-escape, dan baris baru dalam sel harus diproses sebagai struktur CSV yang valid.

**Kriteria penerimaan:** berkas valid menghasilkan tabel; berkas di luar batas ditolak dengan alasan dan tindakan yang jelas. Percobaan impor yang gagal mempertahankan dataset aktif sebelumnya. Sumber baru baru menggantikan sumber lama setelah validasi sukses.

### F02 — Ringkasan dan tipe kolom

**Perilaku:** tampilkan nama berkas, ukuran, jumlah baris, jumlah kolom, jumlah baris duplikat tambahan, serta jumlah sel kosong. Untuk tiap kolom tampilkan tipe, jumlah kosong, dan jumlah nilai unik nonkosong. Untuk kolom Angka, tambahkan minimum, maksimum, dan rata-rata nilai nonkosong.

Tipe MVP adalah Teks dan Angka. Pengguna dapat mengganti tipe kolom melalui Input. Perubahan ke Angka hanya diterima jika seluruh nilai nonkosong dapat diparsing menurut aturan numerik pada bagian 7; sel bermasalah ditunjukkan jika perubahan ditolak. Kolom yang seluruh nilainya kosong mendapat tipe awal Teks.

**Kriteria penerimaan:** tipe yang salah tidak menimbulkan konversi diam-diam; angka berawalan nol seperti kode “0012” tetap dikenali sebagai Teks secara otomatis. Perhitungan ringkasan memakai seluruh dataset pada tahap yang dipilih.

### F03 — Editor alur visual

**Perilaku:** pengguna menambah langkah, mengubah urutan langkah tengah, memilih blok, dan mengedit pengaturannya. Blok menampilkan nama operasi, status, serta jumlah baris hasil jika tersedia.

**Kriteria penerimaan:** Input dan Ekspor tidak dapat dihapus atau dipindahkan; batas blok diterapkan; urutan visual yang ditunjukkan garis selalu sama dengan urutan eksekusi. Blok dan panel konfigurasi tetap tersinkron setelah penambahan, penghapusan, atau perpindahan langkah.

### F04 — Pembersihan

Satu blok Bersihkan memiliki pilihan berikut:

| Pengaturan | Perilaku |
| --- | --- |
| Nilai kosong: pertahankan | Sel dan baris tetap ada |
| Nilai kosong: hapus baris | Hapus baris jika ada sel kosong pada kolom sasaran yang dipilih |
| Nilai kosong: isi konstanta | Isi sel kosong pada kolom sasaran dengan satu nilai yang ditentukan pengguna |
| Hapus duplikat | Sesudah penanganan nilai kosong, bandingkan seluruh kolom dan pertahankan kemunculan pertama |

Kolom sasaran harus dipilih untuk operasi hapus atau isi nilai kosong. Konstanta harus nonkosong; jika ada kolom Angka di antara sasaran, konstanta juga harus valid sebagai angka. Baris duplikat ditentukan oleh kesamaan literal seluruh nilai sel sesudah langkah penanganan nilai kosong, termasuk spasi dan kapitalisasi. Urutan baris yang tersisa dipertahankan.

**Kriteria penerimaan:** ringkasan mencatat baris dihapus karena kosong, baris duplikat tambahan dihapus, dan sel diisi. Menjalankan ulang pengaturan yang sama pada sumber yang sama menghasilkan data yang sama.

### F05 — Filter

| Jenis kolom | Operator |
| --- | --- |
| Teks | Sama dengan; mengandung |
| Angka | =, ≠, >, ≥, <, ≤ |
| Semua tipe | Kosong; tidak kosong |

Maksimal tiga kondisi dipadukan dengan AND. Perbandingan Teks tidak membedakan huruf besar-kecil; spasi pada nilai tetap bermakna. Nilai kosong tidak lolos perbandingan biasa dan hanya diperiksa melalui operator kosong/tidak kosong. Operasi Angka membandingkan nilai numerik, bukan urutan karakter. Nol kondisi berarti meneruskan seluruh baris.

**Kriteria penerimaan:** filter mempertahankan urutan baris. Operand angka yang tidak valid ditolak sebelum eksekusi. Hasil nol baris adalah hasil valid dan ditampilkan sebagai keadaan kosong.

### F06 — Visualisasi

Visualisasi adalah langkah baca; data keluar sama dengan data masuk. Pengguna memilih salah satu grafik berikut.

| Grafik | Pengaturan dan aturan |
| --- | --- |
| Batang frekuensi | Pilih satu kolom kategori; hitung jumlah baris per nilai nonkosong. Tampilkan maksimal 20 kategori berdasarkan frekuensi terbesar, lalu urutan alfabetis untuk nilai seri |
| Scatter | Pilih dua kolom Angka berbeda sebagai X dan Y; satu baris valid menjadi satu titik; nilai kosong pada salah satu sumbu dilewati |

Untuk kategori lebih dari 20, tampilkan keterangan jumlah kategori lain yang tidak digambar. Scatter menampilkan maksimal 1.000 baris valid pertama sesuai urutan hasil dan menyebutkan “1.000 dari N baris valid”. Tooltip scatter menyertakan indeks baris sumber agar titik dengan nilai sama tetap dapat ditelusuri.

Jika tipe grafik belum dipilih, blok berstatus “visualisasi belum dipilih”, meneruskan data, dan tidak menggagalkan alur. Setelah tipe grafik dipilih, seluruh kolom wajib harus valid; konfigurasi yang tidak lengkap menghentikan eksekusi pada blok tersebut. Jika datanya kosong, tampilkan keadaan kosong tanpa error.

**Kriteria penerimaan:** judul sumbu dan kolom sumber terlihat. Kategori/titik yang dibatasi dan sel yang dilewati dinyatakan dengan jelas. Pembatasan grafik tidak mengurangi isi tabel atau hasil ekspor.

### F07 — Eksekusi, pratinjau, dan status hasil

- Eksekusi dimulai melalui tombol Jalankan alur. Perubahan formulir tidak langsung memproses dataset.
- Konfigurasi wajib divalidasi sebelum proses dimulai. Selama berjalan, tombol eksekusi dan perubahan konfigurasi dinonaktifkan serta langkah aktif ditampilkan.
- Setiap langkah memproses seluruh keluaran langkah sebelumnya. Sumber awal tidak ditimpa.
- Pratinjau tabel menampilkan 50 baris per halaman. Pengguna dapat membuka halaman berikutnya untuk memeriksa seluruh hasil.
- Setiap hasil memuat jumlah masuk, jumlah keluar, selisih baris, dan waktu proses. Ringkasan menampilkan informasi yang sesuai operasi.
- Perubahan pada sebuah langkah menghapus hasil langkah tersebut dan semua langkah sesudahnya, lalu menandainya “perlu dijalankan ulang”. Hasil langkah sebelumnya tetap dapat diperiksa.
- Mengubah tipe kolom pada Input membatalkan seluruh hasil turunan. Menggeser posisi visual blok tidak membatalkan hasil.
- Jika sebuah langkah gagal, langkah setelahnya tidak dijalankan. Pesan menunjukkan langkah, masalah, dan cara memperbaikinya. Hasil langkah sebelumnya tetap tersedia.

**Kriteria penerimaan:** aplikasi tidak menampilkan hasil lama sebagai hasil dari konfigurasi baru. Hasil nol baris tetap dapat dipratinjau dan diekspor. Grafik dan ekspor tidak menggunakan versi hasil yang sudah usang.

### F08 — Ekspor CSV

Ekspor aktif setelah alur berhasil mencapai blok Ekspor dan belum berubah sejak eksekusi itu. Hasil berupa CSV UTF-8 dengan header, delimiter koma, dan pelolosan kutipan sesuai struktur CSV. Urutan kolom serta baris mengikuti hasil alur. Nilai sumber dipertahankan sebagai teks kecuali sel yang secara eksplisit diisi melalui pembersihan.

Nama awal berkas adalah nama sumber diikuti “-hasil.csv”. Jika hasil nol baris, unduhan tetap berisi header. Angka atau kategori yang dibatasi pada grafik tidak membatasi ekspor.

**Kriteria penerimaan:** jumlah baris yang diekspor sama dengan hasil blok terakhir. CSV hasil dapat dibaca ulang oleh aplikasi dengan nilai sel yang sama setelah transformasi yang dipilih.

### F09 — Contoh bawaan dan petunjuk awal

Sediakan dataset sintetis pada Lampiran A. Tombol Coba data contoh membuka alur lima blok beserta petunjuk singkat. Sumber terisi; Bersihkan dan Filter mulai dalam keadaan meneruskan data; grafik belum dipilih.

Petunjuk mengarahkan pengguna menghapus nilai kosong pada jumlah/harga_satuan, menghapus duplikat, memfilter jumlah ≥ 2, dan membuat grafik kategori. Hasil yang diharapkan adalah 5 baris. Pengguna tetap melakukan langkah konfigurasi agar fungsi produk dapat dicoba.

**Kriteria penerimaan:** contoh dapat dijalankan dari halaman awal, dipulihkan melalui Mulai ulang, dan dipakai tanpa memasukkan data pribadi.

## 7. Aturan data dan batas MVP

| Area | Keputusan baseline |
| --- | --- |
| Jumlah sumber | Satu CSV aktif dalam satu sesi |
| Ukuran berkas | Maksimal 5 MiB atau 5.242.880 byte |
| Jumlah data | Maksimal 10.000 baris data, di luar header; maksimal 50 kolom |
| Encoding dan delimiter | UTF-8; BOM opsional; hanya delimiter koma |
| Header | Wajib ada; spasi tepi nama kolom dihapus; nama kosong atau nama duplikat sesudah penghapusan spasi ditolak; perbandingan nama peka kapital |
| Struktur baris | Setiap record harus memiliki jumlah sel yang sama dengan header; record bermasalah ditolak dengan nomor record |
| Baris kosong | Baris fisik kosong di luar field berkutip diabaikan; record berisi delimiter tetap dibaca sebagai data |
| Nilai kosong | String kosong atau hanya whitespace; angka 0 serta teks NA/null tetap dianggap nilai yang ada |
| Penyimpanan nilai | Nilai sel asli disimpan sebagai string; tipe kolom menjadi metadata untuk validasi dan perhitungan |
| Pengenalan Angka | Seluruh nilai nonkosong harus berupa bilangan desimal biasa dengan titik dan minus opsional; notasi ilmiah, koma desimal, pemisah ribuan, atau nol awal pada bilangan bulat membuat inferensi menjadi Teks |
| Konversi numerik | Whitespace tepi diabaikan hanya saat menghitung/membandingkan; nilai harus finite dan besaran bilangan bulatnya tidak melampaui 9.007.199.254.740.991; nilai mentah tetap dipertahankan |
| Angka desimal | Perhitungan mengikuti aritmetika numerik browser; tampilan ringkasan maksimal 6 angka desimal; data bukan untuk perhitungan presisi akuntansi |
| Tipe lain | Tanggal dan boolean diperlakukan sebagai Teks |
| Bentuk alur | Satu jalur, maksimal 8 blok; satu Input dan Ekspor; maksimal satu Visualisasi |
| Sesi | Dataset dan hasil berada di memori sesi. Penyegaran halaman dapat menghapus pekerjaan; pemberitahuan ini terlihat di ruang kerja |
| Perangkat | Ruang kerja dioptimalkan untuk desktop dengan viewport minimal 1.024 × 720 piksel |

Input hanya berisi header, tanpa baris data, diterima sebagai dataset kosong. Berkas benar-benar kosong ditolak. Sel dengan koma, kutip, atau baris baru harus tetap utuh setelah impor dan ekspor. Kolom yang hilang atau tipe yang tidak cocok pada konfigurasi harus ditangani sebelum eksekusi dilanjutkan.

## 8. Keadaan antarmuka dan aksesibilitas

| Keadaan | Perilaku antarmuka |
| --- | --- |
| Awal | Pilih CSV, Coba data contoh, dan penjelasan singkat hasil yang bisa diperoleh |
| Membaca berkas | Indikator aktivitas; kontrol sumber dinonaktifkan sementara |
| Siap dikonfigurasi | Ringkasan sumber dan alur awal tampil |
| Perlu dijalankan ulang | Penanda pada langkah terdampak; hasil usang disembunyikan; ekspor dinonaktifkan |
| Memproses | Langkah aktif dan kemajuan langkah terlihat |
| Sukses | Tabel, ringkasan, grafik yang valid, dan unduhan tersedia |
| Hasil kosong | Penjelasan “Tidak ada baris yang cocok”; pengguna dapat mengedit langkah sebelumnya |
| Error | Pesan dekat pengaturan terkait, beserta tindakan perbaikan; alur tetap dapat diedit |

Bahasa antarmuka MVP adalah Bahasa Indonesia. Input memiliki label; tombol fokus dapat dilihat; status memakai teks/ikon selain warna. Semua konfigurasi, perubahan urutan langkah, eksekusi, dan ekspor dapat dijangkau dengan keyboard. Pada layar kecil, halaman menjelaskan kebutuhan tampilan desktop dan tetap menampilkan informasi produk.

Contoh pesan: “Kolom harga_satuan berisi nilai yang tidak dapat dibaca sebagai angka pada record 12. Periksa sumber atau gunakan tipe Teks.”

## 9. Persyaratan nonfungsional

- **Pemrosesan lokal:** isi CSV, hasil pengolahan, dan nilai sel diproses di browser; aplikasi tidak mengirimkannya ke server atau layanan analitik. Aset aplikasi boleh dimuat melalui hosting.
- **Konsistensi:** sumber dan konfigurasi yang sama menghasilkan urutan serta nilai hasil yang sama. Pratinjau parsial tidak menjadi sumber penghitungan.
- **Respons:** target pada G05 diuji menggunakan fixture 10.000 baris × 50 kolom yang ukurannya masih di bawah batas. Catat browser dan spesifikasi perangkat. Tampilkan indikator saat operasi berlangsung.
- **Browser:** verifikasi P0 pada satu browser desktop berbasis Chromium; nama dan versi aktual dicatat pada laporan rilis. Pengujian Firefox menjadi pemeriksaan tambahan jika waktu tersedia.
- **Rendering:** nilai CSV ditampilkan sebagai teks. Nilai dari dataset tidak dieksekusi sebagai HTML, JavaScript, atau formula oleh aplikasi.
- **Operasional:** situs dan contoh bawaan dapat dicoba melalui tautan publik tanpa membuat akun. Konfigurasi deployment dipisahkan dari data pengguna.
- **Keterawatan:** parser CSV, transformasi, validasi, dan presentasi dipisahkan agar hasil pengolahan dapat diuji secara mandiri.

## 10. Rancangan konseptual implementasi

Bagian ini menjelaskan kontrak antarbagian, bukan mewajibkan framework tertentu.

**Aliran sistem:** antarmuka → pembaca/validator CSV → sumber tabel → daftar langkah → mesin eksekusi → hasil per langkah → tabel/grafik/ekspor.

| Entitas | Isi minimum |
| --- | --- |
| DatasetSource | ID sumber, nama berkas, ukuran, daftar kolom, tipe kolom, baris asli, dan versi sumber |
| FlowStep | ID langkah, jenis, urutan, konfigurasi, posisi canvas, dan status |
| StepResult | ID langkah, versi sumber dan alur, kolom, baris hasil, jumlah masuk/keluar, ringkasan perubahan, serta durasi |
| ExecutionState | Belum jalan, perlu diperbarui, berjalan, sukses, atau gagal; langkah aktif dan pesan kesalahan |

Mesin eksekusi membaca sumber asli dan menjalankan seluruh langkah sesuai urutan saat tombol ditekan. Operasi menghasilkan tabel baru secara logis, menjaga sumber tidak berubah. Blok Visualisasi hanya menghasilkan konfigurasi grafik dan ringkasan baca; tabel diteruskan utuh ke langkah berikutnya.

Setiap perubahan konfigurasi menaikkan versi alur. Ekspor hanya menggunakan hasil sukses yang cocok dengan versi sumber dan versi alur aktif. Optimasi cache dan pemindahan pekerjaan ke worker dapat dipilih berdasarkan pengukuran; keduanya bukan tambahan fitur produk.

## 11. Skenario penerimaan dan definisi selesai

| ID | Skenario | Hasil wajib |
| --- | --- | --- |
| A01 | Jalankan contoh pada Lampiran A | Hasil akhir 5 baris sesuai daftar transaksi yang ditetapkan |
| A02 | Impor CSV berisi koma, kutip, dan newline dalam sel berkutip | Nilai sel tetap utuh; ekspor dan impor ulang mempertahankannya |
| A03 | Impor file di atas batas, encoding tidak valid, atau jumlah sel tidak cocok | Ditolak dengan alasan; sumber aktif sebelumnya tidak berubah |
| A04 | Pakai kolom kode 0012 dan kolom angka 0 | Kode tetap Teks; 0 tidak dihitung kosong |
| A05 | Ubah tipe ke Angka ketika ada nilai tidak valid | Konversi ditolak dan record bermasalah ditunjukkan |
| A06 | Isi nilai kosong dengan konstanta lalu hapus duplikat | Urutan operasi dan jumlah perubahan sesuai F04 |
| A07 | Pakai tiga filter AND termasuk perbandingan 10 > 2 | Perbandingan numerik benar, urutan baris tetap, kondisi diterapkan pada seluruh data |
| A08 | Filter menghasilkan nol baris | Keadaan kosong tampil; ekspor berisi header |
| A09 | Ubah konfigurasi setelah hasil sukses | Hasil terdampak dibatalkan; ekspor tetap nonaktif sampai alur sukses dijalankan ulang |
| A10 | Tampilkan >20 kategori atau >1.000 titik valid | Grafik dibatasi dengan keterangan; ekspor tetap berisi seluruh hasil |
| A11 | Ubah urutan, tambah, dan hapus langkah | Garis serta eksekusi mengikuti urutan baru; Input/Ekspor dan batas 8 blok dijaga |
| A12 | Jalankan data maksimum pada perangkat uji | Durasi diukur; target G05 dinilai dan hasil aktual dicatat |
| A13 | Tinjau permintaan jaringan saat memakai data uji | Tidak ada isi CSV atau hasil yang dikirim ke layanan luar |
| A14 | Jalankan alur utama dengan keyboard | Sumber dapat dipilih, konfigurasi diubah, urutan diatur, alur dijalankan, dan hasil diunduh |

### Definisi selesai rilis MVP

- Seluruh F01–F09 tersedia dan skenario A01–A11 serta A13–A14 lulus.
- A12 telah diukur. Jika target belum tercapai, optimalkan atau tetapkan batas yang lebih rendah secara eksplisit, lalu jalankan ulang pengujian batas sebelum rilis.
- Tidak ada kegagalan yang menghalangi contoh bawaan, perubahan pengaturan, atau ekspor.
- Tautan publik bisa dibuka dalam sesi browser baru; cara mencoba dan batas format tersedia.
- README menjelaskan masalah, sasaran pengguna, cara menjalankan, contoh penggunaan, dan keterbatasan yang benar-benar berlaku.
- Daftar bantuan dan versi rilis disiapkan sesuai aturan lomba.

## 12. Rencana pengerjaan sampai pengumpulan

Rencana ini mengasumsikan pengerjaan dimulai 29 Desember 2026 dan satu orang mengerjakan produk. Pembagian waktunya disesuaikan dengan kemampuan implementasi; tanggal batas lomba mengikuti buku aturan.

| Tanggal | Fokus | Hasil yang diperiksa |
| --- | --- | --- |
| 29 Desember 2026 | Kerangka layar, model data, dan fixture | Struktur pekerjaan jelas; sumber contoh dapat dibaca |
| 30 Desember 2026 | Impor, validasi, tipe, dan ringkasan | A02–A05 tersedia untuk diuji |
| 31 Desember 2026 | Mesin transformasi Bersihkan dan Filter | A01, A06–A08 benar pada tingkat data |
| 1 Januari 2027 | Canvas, konfigurasi, urutan, dan status hasil | Langkah serta eksekusi terhubung; A09/A11 lulus |
| 2 Januari 2027 | Grafik, tabel hasil, dan ekspor | Alur lengkap dapat dicoba dari awal sampai akhir |
| 3 Januari 2027 | Pengujian, kegunaan, dan perbaikan | Batas dan kasus tepi diperiksa; pendaftaran paling lambat 23.59 WIB |
| 4 Januari 2027 | Pemeriksaan rilis, dokumentasi, dan pengumpulan | Target internal selesai 18.00 WIB; pengumpulan resmi sebelum 23.59 WIB |

Prioritas saat waktu menyempit: selesaikan alur utama beserta validasi dan ekspor; tangguhkan seluruh P1; sederhanakan dekorasi serta interaksi canvas. Perubahan terhadap P0 atau batas data harus dicatat agar dokumen dan perilaku produk tetap sesuai.

## 13. Risiko dan keputusan pembatasan

| Risiko | Keputusan untuk MVP |
| --- | --- |
| Ruang lingkup berkembang menjadi platform ML lengkap | Titik selesai produk adalah CSV hasil dan grafik eksplorasi |
| Banyak variasi berkas menghabiskan waktu parsing | Tetapkan CSV UTF-8 ber-delimiter koma dan berikan contoh yang valid |
| Graf bebas meningkatkan kompleksitas eksekusi | Satu jalur dengan sambungan otomatis dan urutan eksplisit |
| Hasil lama disangka mengikuti pengaturan baru | Pembatalan hasil turunan dan pemeriksaan versi sebelum ekspor |
| Pengguna kesulitan memilih operasi | Contoh bawaan, nama langkah berbahasa Indonesia, dan pratinjau per langkah |
| Dataset besar membebani browser | Batas eksplisit, pagination, pembatasan grafik, serta pengukuran sebelum rilis |
| Dataset berisi kode identitas atau format lokal | Pertahankan nilai asli; sediakan tipe Teks; jelaskan aturan angka yang didukung |

Keputusan inti yang dipakai untuk memulai implementasi: satu sumber, lima jenis blok, satu jalur, eksekusi manual, pemrosesan lokal, dan sesi berbasis memori. Pemilihan framework serta hosting dapat dilakukan kemudian selama memenuhi kontrak produk.

## 14. Kesesuaian dengan kompetisi

Bagian ini merangkum konteks dari Buku Aturan versi 1.6 tanggal 27 Desember 2026. Ketentuan lengkap tetap merujuk dokumen panitia.

| Ketentuan atau penilaian | Implikasi untuk AlurData | Rujukan buku aturan |
| --- | --- | --- |
| Karya kecil berguna dan dapat dicoba | Alur CSV harus berfungsi, termasuk contoh bawaan | Bagian 1, halaman 1 |
| Kegunaan 30, berjalan baik 25, kreativitas 20, UX 15, cerita 10 | Utamakan hasil nyata, keandalan, dan penjelasan transformasi | Bagian 9, halaman 4 |
| Karya baru, mulai 29 Desember 2026 pukul 00.00 WIB | Simpan riwayat pengerjaan sejak awal | Bagian 7, halaman 3 |
| Link karya, cerita singkat, dan daftar bantuan wajib | Siapkan deployment/repo, README, dan pengungkapan alat bantu | Bagian 6, halaman 2–3 |
| AI, library, dan template boleh dengan pengungkapan | Catat bantuan yang benar-benar digunakan dan pahami hasil implementasi | Bagian 7, halaman 3 |
| Demo menggunakan data nonpribadi | Pakai dataset sintetis pada Lampiran A | Bagian 8, halaman 3 |
| Link tetap dapat diakses hingga 9 Januari 2027 pukul 19.00 WIB | Jaga akses publik selama penilaian dan sanggah | Bagian 6, halaman 3 |
| Karya dibiarkan setelah batas pengumpulan sampai 9 Januari pukul 19.00 WIB | Simpan versi rilis; hubungi panitia sebelum memperbaiki kerusakan dalam periode tersebut | Bagian 6–7, halaman 3 |

Demo video bersifat opsional dan maksimal dua menit. Tugas pengembangan ini tetap proyek perorangan; daftar bantuan menjelaskan library, aset, tutorial, dan AI yang digunakan.

## Lampiran A. Dataset contoh dan hasil yang diharapkan

Seluruh data berikut fiktif. Dua berkas pendamping tersedia dalam folder contoh-data: penjualan-contoh.csv dan penjualan-hasil-diharapkan.csv.

### A.1 Input — 10 baris data

    transaksi_id,kategori,jumlah,harga_satuan,kota
    T001,Buku,2,25000,Bandung
    T002,Alat Tulis,5,5000,Jakarta
    T002,Alat Tulis,5,5000,Jakarta
    T003,Buku,,30000,Surabaya
    T004,Tas,1,150000,Bandung
    T005,Alat Tulis,10,3000,Jakarta
    T006,Buku,3,,Surabaya
    T007,Tas,2,120000,Bandung
    T008,Buku,1,40000,Jakarta
    T009,Alat Tulis,4,7000,Surabaya

Ringkasan awal: 10 baris, 5 kolom, 2 sel kosong, dan 1 baris duplikat tambahan. Kolom jumlah dan harga_satuan dikenali sebagai Angka.

### A.2 Konfigurasi contoh

1. Bersihkan: hapus baris dengan nilai kosong pada jumlah atau harga_satuan, kemudian hapus duplikat seluruh kolom.
2. Filter: jumlah ≥ 2.
3. Visualisasi: batang frekuensi pada kategori; alternatif pengujian scatter memakai jumlah sebagai X dan harga_satuan sebagai Y.
4. Ekspor: unduh seluruh hasil.

Hasil Bersihkan: 10 → 8 setelah menghapus baris kosong → 7 setelah menghapus duplikat. Hasil Filter: 7 → 5. Hasil grafik batang: Alat Tulis = 3, Buku = 1, Tas = 1. Visualisasi tidak mengubah jumlah baris.

### A.3 CSV hasil — 5 baris data

    transaksi_id,kategori,jumlah,harga_satuan,kota
    T001,Buku,2,25000,Bandung
    T002,Alat Tulis,5,5000,Jakarta
    T005,Alat Tulis,10,3000,Jakarta
    T007,Tas,2,120000,Bandung
    T009,Alat Tulis,4,7000,Surabaya

## Lampiran B. Sumber dan catatan versi

- Sumber aturan: Buku-Aturan.pdf milik pengguna, judul “dari 0 jadi 1 karya.”, Mini Challenge Tahun Baru 2027 OC Koding, versi 1.6, 27 Desember 2026, 6 halaman.
- Sumber kebutuhan produk: diskusi pemilihan AlurData, kebutuhan pengolahan/visualisasi data, dan arah persiapan dataset untuk ML.
- Versi 0.1, 29 Desember 2026: menetapkan baseline MVP, semantik pemrosesan, skenario penerimaan, fixture contoh, dan rencana pengerjaan.
- Asumsi yang masih perlu divalidasi saat implementasi: kecocokan batas data dengan perangkat sasaran, waktu menyelesaikan contoh, serta kebutuhan pengguna terhadap dua jenis grafik awal.
