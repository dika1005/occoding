# Skenario Use Case AlurData

Versi 0.1 · 29 Desember 2026 · rancangan MVP.

Dokumen ini merinci sebelas tujuan pengguna pada [use case diagram](diagrams/use-case.svg). Setiap skenario memuat alur utama dan kondisi alternatif untuk menjadi acuan implementasi serta pengujian. Semua skenario menggunakan satu peran Pengguna; juri memakai peran yang sama ketika mencoba aplikasi.

## UC01 — Mengimpor CSV

| Elemen | Keterangan |
| --- | --- |
| Aktor | Pengguna |
| Tujuan | Memuat satu dataset lokal ke workspace |
| Pemicu | Memilih file atau menjatuhkan CSV ke area impor |
| Prasyarat | Aplikasi terbuka dan tidak sedang membaca sumber atau menjalankan alur |
| Kondisi akhir sukses | Sumber baru, tipe, ringkasan, dan alur awal aktif; hasil lama dibersihkan |
| Kondisi akhir gagal | Dataset dan hasil aktif sebelumnya tetap ada |
| Kebutuhan | F01, F02; A02–A04, A13 |
| Diagram terkait | ACT01, SEQ01 |

Alur utama:

1. Pengguna memilih satu CSV.
2. Jika ada sumber aktif, sistem meminta konfirmasi penggantian dan pengguna menyetujuinya.
3. Adapter memeriksa batas 5 MiB dan decoding UTF-8.
4. Core membaca record berkutip dan memvalidasi delimiter koma, header, jumlah field, maksimal 50 kolom, serta maksimal 10.000 baris data.
5. Sistem mempertahankan nilai sel sebagai string, memberi indeks record sumber, menginferensi tipe, dan menghitung ringkasan.
6. Store menerapkan kandidat sumber valid secara atomik, memperbarui identitas/versi sumber, memulihkan alur awal lima blok, dan menghapus hasil lama.
7. Sistem menampilkan dataset yang siap diatur.

Alur alternatif:

- **UC01-A1 — batal:** pemilih file atau konfirmasi dibatalkan; workspace tidak berubah.
- **UC01-A2 — ukuran/encoding/struktur salah:** sistem menolak berkas, menjelaskan alasan dan record terkait bila tersedia; sumber lama tetap aktif.
- **UC01-A3 — header kosong atau duplikat setelah trim:** impor ditolak. Header tidak diganti namanya otomatis.
- **UC01-A4 — header tanpa baris data:** impor diterima sebagai dataset kosong. Berkas yang sama sekali kosong ditolak.
- **UC01-A5 — sumber baru tidak memiliki kolom lama:** alur awal dipulihkan sehingga konfigurasi lama tidak diterapkan secara diam-diam pada skema baru.

## UC02 — Mencoba data contoh

| Elemen | Keterangan |
| --- | --- |
| Aktor | Pengguna |
| Tujuan | Mencoba pekerjaan lengkap tanpa menyiapkan CSV sendiri |
| Pemicu | Menekan Coba data contoh |
| Prasyarat | Aplikasi terbuka dan tidak sibuk |
| Kondisi akhir sukses | Dataset sintetis 10 baris aktif bersama alur awal dan petunjuk |
| Kondisi akhir gagal | Workspace sebelumnya tetap utuh |
| Kebutuhan | F09, F01, F02; A01, A13 |
| Diagram terkait | ACT01, SEQ01 |

Alur utama:

1. Pengguna menekan Coba data contoh.
2. Jika perlu mengganti sumber aktif, pengguna menyetujui konfirmasi.
3. Sistem membaca aset penjualan-contoh.csv dan memakai validasi sumber yang sama dengan UC01.
4. Sistem menampilkan alur Input → Bersihkan → Filter → Visualisasi → Ekspor.
5. Bersihkan/Filter belum mengubah data; visualisasi belum dipilih.
6. Petunjuk mengarahkan pengguna menghapus kosong pada jumlah/harga_satuan, menghapus duplikat, memfilter jumlah ≥ 2, dan memilih grafik kategori.

Alur alternatif:

- **UC02-A1 — batal mengganti:** sumber dan konfigurasi aktif tetap ada.
- **UC02-A2 — aset tidak terbaca:** tampilkan error dan opsi mencoba ulang; workspace aktif dipertahankan.
- **UC02-A3 — ingin memulihkan contoh:** pengguna menjalankan UC11, lalu memilih Coba data contoh lagi. Hasil tidak diisi terlebih dahulu.

