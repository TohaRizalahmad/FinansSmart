# FinansSmart

Aplikasi web pengelola keuangan pribadi milik **Toha Rizal Ahmad**: catat pemasukan dan pengeluaran, atur anggaran, pantau tagihan rutin, dan capai target tabungan dalam satu dashboard.

🔗 **Live:** [toharizalahmad.github.io/FinansSmart](https://toharizalahmad.github.io/FinansSmart/)

![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-22B5BF?logo=chartdotjs&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/Hosted%20on-GitHub%20Pages-222?logo=github)

---

## ✨ Fitur

- **Multi-akun**: tunai, rekening bank, e-wallet, dan lainnya, dengan saldo yang dihitung otomatis.
- **Transaksi lengkap**: pemasukan, pengeluaran, dan transfer antar akun; bisa dicari, difilter, diurutkan, dan diekspor ke CSV.
- **Anggaran bulanan**: batas per kategori dengan peringatan saat mencapai 80% dan saat terlampaui.
- **Target tabungan**: progres per target, tambah/tarik dana, dan saran nabung per bulan sampai tenggat.
- **Tagihan rutin**: jadwal mingguan, bulanan, atau tahunan yang bisa dicatat sekali klik.
- **Laporan**: grafik pemasukan vs pengeluaran, rincian per kategori, ekspor CSV, dan cetak.
- **Backup & pulihkan**: seluruh data bisa diunduh dan dipulihkan lewat file JSON.
- **Tema gelap & terang**: pilihan tema disimpan di `localStorage`.
- **Mode demo**: coba aplikasi dengan data contoh 6 bulan tanpa perlu mendaftar.
- **Responsif**: nyaman dibuka di desktop maupun ponsel.

## 🗂️ Isi Halaman

| Halaman | Isi |
| --- | --- |
| **Masuk / Daftar** | Login, pendaftaran akun lokal, dan tombol mode demo |
| **Dashboard** | Total saldo, ringkasan bulan berjalan, grafik arus kas 6 bulan, pengeluaran per kategori, transaksi terbaru, tagihan mendatang |
| **Transaksi** | Daftar transaksi per hari dengan pencarian, filter, dan ekspor CSV |
| **Akun & Dompet** | Kartu saldo tiap akun dan riwayat transaksinya |
| **Anggaran** | Batas pengeluaran per kategori dan sisa anggaran per hari |
| **Target Tabungan** | Progres tiap target dan pengelolaan dana |
| **Tagihan Rutin** | Jadwal transaksi berulang beserta jatuh temponya |
| **Laporan** | Analisis per periode (1, 3, 6, 12 bulan, atau kustom) |
| **Kategori** | Kategori pemasukan & pengeluaran dengan ikon dan warna sendiri |
| **Pengaturan** | Profil, tema, backup/pulihkan data, dan hapus akun |

> Semua data disimpan di `localStorage` browser, tanpa server. Gunakan fitur backup untuk memindahkan data ke perangkat lain.

## 📁 Struktur Folder

```
FinansSmart/
├── index.html
├── public/              # Favicon
├── src/
│   ├── main.jsx         # Titik masuk aplikasi
│   ├── App.jsx          # Layout, navigasi, dan state utama
│   ├── styles.css       # Seluruh tampilan & tema
│   ├── components/      # Komponen UI, form, dan baris transaksi
│   ├── views/           # Halaman: Dashboard, Transaksi, Anggaran, dll.
│   └── lib/             # Format angka/tanggal, perhitungan, penyimpanan, data contoh
├── .github/workflows/   # Build & deploy otomatis ke GitHub Pages
└── README.md
```

## 🛠️ Menjalankan Secara Lokal

Butuh [Node.js](https://nodejs.org/) versi 18 ke atas.

```bash
git clone https://github.com/TohaRizalahmad/FinansSmart.git
cd FinansSmart
npm install
npm run dev
```

kemudian buka `http://localhost:5173`. Untuk membuat versi produksi, jalankan `npm run build` (hasilnya ada di folder `dist/`).

## 🌐 Deploy

Website ini di-hosting dengan **GitHub Pages** lewat GitHub Actions. Setiap push ke `main` otomatis di-build dan memperbarui versi live:

```bash
git add .
git commit -m "pesan perubahan"
git push
```

Status deploy bisa dilihat di tab **Actions** pada repositori.

## 📬 Kontak

- Instagram: [@toha.rizalahmad_](https://www.instagram.com/toha.rizalahmad_)
- Threads: [@toha.rizalahmad_](https://www.threads.com/@toha.rizalahmad_)
- TikTok: [@toha.rizalahmad_](https://tiktok.com/@toha.rizalahmad_)

---

© Toha Rizal Ahmad. Hak cipta dilindungi.
