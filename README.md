# RIZZ — TikTok & Anime

## Deploy ke Vercel
1. Upload semua isi folder ini ke root repository GitHub.
2. Pastikan `api/anime.js` dan `api/download.js` berada di folder `api/`.
3. Buka `app.js`, ganti `PASTE_YANZ_API_KEY_HERE` dengan API key baru.
4. Import repository ke Vercel lalu deploy.

## Fitur
- Neo Brutalism yellow / white / black UI.
- TikTok API provider switch (YanzAPI / TikWM).
- Anime latest, search, detail, episode, embed player dan My List.
- Bottom navigation responsive.

## Catatan endpoint
Kode memakai `GET https://www.yanzapi.my.id/api/anime/latest` untuk anime terbaru karena endpoint latest tidak dicantumkan secara eksplisit pada spesifikasi yang diberikan. Jika nama endpoint provider berbeda, ubah `routes.latest` di `api/anime.js`.

API key yang ditaruh di `app.js` dapat dilihat pengunjung situs. Gunakan key khusus dengan kuota terbatas dan rotasi jika terekspos. Pastikan penggunaan konten mengikuti hak distribusi dan ketentuan sumber.