Hasil contoh setelah konfigurasi dan eksekusi: 10 → 8 setelah membuang baris kosong → 7 setelah deduplikasi → 5 setelah filter. Grafik kategori: Alat Tulis = 3, Buku = 1, Tas = 1.

## UC03 — Memeriksa ringkasan dan tipe kolom

| Elemen | Keterangan |
| --- | --- |
| Aktor | Pengguna |
| Tujuan | Memahami skema/kualitas sumber dan memperbaiki metadata tipe |
| Pemicu | Memilih blok Input dan tab Ringkasan |
| Prasyarat | Ada sumber aktif; perubahan tipe hanya ketika tidak sibuk |
| Kondisi akhir sukses | Ringkasan terlihat; jika tipe diubah, metadata valid diterapkan dan hasil turunan dibatalkan |
| Kebutuhan | F02, F07; A04, A05, A09 |
| Diagram terkait | SEQ02 untuk pola validasi/perubahan; CLS01 |

Alur utama:

1. Pengguna memilih blok Input.
2. Sistem menampilkan jumlah baris/kolom, kosong, duplikat, dan ringkasan per kolom.
3. Pengguna memilih tipe Teks atau Angka pada kolom.
4. Saat Terapkan ditekan, sistem memvalidasi seluruh nilai nonkosong untuk perubahan ke Angka.
5. Jika valid, sistem memperbarui metadata sumber, menaikkan versi sumber dan revisi alur, serta membatalkan semua hasil turunan.
6. Sistem menampilkan tipe baru dan permintaan menjalankan ulang alur.

Alur alternatif:

- **UC03-A1 — nilai tidak cocok:** perubahan tipe ditolak; record bermasalah ditampilkan; metadata/hasil aktif tidak berubah.
- **UC03-A2 — identitas berawalan nol:** nilai seperti 0012 secara otomatis bertipe Teks; string aslinya tetap dipertahankan saat pengguna mengubah metadata tipe secara eksplisit dan valid.
- **UC03-A3 — kolom seluruhnya kosong:** tipe awal Teks; statistik numerik ditampilkan sebagai tidak tersedia jika tidak ada nilai yang dapat dihitung.

## UC04 — Menyusun langkah alur

| Elemen | Keterangan |
| --- | --- |
| Aktor | Pengguna |
| Tujuan | Menentukan urutan operasi data |
| Pemicu | Menambah, menghapus, atau mengubah urutan langkah tengah |
| Prasyarat | Ada sumber aktif dan workspace tidak sibuk |
| Kondisi akhir sukses | Urutan dan garis penghubung sinkron; hasil dari titik terdampak dibatalkan |
| Kebutuhan | F03, F07; A09, A11, A14 |
| Diagram terkait | SEQ02 untuk pembatalan hasil; CLS01 |

Alur utama:

1. Pengguna memilih tindakan tambah Bersihkan/Filter/Visualisasi, hapus, atau naik/turun pada langkah tengah.
2. Sistem memvalidasi satu Input di awal, satu Ekspor di akhir, maksimal satu Visualisasi, dan maksimal delapan blok.
3. Sistem menerapkan urutan baru dan membuat garis penghubung otomatis.
4. Sistem menaikkan revisi alur dan membatalkan hasil mulai posisi terdampak paling awal.
5. Pengguna dapat mengatur blok baru dan menjalankan ulang alur.

Alur alternatif:

- **UC04-A1 — batas terlanggar:** tindakan ditolak dengan alasan; alur tetap.
- **UC04-A2 — Input/Ekspor dipindah atau dihapus:** kontrol terkait tidak tersedia; aturan tetap diperiksa pada action state.
- **UC04-A3 — hanya posisi visual digeser:** posisi diperbarui; urutan, revisi, dan hasil tidak berubah.
- **UC04-A4 — tanpa drag:** semua perubahan urutan tersedia melalui tombol dan keyboard.

## UC05 — Mengatur pembersihan

| Elemen | Keterangan |
| --- | --- |
| Aktor | Pengguna |
| Tujuan | Menangani nilai kosong dan duplikat |
| Pemicu | Memilih blok Bersihkan dan mengedit konfigurasinya |
| Prasyarat | Blok Bersihkan tersedia dan workspace tidak sibuk |
| Kondisi akhir sukses | Konfigurasi valid tersimpan; hasil langkah dan hilir dibatalkan |
| Kebutuhan | F04, F07; A01, A06, A09 |
| Diagram terkait | SEQ02; ACT02 dan SEQ03 saat dieksekusi |

