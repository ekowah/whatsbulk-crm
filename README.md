# WhatsBulk CRM

WhatsBulk CRM adalah Chrome Extension Manifest V3 untuk mengelola relasi pelanggan WhatsApp.

## Fitur versi 1.1.0
- Menambah, mengedit, mencari, dan menghapus kontak.
- Menyimpan perusahaan, email, label, catatan, tanggal ulang tahun, dan anniversary.
- Pengingat ulang tahun dan anniversary untuk 30 hari ke depan.
- Template pesan dengan kategori Umum, Ulang tahun, Anniversary, Promo/Diskon, dan Follow-up.
- Menyiapkan draf WhatsApp untuk satu kontak atau beberapa kontak terpilih.
- Personalisasi pesan menggunakan variabel [Nama] dan [Perusahaan].
- Ekspor kontak dan template ke file JSON.
- Penyimpanan offline melalui chrome.storage.local.

## Instalasi
1. Unduh ZIP repository dan ekstrak.
2. Buka chrome://extensions di Google Chrome.
3. Aktifkan Developer mode.
4. Klik Load unpacked.
5. Pilih folder repository yang berisi manifest.json.

## Penggunaan
1. Tambahkan kontak dengan nomor internasional, misalnya 6281234567890.
2. Isi tanggal ulang tahun dan anniversary jika tersedia.
3. Buat template pesan sesuai kategori.
4. Pada tab Pengingat, pilih Buat ucapan untuk membuka draf yang sesuai.
5. Pada tab Kontak, pilih beberapa kontak lalu klik Siapkan pesan terpilih.
6. Periksa penerima dan isi pesan di WhatsApp, lalu kirim secara manual.

## Batasan dan privasi
- Data disimpan di browser lokal; versi ini tidak membutuhkan server atau akun.
- Fitur multi-kontak hanya membuka draf percakapan satu per satu. Tidak ada pengiriman otomatis atau pengiriman massal tanpa pemeriksaan.
- Pengingat muncul saat extension dibuka; versi ini belum mengirim notifikasi di latar belakang.
- Pastikan penerima setuju menerima pesan dan patuhi ketentuan WhatsApp.
- File backup JSON berisi data pelanggan. Simpan dengan aman.

## Rencana berikutnya
- Notifikasi pengingat melalui alarm/notification API.
- Impor backup JSON.
- Sinkronisasi online dengan backend dan MySQL menggunakan autentikasi serta kontrol akses.
- Pengujian lintas versi Chrome dan perbaikan UX.

## Lisensi
README dari repository sumber menyebut MIT, tetapi file LICENSE terpisah belum diverifikasi. Pastikan hak penggunaan semua aset dan kode sumber sebelum distribusi komersial.
