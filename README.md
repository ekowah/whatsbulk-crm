# WhatsBulk CRM

WhatsBulk CRM adalah Chrome Extension Manifest V3 untuk mengelola relasi pelanggan WhatsApp.

## Fitur versi 1.4.0
- Mengelola kontak, perusahaan, email, label, catatan, ulang tahun, dan anniversary.
- Pengingat ulang tahun dan anniversary untuk 30 hari ke depan.
- Template pesan kategori Umum, Ulang tahun, Anniversary, Promo/Diskon, dan Follow-up.
- Workspace Pesan Massal untuk memilih banyak kontak, mempersonalisasi template, dan memproses antrean draf satu per satu.
- Menjadwalkan notifikasi untuk meninjau draf WhatsApp pada waktu tertentu.
- Impor kontak dari file Excel (.xlsx/.xls) dan CSV, termasuk deteksi duplikat nomor.\n- Unduh template CSV untuk menyiapkan data impor.\n- Ekspor data kontak dan template ke JSON.
- Penyimpanan offline melalui chrome.storage.local.

## Jadwal pesan
1. Buka tab Jadwal.
2. Pilih kontak dan template, lalu sesuaikan isi pesan.
3. Pilih tanggal dan waktu minimal dua menit dari sekarang.
4. Simpan jadwal.
5. Pada waktunya, Chrome menampilkan notifikasi. Klik notifikasi atau tombol Buka draf WhatsApp.
6. Periksa percakapan dan kirim pesan secara manual.

**Penting:** extension tidak mengirim pesan secara otomatis. Jadwal memicu notifikasi dan membuka draf untuk ditinjau pengguna. Chrome perlu berjalan dengan profil pengguna yang sama; waktu notifikasi dapat dipengaruhi perangkat tidur, izin notifikasi, dan pengaturan Chrome.

## Instalasi
1. Unduh ZIP repository dan ekstrak.
2. Buka chrome://extensions.
3. Aktifkan Developer mode.
4. Klik Load unpacked dan pilih folder repository.

## Privasi dan batasan
- Data disimpan lokal di profil Chrome.
- Tidak ada pengiriman pesan massal otomatis atau pengiriman tanpa pemeriksaan.
- Pastikan penerima setuju menerima pesan dan patuhi ketentuan WhatsApp.
- Simpan file backup JSON dengan aman.

## Lisensi
README repository sumber menyebut MIT, tetapi file LICENSE terpisah belum diverifikasi. Pastikan hak penggunaan semua aset dan kode sumber sebelum distribusi komersial.

\n## Impor kontak Excel / CSV
1. Buka tab Kontak dan pilih file .xlsx, .xls, atau .csv pada panel Impor kontak.
2. Baris pertama harus berisi judul kolom. Kolom wajib: Nama dan Nomor WhatsApp.
3. Kolom opsional: Perusahaan, Email, Label, Catatan, Ulang Tahun, Anniversary.
4. Klik Impor kontak. Nomor yang sudah ada atau berulang dalam file akan dilewati.
5. Untuk format yang tepat, klik Unduh template CSV.

Pembacaan Excel menggunakan SheetJS Community Edition yang disertakan lokal di folder vendor, sehingga impor tetap dapat digunakan offline. Untuk menjaga nomor telepon, format kolom Nomor WhatsApp sebagai teks sebelum menyimpan file Excel.

\n## Pesan Massal (antrean draf)
1. Buka tab Pesan Massal.
2. Cari dan centang kontak yang telah setuju menerima pesan, atau gunakan Pilih semua hasil.
3. Pilih template atau tulis pesan. Variabel [Nama] dan [Perusahaan] akan dipersonalisasi untuk setiap kontak.
4. Klik Mulai / lanjutkan. Extension membuka satu draf WhatsApp untuk kontak aktif.
5. Tinjau isi dan penerima, lalu kirim sendiri di WhatsApp bila sesuai. Setelah selesai, kembali ke extension dan klik Mulai / lanjutkan untuk kontak berikutnya.
6. Gunakan Reset antrean untuk mengosongkan pilihan dan progres.

Fitur ini adalah antrean persiapan draf, bukan pengiriman otomatis atau blast tanpa pemeriksaan. Pengguna bertanggung jawab memastikan penerima menyetujui pesan.