Alur utama:

1. Pengguna memilih mode kosong: pertahankan, hapus baris, atau isi konstanta.
2. Untuk hapus/isi, pengguna memilih kolom sasaran; untuk isi, pengguna memasukkan konstanta nonkosong.
3. Pengguna memilih apakah duplikat seluruh kolom dihapus.
4. Pengguna menekan Terapkan; sistem memvalidasi kolom dan konstanta sesuai metadata tipe.
5. Sistem menyimpan konfigurasi, menaikkan revisi, dan menandai langkah/hilir perlu dijalankan ulang.
6. Ketika UC08 dijalankan, sistem menangani nilai kosong terlebih dahulu, lalu menghapus duplikat; kemunculan pertama dan urutan baris dipertahankan.

Alur alternatif:

- **UC05-A1 — kolom belum dipilih:** Terapkan ditolak untuk mode hapus/isi.
- **UC05-A2 — konstanta kosong atau gagal numerik:** tampilkan error; konfigurasi aktif tetap.
- **UC05-A3 — mode pertahankan dan deduplikasi mati:** blok meneruskan data tanpa perubahan.
- **UC05-A4 — seluruh baris terhapus:** hasil nol baris tetap valid.

## UC06 — Mengatur filter

| Elemen | Keterangan |
| --- | --- |
| Aktor | Pengguna |
| Tujuan | Memilih record sesuai kondisi |
| Pemicu | Membuka pengaturan blok Filter |
| Prasyarat | Blok Filter tersedia dan workspace tidak sibuk |
| Kondisi akhir sukses | Kondisi valid diterapkan; hasil terkait dibatalkan |
| Kebutuhan | F05, F07; A07–A09 |
| Diagram terkait | SEQ02; ACT02 dan SEQ03 saat dieksekusi |

Alur utama:

1. Pengguna menambahkan maksimal tiga kondisi.
2. Pengguna menentukan kolom, operator, dan operand jika diperlukan.
3. Sistem menawarkan operator sesuai tipe: Teks, Angka, serta kosong/tidak kosong.
4. Pengguna menekan Terapkan; sistem memvalidasi konfigurasi.
5. Sistem menerapkan kondisi dengan hubungan AND dan membatalkan hasil terdampak.
6. Pada UC08, seluruh tabel masuk difilter dan urutan baris dipertahankan.

Alur alternatif:

- **UC06-A1 — operand Angka tidak valid:** tampilkan error sebelum konfigurasi disimpan.
- **UC06-A2 — nol kondisi:** seluruh baris diteruskan.
- **UC06-A3 — hasil nol baris:** tampilkan keadaan kosong; tetap dapat diekspor setelah run selesai.
- **UC06-A4 — sel kosong:** tidak lolos perbandingan biasa; hanya cocok dengan operator kosong yang sesuai.

Perbandingan Teks tidak membedakan kapital tetapi mempertahankan makna spasi. Perbandingan Angka menggunakan nilai numerik, sehingga 10 > 2 bernilai benar.

## UC07 — Mengatur visualisasi

| Elemen | Keterangan |
| --- | --- |
| Aktor | Pengguna |
| Tujuan | Melihat frekuensi kategori atau sebaran dua kolom numerik |
| Pemicu | Membuka pengaturan Visualisasi |
| Prasyarat | Blok Visualisasi tersedia; perubahan saat tidak sibuk |
| Kondisi akhir sukses | Konfigurasi grafik valid aktif; hasil blok/hilir perlu dijalankan ulang |
| Kebutuhan | F06, F07; A09, A10 |
| Diagram terkait | SEQ02, SEQ03; CLS01 |

Alur utama:

1. Pengguna memilih grafik Batang atau Scatter.
2. Untuk Batang, pengguna memilih kolom kategori. Untuk Scatter, pengguna memilih dua kolom Angka berbeda sebagai X/Y.
3. Sistem memvalidasi pengaturan ketika Terapkan ditekan.
4. Sistem menyimpan konfigurasi dan membatalkan hasil terdampak.
5. Pada UC08, sistem membuat seri dari data pada tahap Visualisasi dan meneruskan tabel utuh.
6. Pengguna membuka tab Grafik pada hasil langkah itu.

Alur alternatif:

