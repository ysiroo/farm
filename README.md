# AgriGrow Indonesia — GitHub Pages + GAS + Spreadsheet

## Struktur
```
index.html                  frontend (responsif HP & desktop)
config.js                   <-- tempel URL GAS di sini
api.js                      klien API ke GAS
assets/                     semua gambar komoditi (.webp)
backend-gas/Code.gs         backend Google Apps Script
.github/workflows/pages.yml deploy otomatis GitHub Pages
.nojekyll
```

## Langkah 1 — Backend GAS + Spreadsheet (5 menit)
1. Buka sheets.google.com, buat spreadsheet baru, beri nama `AgriGrow Database`.
2. Menu **Extensions > Apps Script**, hapus isi editor, paste seluruh isi `backend-gas/Code.gs`, simpan.
3. Pilih fungsi `setup`, klik **Run**, izinkan akses. Sheet `harga_pasar`, `lahan`,
   `artikel_tersimpan`, `chat`, `pengaturan`, `log` otomatis dibuat + harga acuan awal.
4. **Deploy > New deployment > Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy URL yang berakhiran `/exec`.
6. Tes di browser: `URL_EXEC?action=ping` harus keluar `{"ok":true,...}`
   dan `URL_EXEC?action=harga` keluar daftar harga JSON.

> Setiap mengubah Code.gs: Deploy > Manage deployments > Edit > Version: **New version**,
> kalau tidak, URL lama tetap menjalankan kode lama.

## Langkah 2 — Hubungkan frontend
config.js sudah terisi URL GAS dan lokasi default Glenmore, Banyuwangi (-8.435988, 114.216103). Ganti hanya bila deploy ulang.

## Langkah 3 — Hosting GitHub Pages
Cara A, tanpa git (paling mudah):
1. github.com > New repository, nama `agrigrow`, Public, Create.
2. **Add file > Upload files**, drag semua isi folder ini (termasuk folder `assets`
   dan `.github`), Commit.
3. **Settings > Pages > Source: GitHub Actions**.
4. Tunggu tab **Actions** hijau, situs live di
   `https://USERNAME.github.io/agrigrow/`

Cara B, pakai git:
```bash
cd agrigrow-github
git init && git add . && git commit -m "AgriGrow v1"
git branch -M main
git remote add origin https://github.com/USERNAME/agrigrow.git
git push -u origin main
```
Lalu Settings > Pages > Source: GitHub Actions.

## API
| Method | URL / action | Fungsi |
|---|---|---|
| GET | `?action=ping` | cek API hidup |
| GET | `?action=harga` | semua baris harga_pasar |
| GET | `?action=lahan` | semua lahan |
| GET | `?action=semua` | harga + lahan + artikel |
| POST | `update_harga` | tambah harga lokal |
| POST | `tambah_lahan` | tambah lahan |
| POST | `simpan_artikel` | simpan artikel |
| POST | `chat` | simpan pesan chat |
| POST | `hapus` | hapus baris by id + tabel |

POST dari frontend memakai `Content-Type: text/plain` supaya tidak kena CORS preflight GAS.

## Catatan penting
- GitHub Pages hanya hosting statis: tidak bisa menjalankan PHP/Node/database.
  Karena itu backend-nya GAS, databasenya Spreadsheet. Semua gratis.
- URL GAS bersifat publik (siapa pun yang tahu URL bisa menulis data).
  Untuk produksi tambahkan token rahasia di Code.gs dan validasi di doPost,
  atau batasi siapa yang boleh update harga.
- Spreadsheet cocok untuk ribuan baris. Kalau pengguna sudah banyak,
  pindah ke Supabase/Firebase, frontend tinggal ganti api.js.
- Cuaca memakai Open-Meteo (gratis, tanpa API key) + deteksi lokasi browser.
