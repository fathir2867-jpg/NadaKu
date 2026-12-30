# NadaKu — Musik Indonesia yang aman untuk kontenmu

Final Project Perancangan Interaksi 2026 Ganjil · Kelompok "SOPIR MBG"

Website satu halaman (HTML, CSS, JavaScript murni) tanpa database dan tanpa server khusus.
NadaKu **tidak menyimpan file lagu**: pratinjau diputar dari sumber resmi, dan tombol unduh
membuka halaman resmi musisi/perekam.

## Alur
Home → Cari musik (pilih genre: Pop, Dangdut, Tradisional) → Kebutuhan pakai (YouTube, TikTok/Reels,
Live streaming, Tugas kuliah) → Daftar lagu → Detail lagu (pratinjau, label, aturan boleh/tidak)
→ Salin kredit 1 klik → Unduh dari situs resmi.

## Sumber lagu (29 lagu, semua karya/rekaman Indonesia)
| Genre | Jumlah | Sumber | Lisensi |
|---|---|---|---|
| Pop | 12 | Yes No Wave Music (Frau, White Shoes & The Couples Company, The Upstairs, Dialita) | CC BY-NC 4.0 |
| Dangdut | 7 | Yes No Wave Music (Barakatak, Y-DRA) | CC BY-NC 4.0 |
| Tradisional | 10 | Freesound (RTB45, thedialogueproject) + Yes No Wave (Raja Kirik, Sandikala Ensemble, Rani Jambak) | CC0 / CC BY 4.0 / CC BY-NC 4.0 |

- Yes No Wave Music: semua rilisan CC BY-NC 4.0 (https://yesnowave.com/about). Pratinjau memakai
  file MP3 resmi di Archive.org; tombol unduh → halaman rilis di yesnowave.com.
- Freesound: pratinjau memakai pemutar resmi Freesound (iframe); tombol unduh → halaman rekaman di freesound.org.

Label: 🟢 Bebas dipakai (CC0) · 🟡 Wajib tulis kredit (CC BY) · 🔴 Bukan untuk monetisasi (CC BY-NC).
Lagu berlabel merah tidak disembunyikan; saat memilih kebutuhan yang dimonetisasi, lagu itu diberi tanda.

## Struktur folder
```
index.html        kerangka halaman, navbar, footer
style.css         tampilan (palet crimson/coral/blush, mode gelap)
app.js            router (#/...), halaman, pemutar, salin kredit
data/songs.js     data 29 lagu (judul, artis, album, genre, lisensi, link resmi, link pratinjau)
assets/favicon.svg
```

## Menjalankan
- Buka `index.html` langsung di browser, atau
- `python -m http.server` di folder ini lalu buka http://localhost:8000

Pratinjau butuh koneksi internet (diputar dari archive.org dan freesound.org).

## Deploy (Vercel / Netlify / GitHub Pages)
Upload isi folder ini apa adanya (tidak perlu build). Contoh Vercel: import repo → Framework "Other" → Deploy.

## Menambah lagu
Tambahkan objek baru di `data/songs.js` dengan format yang sama. Pastikan lisensinya dicek di halaman resmi.

## Kurasi per kebutuhan pakai
Setiap lagu di `data/songs.js` punya kolom `cocok` (yt, tiktok, live, tugas). Daftar lagu hanya menampilkan lagu yang cocok dengan pilihan pengguna:
- **YouTube**: lagu latar untuk vlog dan video panjang.
- **TikTok / Reels**: tempo cepat atau ketukan jelas.
- **Live streaming**: musik latar yang tenang atau panjang.
- **Tugas kuliah**: musik tenang atau yang punya cerita budaya dan sejarah.

## Bootstrap 5.3.3
Disimpan lokal di `assets/vendor/` (tetap jalan tanpa internet). Komponen yang dipakai: Tooltip (label lisensi), Nav pills + Badge (saring lagu), Modal (arti lisensi), Accordion (FAQ di Cara pakai), Toast (notifikasi).

## Daerah asal lagu (kolom `daerah`)
| Musisi / rekaman | Daerah |
|---|---|
| Frau, Y-DRA, Raja Kirik, Sandikala Ensemble | DI Yogyakarta |
| White Shoes & The Couples Company, The Upstairs, Dialita | DKI Jakarta |
| Barakatak | Jawa Barat (Bandung) |
| Rani Jambak | Sumatera Barat (bunyi Minangkabau) |
| RTB45 – Javanese Angklung Music | Jawa Tengah (dekat Borobudur, Magelang) |
| RTB45 – Javanese Court Gamelan 2 | DI Yogyakarta |
| RTB45 – Angklung (xylophone) Bali, thedialogueproject – Bali Xylophone 2 | Bali |