- **UC07-A1 — belum memilih grafik:** blok meneruskan data tanpa grafik dan tidak menggagalkan run.
- **UC07-A2 — sudah memilih jenis tetapi kolom tidak lengkap/tidak cocok:** konfigurasi ditolak; validator run juga memblokir alur jika konfigurasi tersimpan tidak valid.
- **UC07-A3 — lebih dari 20 kategori:** tampilkan 20 terbesar dan keterangan jumlah kategori lain.
- **UC07-A4 — lebih dari 1.000 titik valid:** gambar 1.000 record valid pertama beserta keterangan N total.
- **UC07-A5 — kosong pada kategori atau sumbu:** record tersebut dilewati untuk seri, dengan jumlah yang dijelaskan; tabel dan ekspor tidak berubah.
- **UC07-A6 — tidak ada titik/kategori valid:** tampilkan keadaan kosong tanpa menggagalkan alur.

## UC08 — Menjalankan alur

| Elemen | Keterangan |
| --- | --- |
| Aktor | Pengguna |
| Tujuan | Menghasilkan keluaran dari seluruh langkah yang dikonfigurasi |
| Pemicu | Menekan Jalankan alur |
| Prasyarat | Ada sumber aktif dan tidak sedang menjalankan proses lain |
| Kondisi akhir sukses | Run mencapai Ekspor, hasil final sesuai versi aktif, unduhan tersedia |
| Kondisi akhir gagal | Error terlihat; hasil hulu valid tersedia; ekspor tidak tersedia |
| Kebutuhan | F03–F08; A01, A06–A12 |
| Diagram terkait | ACT02, SEQ03 |

Alur utama:

1. Sistem mengunci perubahan sumber/konfigurasi dan mengambil snapshot beserta versi.
2. Sistem memvalidasi bentuk alur dan semua konfigurasi wajib.
3. Setelah valid, sistem memulai run baru dan membersihkan hasil run sebelumnya.
4. Sistem membaca sumber asli dan memproses langkah sesuai urutan.
5. Setiap langkah sukses mengirim hasil, metrik, identitas run, versi sumber, dan revisi alur ke store.
6. Store menerima hasil yang cocok dengan run aktif dan memperbarui pratinjau.
7. Setelah Ekspor tercapai, sistem menandai sukses, membuka kunci, dan mengaktifkan UC10.

Alur alternatif:

- **UC08-A1 — konfigurasi tidak valid:** hentikan sebelum eksekusi; sorot blok; buka kunci; pertahankan hasil hulu yang masih valid.
- **UC08-A2 — error runtime:** hentikan langkah berikutnya; pertahankan hasil hulu yang sudah dikirim pada run itu; buka kunci; tampilkan error.
- **UC08-A3 — hasil nol baris:** tetap sukses; statistik/grafik menampilkan keadaan kosong.
- **UC08-A4 — klik ganda saat sibuk:** tidak memulai run paralel.
- **UC08-A5 — hasil tidak cocok dengan identitas/versi aktif:** store mengabaikan hasil tersebut. Ini penjagaan internal, bukan fitur pembatalan run baru.

Blok Ekspor pada run menandai hasil siap diunduh. File tidak otomatis diunduh sebelum tindakan UC10.

## UC09 — Memeriksa hasil per langkah

| Elemen | Keterangan |
| --- | --- |
| Aktor | Pengguna |
| Tujuan | Memahami perubahan data dan memeriksa ketepatan hasil |
| Pemicu | Memilih blok yang memiliki hasil |
| Prasyarat | Ada sumber atau hasil tahap yang masih dapat diperiksa |
| Kondisi akhir | Tabel/ringkasan/grafik sesuai tahap tampil tanpa mengubah dataset |
| Kebutuhan | F02, F06, F07; A08–A10, A14 |
| Diagram terkait | SEQ03 untuk pembentukan hasil; CLS01 |

Alur utama:

1. Pengguna memilih blok.
2. Sistem memeriksa apakah hasil langkah masih valid.
3. Sistem menampilkan jumlah masuk/keluar, selisih, durasi, dan ringkasan operasi.
4. Pengguna melihat Tabel dengan 50 baris per halaman atau membuka Ringkasan.
5. Untuk hasil Visualisasi yang valid, pengguna membuka Grafik beserta sumbu dan keterangan pembatasannya.

Alur alternatif:

- **UC09-A1 — belum dijalankan atau hasil terdampak perubahan:** jangan tampilkan hasil lama; tunjukkan perlu dijalankan ulang.
- **UC09-A2 — hanya hasil hulu yang masih valid:** hasil itu dapat diperiksa walaupun hasil akhir belum layak diekspor.
- **UC09-A3 — nol baris:** tampilkan keadaan kosong dan skema kolom.
- **UC09-A4 — halaman sebelumnya melewati jumlah hasil baru:** kembalikan pagination ke halaman pertama.

