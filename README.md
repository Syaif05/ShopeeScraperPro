# 🛍️ Shopee Affiliate Scraper Pro (V4)

**Shopee Affiliate Scraper Pro** adalah ekstensi browser berbasis Chrome (Manifest V3) yang dirancang untuk mengambil data produk dari dashboard Shopee Affiliate atau halaman pencarian Shopee secara otomatis.

Tools ini dikembangkan untuk mempermudah Affiliate Marketer dalam melakukan riset produk, menghitung potensi komisi secara otomatis, dan mengekspor data ke format CSV atau Dashboard HTML interaktif.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-4.0.0-green.svg)
![Manifest](https://img.shields.io/badge/manifest-v3-orange.svg)

---

## ✨ Fitur Utama

1.  **Modern UI/UX (Blue Theme):**
    * Menggunakan **Shadow DOM** untuk isolasi style agar tidak bentrok dengan CSS Shopee.
    * **Smart Floating Toggle:** Tombol melayang yang tidak mengganggu tampilan web asli.
    * **Draggable & Resizable Modal:** Jendela preview data bisa digeser dan diubah ukurannya.

2.  **Core Scraping Engine:**
    * **Auto-Scroll System:** Otomatis scroll ke bawah untuk memicu *Lazy Load* gambar Shopee.
    * **Grid Detection:** Algoritma cerdas yang otomatis mendeteksi elemen container produk.
    * **Anti-Bot Human Mimic:** Jeda acak dan interaksi natural untuk menghindari deteksi bot.
    * **Pagination Support:** Navigasi otomatis ke halaman berikutnya dengan validasi perubahan konten.

3.  **Data Processing:**
    * **Smart Price Parsing:** Regex canggih untuk memisahkan harga dari teks sampah (support format `Rp. 10.000` hingga `10RB`).
    * **Commission Calculator:** Otomatis menghitung `(Harga x %Komisi)` untuk estimasi pendapatan.
    * **Sold Count Normalizer:** Mengkonversi "10RB Terjual" menjadi angka integer `10000` untuk keperluan sorting.

4.  **Export & Reporting:**
    * **CSV Export:** Format standar dengan *BOM Header* (kompatibel dengan Microsoft Excel).
    * **Ultimate HTML Dashboard:** File HTML mandiri (Single File App) yang berisi fitur Sorting, Filtering, Searching, dan Pagination tanpa perlu koneksi internet.

---

## 📂 Struktur Project

Struktur kode dirancang modular menggunakan Vanilla JS (ES6+).

ShopeeScraperPro/ ├── manifest.json # Konfigurasi ekstensi (Permissions, Host, Resources) ├── content.js # Logic utama (UI Generation, Scraping Engine, Export) ├── style.css # Styling CSS (Glassmorphism & Layout, disuntikkan ke Shadow DOM) ├── icons/ # (Opsional) Ikon ekstensi └── README.md # Dokumentasi ini


### Penjelasan Teknis (`content.js`)

Untuk AI atau Developer yang ingin membedah kode:

1.  **Class `ShopeeScraper`**: Menggunakan pola *Singleton Class* untuk mengelola state aplikasi (`isScraping`, `scrapedData`, `selectors`).
2.  **Shadow DOM Injection**: Semua UI disuntikkan ke dalam `host.attachShadow({ mode: 'open' })` untuk enkapsulasi total.
3.  **Selector Engine**:
    * `activateSelectorMode(type)`: Mengaktifkan overlay transparan untuk menangkap klik pengguna.
    * `detectProductContainer(target)`: Menggunakan *heuristik traversing* (mencari parent dengan siblings serupa) untuk menemukan pola Grid Produk secara otomatis.
4.  **Extraction Logic (`extractData`)**:
    * Menggunakan `Map` berdasarkan URL produk untuk mencegah duplikasi data.
    * Menggunakan **Regex** ketat: `match(/Rp\s?([0-9]{1,3}(?:\.[0-9]{3})*)/)` untuk harga guna menghindari kesalahan parsing pada deskripsi produk yang panjang.

---

## 🚀 Cara Instalasi

1.  **Clone/Download** repository ini.
2.  Buka Google Chrome dan ketik `chrome://extensions/` di address bar.
3.  Aktifkan **Developer mode** (pojok kanan atas).
4.  Klik tombol **Load unpacked**.
5.  Pilih folder `ShopeeScraperPro` yang sudah di-download.
6.  Buka halaman [Shopee](https://shopee.co.id) atau Dashboard Affiliate.
7.  Klik tombol bulat berlogo **"S"** di pojok kanan bawah layar.

---

## 📖 Cara Penggunaan

### 1. Konfigurasi Selektor (Wajib di Awal)
* Klik tombol **"🎯 Set Produk"**.
* Arahkan mouse ke salah satu kartu produk di website Shopee (sampai kotak merah/hijau muncul), lalu klik. Script akan otomatis mendeteksi semua produk sejenis.
* (Opsional) Jika ingin mengambil banyak halaman, klik **"➡️ Set Next"**, lalu klik tombol navigasi "Next" atau ">" di website Shopee.

### 2. Memulai Scraping
* Klik tombol **"▶ Start"**.
* Biarkan bot bekerja. Bot akan scroll otomatis dan pindah halaman.
* Anda bisa melihat *Live Preview* di tabel kecil pada sidebar.
* Klik **"⏸ Pause"** jika ingin menjeda, atau **"⏹ Stop"** untuk selesai.

### 3. Export Data
* Klik **"👁️ Preview & Download"**.
* Jendela popup akan muncul (bisa di-resize).
* Pilih **Download CSV** untuk data mentah.
* Pilih **Download Ultimate HTML** untuk laporan visual yang canggih.

---

## ⚠️ Disclaimer

Tools ini dibuat untuk tujuan edukasi dan produktivitas pribadi. Penggunaan tools scraping harus mematuhi **Terms of Service** dari website target. Pengembang tidak bertanggung jawab atas penyalahgunaan tools ini.

---

## 🤝 Kontribusi

Pull requests dipersilakan. Untuk perubahan besar, harap buka issue terlebih dahulu untuk mendiskusikan apa yang ingin Anda ubah.

1.  Fork project ini
2.  Buat feature branch (`git checkout -b fitur-keren`)
3.  Commit perubahan (`git commit -m 'Menambahkan fitur keren'`)
4.  Push ke branch (`git push origin fitur-keren`)
5.  Buka Pull Request