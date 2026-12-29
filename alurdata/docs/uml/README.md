# UML AlurData

Versi 0.1 · 29 Desember 2026 · rancangan untuk MVP.

Dokumentasi ini menggambarkan AlurData sesuai [PRD v0.1](../../../docs/PRD-AlurData.md) dan [rencana teknis](../TECHNICAL-PLAN.md). Diagram menunjukkan rancangan sebelum implementasi. Pemrosesan dataset berlangsung di browser; lima jenis blok disusun dalam satu jalur, tanpa akun atau database pada P0.

Mulai dari [skenario use case](USE-CASE-SCENARIOS.md) untuk membaca kebutuhan dalam urutan tindakan pengguna. Gambar SVG dapat dibuka dan diperbesar di browser; versi PNG tersedia untuk disisipkan ke laporan. Berkas .puml merupakan sumber yang dapat diedit.

## Daftar diagram

| ID | Diagram | Tujuan | Berkas |
| --- | --- | --- | --- |
| UC | Use case | Aktor, tujuan pengguna, batas aplikasi, dan include | [SVG](diagrams/use-case.svg) · [PNG](diagrams/use-case.png) · [Sumber](sources/use-case.puml) |
| ACT01 | Activity impor | Konfirmasi, validasi, dan penggantian sumber atomik | [SVG](diagrams/activity-import.svg) · [PNG](diagrams/activity-import.png) · [Sumber](sources/activity-import.puml) |
| ACT02 | Activity eksekusi | Validasi alur, proses berurutan, sukses, dan error | [SVG](diagrams/activity-execution.svg) · [PNG](diagrams/activity-execution.png) · [Sumber](sources/activity-execution.puml) |
| ACT03 | Activity ekspor | Pemeriksaan versi, serialisasi, dan unduhan | [SVG](diagrams/activity-export.svg) · [PNG](diagrams/activity-export.png) · [Sumber](sources/activity-export.puml) |
| SEQ01 | Sequence impor | Interaksi UI, adapter file, core, dan state | [SVG](diagrams/sequence-import.svg) · [PNG](diagrams/sequence-import.png) · [Sumber](sources/sequence-import.puml) |
| SEQ02 | Sequence konfigurasi | Draft, Terapkan, dan pembatalan hasil turunan | [SVG](diagrams/sequence-configuration.svg) · [PNG](diagrams/sequence-configuration.png) · [Sumber](sources/sequence-configuration.puml) |
| SEQ03 | Sequence eksekusi | Validasi, transformasi, grafik, hasil, dan kegagalan | [SVG](diagrams/sequence-execution.svg) · [PNG](diagrams/sequence-execution.png) · [Sumber](sources/sequence-execution.puml) |
| SEQ04 | Sequence ekspor | Hasil terkini, serialize, Blob, dan cleanup | [SVG](diagrams/sequence-export.svg) · [PNG](diagrams/sequence-export.png) · [Sumber](sources/sequence-export.puml) |
| CLS01 | Class domain | Dataset, baris, kolom, konfigurasi, run, dan hasil | [SVG](diagrams/class-domain.svg) · [PNG](diagrams/class-domain.png) · [Sumber](sources/class-domain.puml) |
| CLS02 | Class kolaborasi | Tanggung jawab modul dan arah ketergantungan | [SVG](diagrams/class-collaboration.svg) · [PNG](diagrams/class-collaboration.png) · [Sumber](sources/class-collaboration.puml) |

## 1. Use case

![Use case AlurData](diagrams/use-case.svg)

Aktor Pengguna meliputi mahasiswa, pemula analisis data, dan juri yang mencoba aplikasi. Validasi sumber dipakai bersama oleh impor lokal dan contoh bawaan. Relasi include menunjukkan pekerjaan yang menjadi bagian dari use case; langkah eksekusi hanya dilanjutkan setelah validasi sukses. Diagram ini bukan urutan layar.

Tidak ada relasi extend yang dipaksakan untuk error atau konfirmasi. Kondisi pembatalan, kegagalan, dan hasil kosong ditulis sebagai alur alternatif pada [skenario UC01–UC11](USE-CASE-SCENARIOS.md).

## 2. Activity diagram

### ACT01 — Memuat sumber secara atomik

![Activity impor](diagrams/activity-import.svg)

Sumber aktif baru diganti setelah seluruh kandidat valid. Kegagalan membaca atau memvalidasi tidak menghapus pekerjaan sebelumnya. Konfirmasi juga diperlukan sebelum mengganti sumber dengan contoh bawaan.

### ACT02 — Menjalankan alur

![Activity eksekusi](diagrams/activity-execution.svg)