## UC10 — Mengekspor CSV

| Elemen | Keterangan |
| --- | --- |
| Aktor | Pengguna |
| Tujuan | Membawa seluruh hasil pengolahan ke alat lain |
| Pemicu | Menekan Unduh CSV |
| Prasyarat | Ada hasil Ekspor dari run sukses dengan versi sumber/revisi alur aktif; workspace tidak sibuk |
| Kondisi akhir sukses | Browser memulai unduhan CSV dan resource unduhan dibersihkan |
| Kondisi akhir gagal | Tidak ada unduhan dari hasil usang; hasil pengolahan tetap tersedia |
| Kebutuhan | F08; A02, A08–A10 |
| Diagram terkait | ACT03, SEQ04 |

Alur utama:

1. Store memeriksa kembali kelayakan ekspor meskipun tombol UI sudah aktif.
2. Sistem mengambil seluruh tabel final yang valid.
3. Serializer membuat CSV UTF-8 berheader, delimiter koma, dengan escaping yang benar.
4. Adapter membuat Blob dan memicu unduhan nama-sumber-hasil.csv.
5. Sistem melepaskan object URL dan memberi tahu bahwa unduhan dimulai.

Alur alternatif:

- **UC10-A1 — hasil usang/belum tersedia:** tolak ekspor dan minta Jalankan alur.
- **UC10-A2 — nol baris:** unduh CSV berisi header saja.
- **UC10-A3 — grafik/tabel dibatasi:** seluruh record hasil tetap diekspor.
- **UC10-A4 — pembuatan atau pemicu unduhan gagal:** bersihkan resource yang sempat dibuat, tampilkan error, dan sediakan coba lagi.
- **UC10-A5 — browser/pengguna membatalkan penyimpanan akhir:** aplikasi tidak mengklaim file sudah tersimpan; unduhan dapat dipicu lagi.

## UC11 — Memulai ulang workspace

| Elemen | Keterangan |
| --- | --- |
| Aktor | Pengguna |
| Tujuan | Mengosongkan sesi dan memilih sumber baru |
| Pemicu | Menekan Mulai ulang |
| Prasyarat | Workspace tidak sedang membaca sumber atau menjalankan run |
| Kondisi akhir sukses | Tidak ada sumber/hasil aktif; halaman menawarkan Pilih CSV dan Coba data contoh |
| Kebutuhan | F03, F09; PRD bagian 5.3 |
| Diagram terkait | Use case diagram; aturan state pada CLS01 |

Alur utama:

1. Pengguna menekan Mulai ulang.
2. Sistem menjelaskan bahwa data dan konfigurasi sesi akan dihapus.
3. Pengguna menyetujui konfirmasi.
4. Sistem mengosongkan sumber, hasil, pilihan blok, konfigurasi, dan status run.
5. Sistem menampilkan keadaan awal.

Alur alternatif:

- **UC11-A1 — batal:** seluruh state tetap.
- **UC11-A2 — sudah kosong:** sistem tetap menampilkan keadaan awal.
- **UC11-A3 — refresh halaman:** sesi memori hilang mengikuti batas MVP; pemberitahuan sifat sesi sudah terlihat sebelum refresh. Tidak ada janji pemulihan otomatis.

## Pemetaan diagram ke kebutuhan

| Diagram | Fokus | Use case | Kebutuhan PRD |
| --- | --- | --- | --- |
| Use case | Tujuan pengguna dan batas sistem | UC01–UC11 | F01–F09 |
| ACT01 / SEQ01 | Pemuatan sumber atomik | UC01, UC02 | F01, F02, F09 |
| SEQ02 | Validasi dan pembatalan hasil | UC03–UC07 | F02–F07 |
| ACT02 / SEQ03 | Eksekusi berurutan dan error | UC08, UC09 | F03–F07 |
| ACT03 / SEQ04 | Ekspor versi terkini | UC10 | F08 |
| CLS01 | Entitas dan invariant data | UC01–UC11 | F01–F09 |
| CLS02 | Pembagian modul implementasi | UC01–UC11 | PRD bagian 9–10 dan rencana teknis |

Sumber: PRD-AlurData.md v0.1 di folder docs workspace dan [TECHNICAL-PLAN.md](../TECHNICAL-PLAN.md). Aturan tambahan untuk detail implementasi dijelaskan pada [README UML](README.md), sehingga dapat dibedakan dari fitur PRD.
