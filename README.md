# FinansSmart

Aplikasi pengelola keuangan pribadi berbasis web — catat transaksi, atur anggaran, pantau tagihan rutin, dan capai target tabungan dalam satu dashboard modern.

**Live demo:** https://toharizalahmad.github.io/FinansSmart/

## ✨ Fitur

- **Dashboard** — total saldo semua akun, ringkasan bulanan + tren vs bulan lalu, rasio tabungan, grafik arus kas 6 bulan, pengeluaran per kategori, transaksi terbaru, tagihan mendatang, progres target.
- **Transaksi** — pemasukan, pengeluaran & **transfer antar akun**; cari, filter (periode, tipe, kategori, akun), urutkan, dikelompokkan per hari, **ekspor CSV**.
- **Akun & Dompet** — banyak akun (tunai, bank, e-wallet, dll.) dengan saldo otomatis dan riwayat per akun.
- **Anggaran** — batas bulanan per kategori, progres & peringatan (80% / terlampaui), saran batas harian.
- **Target Tabungan** — progres melingkar, tambah/tarik dana, saran nabung per bulan sampai tenggat.
- **Tagihan Rutin** — jadwal mingguan/bulanan/tahunan, catat sekali klik, lewati periode, notifikasi jatuh tempo.
- **Laporan** — rentang waktu (1/3/6/12 bulan atau kustom), grafik pemasukan vs pengeluaran, rincian kategori, pengeluaran terbesar, **ekspor CSV & cetak**.
- **Kategori kustom** dengan ikon & warna.
- **Pengaturan** — profil, tema gelap/terang, **backup & restore JSON**, muat data contoh / kosongkan data, hapus akun.
- Login/daftar lokal, **mode demo**, notifikasi, shortcut keyboard **`N`** untuk tambah transaksi, responsif penuh (desktop & HP).

> Semua data disimpan di `localStorage` browser — tidak ada server. Gunakan fitur backup untuk memindahkan data.

## 🚀 Teknologi

React 18 · Vite 5 · Recharts · Lucide Icons · CSS murni (variabel tema)

## 🛠️ Menjalankan secara lokal

Butuh [Node.js](https://nodejs.org/) 18+.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil di folder dist/
```

## 📁 Struktur

```
index.html
src/
  main.jsx, App.jsx, styles.css
  components/   (ui, forms, TxRow)
  views/        (Dashboard, Transactions, Accounts, Budgets, Goals, Recurring, Reports, Categories, Settings, AuthPage)
  lib/          (utils, finance, storage, seed, actions)
.github/workflows/deploy.yml   → build & deploy otomatis ke GitHub Pages
```

## 🔄 Update ke GitHub

Cukup:

```bash
git add .
git commit -m "pesan perubahan"
git push
```

Setiap push ke `main` otomatis di-build dan di-deploy ke GitHub Pages oleh GitHub Actions (tab **Actions** di repo untuk melihat statusnya).