Semua konfigurasi wajib divalidasi sebelum pemrosesan. Eksekusi berhenti pada error runtime; hasil hulu yang sudah sukses tetap dapat diperiksa. Tabel nol baris tetap merupakan hasil valid. Mencapai blok Ekspor berarti hasil siap diunduh, bukan memulai unduhan otomatis.

### ACT03 — Mengekspor hasil terkini

![Activity ekspor](diagrams/activity-export.svg)

Kelayakan ekspor diperiksa pada action, bukan hanya melalui status tombol UI. Seluruh tabel final diserialisasi. Untuk nol baris, CSV tetap memuat header. Resource unduhan dibersihkan saat berhasil maupun saat pemicu gagal.

## 3. Sequence diagram

### SEQ01 — Impor sumber

![Sequence impor](diagrams/sequence-import.svg)

WorkspaceActions adalah nama logis untuk custom hook yang mengoordinasikan adapter, core, dan state. Pesan commitSource menjadi titik penerapan sumber baru. loadSample hanya mengambil aset contoh; file milik pengguna tidak dikirim ke server.

### SEQ02 — Konfigurasi dan pembatalan hasil

![Sequence konfigurasi](diagrams/sequence-configuration.svg)

Draft formulir terpisah dari konfigurasi aktif. Setelah Terapkan valid, revisi berubah dan hasil langkah terdampak dihapus. Posisi canvas disimpan terpisah sehingga menggeser kartu tidak mengeksekusi ulang data atau mengubah urutan alur.

### SEQ03 — Eksekusi dan hasil per langkah

![Sequence eksekusi](diagrams/sequence-execution.svg)

PipelineExecutor mengolah langkah berurutan dan mengirim hasil per langkah. Store menerima hasil hanya jika identitas run dan versinya sesuai. Proses parsing/transformasi dapat tetap menjadi fungsi lokal; representasi pesan pada sequence tidak mengharuskan komunikasi HTTP, thread terpisah, atau Web Worker.

### SEQ04 — Ekspor

![Sequence ekspor](diagrams/sequence-export.svg)

CsvCodec menghasilkan teks CSV. BrowserDownloadAdapter menangani Blob, object URL, dan pemicu unduhan. Aplikasi dapat menyatakan unduhan dimulai, tetapi tidak memastikan pengguna menyelesaikan penyimpanan melalui browser.

## 4. Class diagram

### CLS01 — Domain

![Class domain](diagrams/class-domain.svg)

Class diagram adalah model konseptual. Stereotipe type dan union diterjemahkan menjadi interface/type serta discriminated union TypeScript; tidak mewajibkan inheritance OOP atau tabel database. Relasi komposisi menunjukkan kepemilikan logis; implementasi boleh berbagi referensi data yang tidak dimutasi untuk mengurangi penyalinan.

| Model | Arti |
| --- | --- |
| WorkspaceState | Sumber/hasil aktif, pilihan blok, posisi visual, dan status sibuk |
| DatasetSource | Identitas sumber, metadata, versi semantik, dan tabel asli |
| TableData, Column, DataRow | Tabel, metadata tipe, sel string, dan indeks record sumber |
| FlowDefinition, FlowStep | Urutan kanonis dan konfigurasi langkah |
| StepConfig | Union konfigurasi yang dibatasi kind pada langkah |
| PipelineRun | Identitas, snapshot versi, status proses, dan error |
| StepResult | Tabel hasil tahap, versi pembentuknya, metrik, dan durasi |
| ChartProjection | Seri serta jumlah data yang digambar/dilewati; tidak menggantikan tabel |

Tipe nilai yang diringkas dalam diagram: FilterOperator berisi operator sesuai F05; OperationMetrics berisi jumlah baris kosong/duplikat yang dihapus dan sel diisi; ChartSeries berupa kategori-frekuensi atau titik X/Y beserta indeks record sumber. DataRow.cells mengikuti urutan Column pada tabel.

### CLS02 — Kolaborasi modul

![Class kolaborasi](diagrams/class-collaboration.svg)

| Model UML | Lokasi implementasi yang direncanakan |
| --- | --- |
| WorkspaceUI | features/workspace/components dan workspace.tsx |
| WorkspaceActions | features/workspace/hooks |
| WorkspaceStore | features/workspace/state |
| BrowserSourceAdapter, BrowserDownloadAdapter | lib/browser |
| CsvCodec | core/csv |
| DatasetProfiler | core/dataset |
| PipelineValidator | core/pipeline/schemas.ts beserta validasi domain |
| PipelineExecutor | core/pipeline/execute.ts |
| ResultInvalidator | core/pipeline/invalidate.ts |
| TransformFunctions | core/transforms |
| ChartProjector | core/visualization |

## 5. Aturan konsistensi

