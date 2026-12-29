# Adapter browser

Akses File, decoding UTF-8, Blob, object URL, dan unduhan. Belum ada implementasi.

read-csv-file.ts memeriksa batas byte dan decoding sebelum string masuk ke core/csv, lalu menghitung kandidat ringkasan. Adapter data contoh memakai parser dan validasi yang sama. download-csv.ts menerima string hasil serialisasi, membuat unduhan, lalu membersihkan anchor/object URL. Pemilihan hasil yang masih valid dilakukan pada selector state sebelum adapter dipanggil.

Panggil fungsi melalui interaksi client; jangan akses window/document pada level modul. Keputusan hasil mana yang boleh diekspor berada di pipeline/state.
