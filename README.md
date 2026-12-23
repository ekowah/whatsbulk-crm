# WhatsBulk CRM

WhatsBulk CRM adalah Chrome Extension Manifest V3 untuk mengelola relasi pelanggan WhatsApp.

## Fitur versi 1.2.0
- Mengelola kontak, perusahaan, email, label, catatan, ulang tahun, dan anniversary.
- Pengingat ulang tahun dan anniversary untuk 30 hari ke depan.
- Template pesan kategori Umum, Ulang tahun, Anniversary, Promo/Diskon, dan Follow-up.
- Menyiapkan draf pesan untuk satu atau beberapa kontak.
- Menjadwalkan notifikasi untuk meninjau draf WhatsApp pada waktu tertentu.
- Ekspor data kontak dan template ke JSON.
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