1. Satu sumber CSV aktif, maksimal 5 MiB, 10.000 baris data, dan 50 kolom.
2. Nilai mentah tetap string. Angka 0 tidak dianggap kosong dan kode 0012 terinferensi sebagai Teks.
3. Satu jalur, dua sampai delapan langkah, satu Input di awal dan Ekspor di akhir, maksimal satu Visualisasi.
4. Konfigurasi diterapkan manual; seluruh alur dieksekusi melalui Jalankan alur.
5. Perubahan langkah membatalkan hasil langkah itu dan seluruh hilir. Untuk perubahan urutan, mulai dari posisi terdampak paling awal.
6. Perubahan tipe Input membatalkan semua hasil turunan; posisi visual tidak memengaruhi versi/hasil.
7. Visualisasi membaca tabel utuh dan meneruskannya. Batas 20 kategori/1.000 titik serta pagination 50 baris hanya membatasi tampilan.
8. Hasil hulu yang valid boleh dipertahankan setelah konfigurasi hilir berubah. Ekspor tetap membutuhkan hasil akhir sukses dari versi aktif.
9. Kegagalan validasi/impor mempertahankan sumber lama. Kegagalan run menghentikan hilir; nol baris tidak dianggap gagal.
10. Sumber/konfigurasi tidak dapat diubah ketika import/run berlangsung. Tidak ada dua run paralel.

### Rincian desain tambahan

Keputusan berikut memperjelas implementasi tanpa menambah fitur pengguna:

- Ganti sumber selalu memulihkan alur awal. Reset workspace mengosongkan sesi; memilih contoh kembali dilakukan melalui Coba data contoh.
- Versi sumber bertambah secara monoton dalam satu workspace ketika sumber atau metadata tipe berubah. Identitas sumber dan run juga diperiksa agar hasil sesi sebelumnya tidak diterima.
- Revisi alur bertambah pada konfigurasi/urutan, termasuk perubahan metadata Input yang memengaruhi semantik eksekusi. Posisi visual tidak menaikkannya.
- Status perlu dijalankan ulang diturunkan dari hasil terdampak yang tidak tersedia. Pratinjau hulu yang disimpan boleh memiliki revisi lama karena dependensinya tidak berubah; hasil akhir dengan revisi lama tidak boleh diekspor.
- Seluruh konfigurasi valid sebelum beginRun; setelah itu hasil run lama dibersihkan. Pesan error validasi sebelum beginRun tidak menghapus pratinjau hulu yang masih valid.
- Sumber baru, konfigurasi, dan hasil diberlakukan secara atomik pada action terkait untuk menghindari state setengah berubah.

## 6. Mengubah dan merender diagram

    docs/uml/
    ├── README.md
    ├── USE-CASE-SCENARIOS.md
    ├── render.py
    ├── sources/               # .puml dan tema bersama .iuml
    └── diagrams/              # Hasil render SVG dan PNG

Ubah sumber di sources, lalu jalankan render.py. Script memakai PlantUML lokal dan tidak mengirim sumber ke server render publik. Kebutuhan: Python 3, Java dan PlantUML, serta Graphviz untuk layout use case/class. [Panduan CLI PlantUML][plantuml-cli] menjelaskan pilihan format dan pemeriksaan sintaks.

Jika perintah plantuml sudah terpasang:

    python docs/uml/render.py --check
    python docs/uml/render.py

Jika menggunakan JAR lokal:

    python docs/uml/render.py --jar /lokasi/plantuml.jar --check
    python docs/uml/render.py --jar /lokasi/plantuml.jar

Perintah di atas dijalankan dari root proyek alurdata. --check memeriksa sumber tanpa mengganti gambar. Perintah render memeriksa sintaks, lalu memperbarui SVG/PNG pada folder diagrams. Versi render yang dipakai saat pembuatan dokumen: PlantUML 1.2025.0, Java 21, Graphviz 16.1.3. Ini catatan lingkungan, bukan klaim versi terbaru.

## 7. Referensi dan penelusuran

- [PRD AlurData v0.1](../../../docs/PRD-AlurData.md): fitur, batas data, keadaan UI, dan penerimaan.
- [Rencana teknis](../TECHNICAL-PLAN.md): modul, state, draft konfigurasi, serta pembagian client/core.
- [Skenario lengkap dan matriks kebutuhan](USE-CASE-SCENARIOS.md).
- [Notasi use case PlantUML][plantuml-usecase].
- [Notasi activity PlantUML][plantuml-activity].

Dokumen ini tidak menambah endpoint server, autentikasi, penyimpanan cloud, atau pelatihan ML ke P0. Perubahan lingkup produk perlu diperbarui pada PRD terlebih dahulu, lalu skenario dan sumber diagram diperbarui bersama hasil rendernya.

[plantuml-cli]: https://plantuml.com/command-line
[plantuml-usecase]: https://plantuml.com/use-case-diagram
[plantuml-activity]: https://plantuml.com/activity-diagram-beta
