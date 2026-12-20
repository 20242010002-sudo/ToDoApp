<div align="center">

# My Tasks

**Aplikasi To-Do List sederhana dengan tampilan Burgundy Velvet yang elegan.**

Kelola tugas harian, tandai prioritas, dan pantau progres—semua tersimpan di perangkat Anda.

![React Native](https://img.shields.io/badge/React%20Native-0.88-6C4A5B?style=flat-square&logo=react)
![Expo](https://img.shields.io/badge/Expo-58-800020?style=flat-square&logo=expo)
![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS-2E7D5B?style=flat-square)

</div>

## Tampilan aplikasi

![Pratinjau antarmuka aplikasi My Tasks](assets/todoapp-preview.svg)

*Pratinjau ilustratif antarmuka. Tampilan di perangkat dapat sedikit berbeda mengikuti ukuran layar dan versi sistem operasi.*

## Fitur

- **Kelola tugas:** tambah, tandai selesai, edit dengan menahan kartu, dan hapus dengan konfirmasi.
- **Prioritas:** tandai tugas penting dengan bintang dan lihat jumlah prioritas yang masih aktif.
- **Pencarian dan filter:** cari judul tugas serta filter Semua, Belum selesai, atau Selesai.
- **Ringkasan progres:** pantau jumlah tugas dan progres penyelesaian melalui dashboard.
- **Hapus tugas selesai:** bersihkan beberapa tugas selesai sekaligus dengan konfirmasi.
- **Penyimpanan lokal:** data disimpan di perangkat menggunakan AsyncStorage dan tetap tersedia saat aplikasi dibuka kembali.
- **Antarmuka responsif:** input yang ramah keyboard, status bar khusus, dan gaya yang disesuaikan untuk Android.

## Teknologi

- React Native dan Expo SDK 58
- JavaScript
- AsyncStorage untuk penyimpanan lokal
- Komponen bawaan React Native; tidak ada paket ikon tambahan

## Menjalankan aplikasi

Pastikan Node.js dan npm sudah terpasang, lalu jalankan dari folder proyek:

```bash
npm install
npx expo start
```

Gunakan Expo Go atau emulator untuk membuka aplikasi. Pintasan platform yang tersedia:

```bash
npm run android
npm run ios
npm run web
```

## Membuat APK Android

Untuk membuat APK instalasi melalui EAS Build:

1. Pasang EAS CLI dan masuk ke akun Expo Anda.
2. Konfigurasikan profil build Android dengan `android.buildType` bernilai `apk` di `eas.json`.
3. Jalankan:

```bash
npx eas-cli@latest build --platform android --profile preview
```

Hasil build dapat diunduh dari tautan yang diberikan EAS setelah proses selesai. Build APK memerlukan konfigurasi EAS dan kredensial akun yang sesuai.

## Struktur proyek

```text
TodoApp/
├── App.js                    # Layar utama, state, interaksi, dan penyimpanan
├── theme.js                  # Design tokens warna
├── app.json                  # Konfigurasi Expo
├── package.json              # Dependensi dan perintah proyek
└── assets/
    └── todoapp-preview.svg   # Ilustrasi pratinjau untuk README
```

## Catatan data

Daftar tugas disimpan secara lokal dengan kunci `daftar-tugas`. Data tidak disinkronkan ke server atau perangkat lain. Menghapus data aplikasi dari pengaturan Android juga akan menghapus data lokal tersebut.
