# WhatsBulk CRM

WhatsBulk CRM adalah Chrome Extension Manifest V3 untuk mengelola kontak pelanggan WhatsApp secara sederhana.

## Fitur versi 1.0.0
- Menambah, mengedit, mencari, dan menghapus kontak.
- Menyimpan perusahaan, email, label, dan catatan pelanggan.
- Membuat dan mengelola template pesan.
- Membuka chat WhatsApp dengan pesan yang sudah diisi untuk ditinjau dan dikirim secara manual.
- Ekspor data kontak dan template ke file JSON.
- Data disimpan secara lokal menggunakan `chrome.storage.local`; tidak membutuhkan server, akun, atau database.

## Instalasi untuk pengujian
1. Unduh atau clone repository ini.
2. Buka `chrome://extensions` di Google Chrome.
3. Aktifkan **Developer mode**.
4. Klik **Load unpacked**.
5. Pilih folder repository yang berisi `manifest.json`.

## Cara menggunakan
1. Klik ikon WhatsBulk CRM di toolbar Chrome.
2. Tambahkan kontak dengan nomor internasional, misalnya `6281234567890`.
3. Tambahkan template pesan menggunakan variabel `[Nama]` dan `[Perusahaan]`.
4. Klik **Buka WhatsApp** pada kontak. WhatsApp akan terbuka dengan teks yang telah disiapkan.
5. Periksa isi dan penerima pesan, lalu kirim sendiri jika sudah sesuai.

## Privasi dan batasan
- Data CRM disimpan pada penyimpanan lokal profil Chrome pengguna.
- Versi awal tidak mengirim pesan otomatis, tidak menjalankan pengiriman massal, dan tidak mengakses daftar kontak WhatsApp.
- Pengguna harus memastikan memiliki izin untuk menghubungi penerima dan mematuhi ketentuan WhatsApp.
- File backup JSON yang diekspor berisi data kontak; simpan dengan aman.

## Pengembangan
Versi awal sengaja dibuat tanpa backend agar mudah diuji. Sinkronisasi cloud, multi-user, dan fitur lanjutan dapat direncanakan setelah versi dasar stabil.

## Lisensi
Repository sumber yang menjadi dasar proyek menyatakan MIT di README, tetapi file lisensi terpisah belum diverifikasi. Periksa dan pastikan hak penggunaan kode sumber sebelum distribusi komersial.
