# APK Android — KubusKita

KubusKita tersedia sebagai **file APK** yang bisa dibagikan ke siswa (WhatsApp, Google Drive, kabel USB) dan dipasang tanpa Play Store. Aplikasi berjalan **sepenuhnya offline** dalam *mode mandiri* ([architecture.md §9](architecture.md)): materi, 3D, latihan, dan tes ada di dalam APK; progres tersimpan di HP masing-masing.

| Hal | Nilai |
|---|---|
| File | `apk/KubusKita.apk` |
| Nama paket | `id.kubuskita.app` |
| Android minimal | 5.1 (API 22) |
| Pembungkus | Capacitor 6 (WebView Android) |
| Internet | Tidak perlu |
| Kode masuk | format `8A-XXXX`, mis. `8A-TEST` |

## Cara memasang di HP siswa
1. Kirim `KubusKita.apk` ke HP (WhatsApp/Drive/USB).
2. Ketuk file → bila muncul peringatan, pilih **Setelan → Izinkan dari sumber ini** → kembali → **Instal**.
3. Bila Play Protect bertanya, pilih **Tetap instal** (APK ini tidak dari Play Store, jadi peringatan itu wajar).
4. Buka ikon **KubusKita** → masuk dengan kode dari guru.

## Mengaktifkan Tutor AI
Salin `frontend/.env.android.example` menjadi `frontend/.env.android.local`, isi `VITE_AI_API_KEY`, lalu buat ulang APK. Tanpa kunci atau tanpa internet, tombol bantuan membuka petunjuk tertulis seperti biasa. Detail: [tutor-ai.md](tutor-ai.md).

## Membuat ulang APK setelah kode diubah
Klik dua kali **`buat-apk.bat`** di folder proyek. Hasil baru tersimpan di `apk/KubusKita.apk`.

Kebutuhan (sudah terpasang di laptop pengembang, di `%LOCALAPPDATA%\android-build`): Node.js, Java JDK 17 (Temurin), Android SDK (platform 34, build-tools 34). Langkah manual:
```bash
cd frontend
npm run build:android          # build web (tanpa service worker) + cap sync
cd android && gradlew assembleDebug
# hasil: android/app/build/outputs/apk/debug/app-debug.apk
```
Ikon & splash: `python scripts/make_android_assets.py` (jalankan ulang bila `android/` dibuat ulang).

## Catatan
- APK ini ditandatangani dengan **kunci debug**: cocok untuk dibagikan langsung ke siswa. Untuk Play Store perlu kunci rilis (`gradlew assembleRelease` + keystore) — belum diperlukan.
- Memperbarui aplikasi: pasang APK versi baru di atas yang lama; progres siswa tetap tersimpan (nama paket sama).
- Data penelitian tidak terkumpul ke server dalam mode mandiri. Bila nanti backend online, isi `VITE_API_BASE_URL` sebelum `npm run build:android`, dan tambahkan `capacitor://localhost,https://localhost` ke `CORS_ORIGINS` backend.
