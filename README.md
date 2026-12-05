# RIZZ.TT — TikTok Downloader

Downloader TikTok dengan tampilan Neo Brutalism kuning, putih, dan hitam. Provider dapat dipilih dari UI: YanzAPI atau TikWM.

## Pasang API key YanzAPI di JavaScript
1. Buka `app.js`.
2. Cari baris:
   `const YANZ_API_KEY = "PASTE_YANZ_API_KEY_HERE";`
3. Ganti teks `PASTE_YANZ_API_KEY_HERE` dengan API key YanzAPI BARU milikmu.
4. Simpan, lalu deploy ulang ke Vercel.

Tidak perlu mengatur Environment Variables Vercel untuk YanzAPI. Request YanzAPI tetap melewati fungsi backend `/api/download` agar browser tidak perlu menghubungi domain YanzAPI secara langsung.

**Penting:** karena key disimpan di `app.js`, pengunjung dapat melihatnya dari source website/Developer Tools. Gunakan key khusus dengan kuota terbatas dan pantau pemakaiannya. Jangan gunakan kembali key yang pernah dibagikan di chat; rotasi/ganti key tersebut.

## Deploy ke Vercel
1. Upload folder proyek ini ke repository GitHub.
2. Import repository ke Vercel.
3. Deploy. Tidak perlu menambahkan Environment Variables.
4. Setelah mengisi key di `app.js`, deploy ulang.

## API yang digunakan
- YanzAPI: `GET https://www.yanzapi.my.id/api/downloader/tiktok?url=...&apikey=...`
- TikWM: `POST https://www.tikwm.com/api/` dengan form fields `url` dan `hd=1`.

## Fitur
- Video: menampilkan opsi kualitas dari `result.media[]` jika disediakan provider.
- Audio: menggunakan `result.audio` atau item `type=audio`.
- Foto slideshow: menggunakan `result.images[]`.
- Thumbnail dan foto profil kreator: menggunakan `result.thumbnail` dan `result.author_avatar`.
- Statistik konten jika tersedia.
- Salin judul/caption jika tersedia.

Catatan:
- Foto profil yang tersedia adalah avatar yang dikembalikan endpoint downloader, bukan pencarian profil bebas berdasarkan username.
- Unduhan dibuka dari URL CDN asli. Perilaku penyimpanan dapat berbeda antar-browser/CDN.
- Kualitas mengikuti data provider; aplikasi tidak mengubah resolusi media.

Gunakan hanya untuk konten yang kamu miliki atau punya izin untuk mengunduh dan menggunakannya.
