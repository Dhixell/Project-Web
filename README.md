# DapurKita — Manajemen Dapur dan Patungan Anak Kontrakan

Website front-end sederhana menggunakan **HTML, CSS, dan JavaScript murni** untuk memenuhi latihan Tahap 2 PJBL: perancangan UI, HTML semantik, responsive web design, DOM, dan event handling.

## Cara menjalankan di VS Code

1. Ekstrak folder `manajemen-dapur-patungan`.
2. Buka folder tersebut melalui VS Code (`File > Open Folder`).
3. Buka `index.html`.
4. Jalankan dengan ekstensi **Live Server** (klik kanan `index.html` → `Open with Live Server`), atau buka langsung `index.html` di browser.
5. Tidak memerlukan `npm install`, framework, database, atau server backend.

## Fitur yang tersedia

- Dashboard ringkasan stok, jadwal, penghuni, dan pengeluaran.
- Stok makanan: tambah bahan, cari, filter kondisi, tambah jumlah (+1), dan hapus.
- Jadwal memasak: tambah jadwal dan hapus jadwal.
- Tugas dapur: tambah tugas, tandai selesai/belum, dan hapus.
- Patungan: catat transaksi, hapus transaksi, hitung total, dan pembagian rata untuk empat penghuni.
- Data disimpan di `localStorage` browser sehingga tetap ada saat halaman dimuat ulang pada browser yang sama.

## Struktur file

```text
manajemen-dapur-patungan/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Struktur informasi / navigasi

- Dashboard
- Stok makanan
- Jadwal memasak
- Tugas dapur
- Patungan

## Implementasi HTML semantik

Dokumen menggunakan `header`, `nav`, `main`, `section`, `article`, `footer`, `form`, `label`, `table`, serta atribut aksesibilitas seperti `aria-label` dan `role`.

## Responsive web design

CSS menggunakan CSS Grid, Flexbox, dan media queries pada breakpoint 1100px, 760px, dan 390px. Uji pada lebar desktop dan smartphone.

## Interaktivitas DOM dan event handling

- `click`: navigasi, membuka/menutup modal, tambah/hapus data.
- `submit`: validasi dan penyimpanan formulir.
- `input`: pencarian bahan makanan.
- `change`: filter stok dan status tugas.
- `localStorage`: menyimpan data di browser.

## Checklist Tahap 2

- [x] Wireframe/mockup awal: susunan dashboard, kartu statistik, navigasi, tabel, formulir, dan modal tercermin pada UI.
- [x] HTML semantik: struktur halaman memakai elemen semantik.
- [x] CSS responsif: layout menyesuaikan desktop dan mobile.
- [x] Interaktivitas DOM: CRUD sederhana, pencarian, filter, checkbox, modal, dan kalkulasi.
- [ ] Hasil uji UI: lakukan langkah uji berikut, lalu ambil screenshot browser sebagai bukti.

## Skenario uji UI (lakukan dan dokumentasikan)

1. Buka Dashboard dan pastikan ringkasan tampil.
2. Buka Stok makanan → Tambah bahan → isi nama, kategori, jumlah, satuan → Simpan. Pastikan bahan muncul di tabel.
3. Cari bahan melalui kolom pencarian dan coba filter “Hampir habis”.
4. Tekan `+1` pada salah satu bahan. Pastikan jumlah bertambah.
5. Buka Jadwal memasak → Tambah jadwal → simpan. Pastikan kartu jadwal muncul.
6. Buka Tugas dapur → tandai salah satu tugas selesai. Pastikan status berubah.
7. Buka Patungan → Catat pengeluaran. Pastikan total dan pembagian per orang berubah.
8. Muat ulang browser. Pastikan data yang ditambahkan tetap tersimpan.
9. Uji tampilan pada lebar desktop dan smartphone (gunakan DevTools → Toggle device toolbar).

**Bukti yang disarankan untuk proposal:** screenshot Dashboard desktop, Stok makanan setelah menambah bahan, Patungan setelah mencatat transaksi, dan tampilan mobile. Jangan tandai “Hasil uji UI” sebelum langkah pengujian benar-benar dilakukan.

## Batasan prototipe

Ini adalah prototipe front-end untuk demonstrasi pembelajaran. Data disimpan secara lokal pada browser, belum tersinkron antarperangkat, belum memiliki autentikasi, database server, atau hak akses admin/penghuni yang sesungguhnya. Angka dan data awal merupakan data contoh dan dapat diubah.
