# FRONTEND & UI/UX MASTER BRIEF — WEBSITE AGENSI & JUAL BELI RUMAH

## 1. Peran, Tujuan & Batasan Fase
Bangun aplikasi frontend lengkap (production-grade UI, responsif mobile & desktop) untuk **website company profile + katalog listing rumah** milik konsultan/agen properti pribadi (untuk publik) sekaligus **dashboard admin operasional** (untuk pemilik/Papa).

Batasan fase ini:
- **Fokus frontend & alur UX terlebih dahulu.** Belum perlu menghubungkan live Supabase atau FastAPI.
- Pisahkan semua data dummy di `src/data/mock/` dan bungkus dengan fungsi asynchronous di `src/services/` menggunakan validasi **Zod**, sehingga nanti bisa langsung diganti ke Supabase & FastAPI tanpa merombak komponen UI.
- Gunakan satu file konfigurasi terpusat `src/config/site.ts` untuk nama brand agensi, tagline, nomor WhatsApp tujuan (format `628...`), area layanan utama, jam operasional, dan email kontak. Isi dengan nilai realistis siap pakai (bukan tanda kurung placeholder) agar tampilan langsung utuh.
- Seluruh teks UI wajib menggunakan **Bahasa Indonesia yang natural, sopan, lugas, dan ramah orang awam**. Hindari istilah teknis/startup seperti *CRUD, pipeline, ingestion, lifecycle, webhook, lead funnel, DSR API* di layar yang dilihat pembeli atau Papa.

---

## 2. Tech Stack Wajib
Bekerja di dalam folder `web/` (struktur siap digabung dengan folder `ai/` FastAPI dan `supabase/` nanti):
- **Framework:** Next.js (App Router) + React + TypeScript (`strict: true`)
- **Styling & UI:** Tailwind CSS + `shadcn/ui` + `lucide-react`
- **State & Data Fetching:** TanStack Query (untuk katalog interaktif & seluruh dashboard admin)
- **Form & Validasi:** React Hook Form + **Zod**
- **Peta Publik:** Leaflet + OpenStreetMap (`dynamic import` dengan `ssr: false`) — **hanya untuk menampilkan radius area umum**, bukan titik rumah persis
- **Grafik/Metrik Ringan (opsional di admin):** kartu statistik bersih dan progress bar HTML/Tailwind (tidak perlu chart rumit)

---

## 3. Target Pengguna & Sistem Desain (Modern, Clean, Ramah Usia Produktif)
Target utama:
- **Pembeli:** Orang dewasa usia produktif bekerja (25–45 tahun) yang sibuk, mengakses mayoritas dari HP maupun laptop kerja, butuh informasi transparan cepat (harga, surat, akses jalan, cicilan KPR) tanpa gangguan banner norak.
- **Admin (Papa):** Pengguna non-teknis yang butuh huruf mudah dibaca, jarak klik lega, tombol aksi utama yang jelas di satu pandangan, serta alur kerja langkah demi langkah yang meminimalkan salah klik.

Arah visual: **Editorial Calm / Warm Minimalist** (tenang, terpercaya, lega, kontras tinggi):
- **Palet Warna:**
  - Kanvas utama: `#F7F5F0` (warm alabaster)
  - Permukaan kartu & modal: `#FFFFFF` dengan border tipis `#E6E2D8`
  - Permukaan sekunder / badge lembut: `#EFECE6`
  - Teks utama: `#1F2421` (deep charcoal, kontras tinggi)
  - Teks sekunder: `#5C635E`
  - Aksen primer (CTA utama, terverifikasi, tombol aktif): `#2F5D50` (forest green) dengan hover `#244A40`
  - Aksen sekunder (sorotan harga/fitur penting): `#C47A4B` (muted terracotta)
  - Badge status Nego / Menunggu / Perlu Dicek: `#D99B26` (warm amber) dengan latar lembut `#FBF3E0`
  - Status Terjual / Arsip: `#6B726D` dengan latar `#ECEEEB`
  - Peringatan / Hapus / Kurang Cocok: `#B84A39` dengan latar `#FCEEEB`
- **Tipografi:**
  - Font utama (UI, navigasi, spesifikasi, form, tabel admin): **Plus Jakarta Sans**
  - Font headline hero (sentuhan editorial tenang): **Fraunces** (khusus `h1` & judul bagian utama di company profile)
  - Wajib aktifkan `tabular-nums` pada **semua** angka harga, luas tanah/bangunan, daya listrik, kalkulator KPR, dan nominal komisi.
  - Ukuran font nyaman dibaca dewasa bekerja: body minimal `15px–16px`, label form admin minimal `14px`, tinggi input & tombol utama minimal `44px`.
- **Aturan Layout & Interaksi:**
  - Tidak ada banner promo berkedip, popup memaksa, atau teks berdempetan.
  - Kartu properti katalog maksimal memuat **4 informasi inti**: Foto rasio `4:3` + 1 badge status, Harga & label (Nego/Nett), Nama/Area Kecamatan, serta ringkasan `LT / LB / KT / KM`.
  - Hover foto halus (`scale 1.03`, `250ms`), transisi tab/drawer ringan, skeleton loading saat filter berubah.
  - Di tampilan mobile halaman detail rumah: sediakan **sticky bottom bar** berisi harga ringkas dan tombol **Tanya via WhatsApp / Atur Survei**.

---

## 4. Aturan Privasi Data (Wajib Dipisahkan di Frontend)
Buat dua skema/tipe yang terpisah secara tegas:
1. `PublicProperty` (dipakai seluruh halaman publik):
   - Hanya boleh memuat foto (tampilan diberi tanda air/watermark visual tipis), judul, deskripsi, harga tayang, label nego/nett, area/kecamatan, koordinat **titik tengah area (radius ~500m)**, spesifikasi bangunan, legalitas (`SHM`/`HGB`/`AJB`, `PBG`/`IMB`), listrik, sumber air, akses jalan, riwayat perubahan harga umum, status publik (`Tersedia`, `Sedang Nego`, `Terjual`).
   - **Dilarang keras** merender atau menyimpan data kontak owner, nama owner, URL Google Maps `shareloc` presisi, catatan harga nett owner, maupun nominal komisi di halaman/state publik.
2. `AdminPropertyRecord` (hanya dipakai di route `/admin/*`):
   - Memuat seluruh data publik **ditambah** data privat: `ownerName`, `ownerPhone`, `exactMapsUrl` (`shareloc` asli), `netPrice`, `commissionAgreement`, `internalNotes`, dan status operasional penuh.

---

## 5. Status Properti (Satu Sumber Kebenaran)
Gunakan enum internal dan tampilkan label Bahasa Indonesia ramah di UI:
- `DRAFT` → **"Draf (Belum Tayang)"**
- `AVAILABLE` → **"Tersedia"**
- `SURVEY_BOOKED` → **"Ada Jadwal Survei"**
- `NEGOTIATION` → **"Sedang Nego"**
- `DP_BOOKING` → **"Sudah DP / Booking"**
- `KPR_PROCESS` → **"Proses KPR"**
- `CASH_PROCESS` → **"Proses Cash"**
- `SOLD` → **"Terjual"**
- `ARCHIVED` → **"Diarsipkan"**

Catatan untuk tampilan publik: unit `SOLD` tetap bisa muncul di bagian portofolio dengan label **Terjual** (tanpa harga deal asli & tanpa kontak owner). Unit `DRAFT` dan `ARCHIVED` tidak pernah muncul di halaman publik.

---

## 6. Struktur & Alur Halaman Publik (Company Profile + Katalog)

### A. Navbar & Footer Bersih
- Navbar sticky tipis: Logo/Nama Brand di kiri; menu tengah maks 4 item (`Beranda`, `Cari Rumah`, `Titip Cari`, `Cara Kerja`); 1 tombol kanan (`Hubungi WA`). Footer rapi berisi info layanan, tautan cepat area populer, ringkasan jam kerja, disclaimer bahwa kalkulator KPR bersifat simulasi, dan tautan kecil `Masuk Admin` di pojok bawah.

### B. `/` — Beranda (Company Profile + Pintu Masuk Listing)
Urutan section mengalir alami:
1. **Hero Section:** Headline editorial tenang tentang memilih rumah dengan informasi jujur & proses terarah, 1 subheadline singkat, dan **Kotak Pencarian Cepat** (Area/Kecamatan, Rentang Harga, Jenis Sertifikat/Tipe Projek + tombol `Lihat Rumah`). Samping kanan menampilkan 1 foto hunian pilihan beresolusi bersih.
2. **Angka Kepercayaan Singkat:** 3–4 metrik tenang (contoh: `Unit Siap Huni`, `Transaksi Selesai`, `Rata-rata Waktu Survei`, `Pendampingan Cash & KPR`).
3. **Pilihan Rumah Terbaru:** Grid 3 atau 6 kartu rumah `Tersedia` + tombol `Lihat Semua Listing`.
4. **Cara Kerja Pembelian (4 Langkah Sederhana):** (1) Pilih atau ceritakan kriteria rumah → (2) Jadwalkan survei via WhatsApp & terima lokasi → (3) Jika kurang cocok, kami bantu carikan alternatif mirip → (4) Pendampingan negosiasi, Cash/KPR, hingga serah terima kunci.
5. **Profil Singkat & Komitmen Transparansi:** Mengapa membeli lewat kami — unit sudah dikonfirmasi langsung ke pemilik, surat & akses jalan dicek di awal, dan pendampingan penuh saat survei hingga akad.
6. **Portofolio Unit Terjual:** Grid kecil 3 unit berstatus `Terjual` (tanpa detail privat) sebagai bukti kredibilitas.
7. **FAQ Ringkas:** 4–5 pertanyaan umum orang dewasa pekerja (alur KPR, biaya di luar harga rumah, cara atur survei akhir pekan, kapan shareloc diberikan).
8. **CTA Akhir:** Ajakan isi form **Titip Cari Rumah** jika belum menemukan yang cocok, atau chat WhatsApp langsung.

### C. `/rumah` — Katalog Listing & Peta Radius
- **Header Ringkas + Search Bar & Quick Chips:** Range harga (`< 500 jt`, `500–800 jt`, `800 jt–1,5 M`, `> 1,5 M`), akses jalan (`2 Mobil`, `1 Mobil`), sertifikat (`SHM`, `HGB`), status (`Tersedia`, `Tampilkan Terjual`).
- **Filter Lanjutan (Drawer/Collapsible):** Kecamatan, minimal LT/LB, jumlah kamar tidur/mandi, daya listrik, jenis projek (Baru / Second), bebas banjir, arah hadap, sumber air (PDAM / Sumur).
- **Layout Desktop Split-View (Toggle List / Split Map):** Kiri daftar kartu properti + sorting (`Terbaru`, `Harga Terendah`, `Harga Tertinggi`, `Luas Tanah`); kanan peta Leaflet menampilkan lingkaran **radius area umum** (bukan pin alamat asli). Di mobile, tombol floating untuk beralih antara `Daftar` dan `Peta`.
- **Fitur Bandingkan (Compare):** Checkbox `Bandingkan` pada tiap kartu (maks 3 rumah), membuka drawer/panel perbandingan berdampingan (Harga, LT/LB, Surat, Listrik, Arah Hadap, Akses Jalan).
- **Empty State Cerdas:** Jika filter tidak menghasilkan unit, langsung tampilkan tombol `Titip Kriteria Ini` menuju `/request` (prefill filter terakhir) dan 3 rekomendasi alternatif terdekat.

### D. `/rumah/[slug]` — Detail Properti & Kalkulator KPR
- **Galeri Foto Bersih:** Foto utama + thumbnail strip + lightbox modal, dilengkapi badge status & label tanggal `Terakhir dicek`.
- **Ringkasan Utama & Kartu Spesifikasi Jujur:** Grid rapi untuk LT, LB, Dimensi Bangunan, KT/KM, Interior/Furnish, Jenis Projek, Daya Listrik, Sumber Air, Lebar Akses Jalan, Riwayat Banjir, Arah Hadap, Sertifikat (`SHM`/`HGB`/`AJB`), Izin Bangunan (`PBG`/`IMB`), dan label `Nego`/`Nett`.
- **Peta Radius Area & Jarak Umum:** Lingkaran area Leaflet + keterangan *"Titik lokasi tepat (shareloc Google Maps) dikirim via WhatsApp setelah jadwal survei dikonfirmasi"*.
- **Kalkulator KPR & Estimasi Biaya Awal (Jujur & Interaktif):**
  - Input: Harga Rumah (otomatis terisi), DP (preset `10%`, `20%`, `30%` atau slider), Tenor (`5–25 tahun`), Bunga Promo (tahun awal) & Bunga Estimasi Floating.
  - Output jelas: Estimasi cicilan masa promo vs setelah floating, serta rincian kasar biaya tambahan pembeli (estimasi BPHTB, AJB/Notaris, biaya bank) disertai catatan kecil *"Angka simulasi, perhitungan final mengikuti bank & notaris"*.
  - Toggle ringan **"Cek Kesiapan Cicilan"**: input penghasilan bulanan & cicilan lain (hanya dihitung di browser, tidak disimpan) untuk memberi indikator `Aman` / `Perlu Disesuaikan` (batas aman ±30–35% penghasilan).
- **Kartu Aksi (Sticky di Desktop / Bottom Bar di Mobile):**
  - Tombol utama **`Atur Jadwal Survei (WhatsApp)`** → membuka `https://wa.me/...` dengan pesan otomatis berisi Kode Unit, Judul, Harga, dan Link.
  - Tombol sekunder **`Kurang Cocok? Lihat Rumah Mirip`** → langsung membuka panel rekomendasi alternatif di bawahnya dengan pilihan alasan cepat (Harga terlalu tinggi, Kamar kurang, Ingin area lain).
  - Catatan ringkas alur setelah klik WA: *Konfirmasi jadwal → Terima Shareloc → Survei → Nego/Cash/KPR*.
- **Rumah Lain yang Mirip:** 3 kartu properti serupa berdasarkan logika mock scoring (range harga ±20%, area sekitar, jumlah kamar).

### E. `/request` — Form Titip Cari Rumah (Buyer Request)
- Form singkat, tidak mengintimidasi (bisa diisi 1 menit): Nama, Nomor WA, Area Diinginkan (multi-pilih), Rentang Budget, Minimal Kamar Tidur, Skema Bayar (`Cash` / `KPR` / `Belum Yakin`), Catatan Khusus (misal: akses 2 mobil, bebas banjir).
- Setelah submit: tampilkan kartu konfirmasi ramah + tombol opsional kirim ringkasan ke WA + pratinjau rumah yang langsung cocok dari katalog saat ini.

### F. `/area/[kecamatan]` — Halaman Koleksi Area (Siap Programmatic SEO)
- Menampilkan judul area, deskripsi singkat karakter hunian area tersebut, ringkasan kisaran harga rata-rata dari data mock, daftar unit `Tersedia` di area itu, dan link ke area lain.

### G. Widget Pencarian Pintar (Chatbot Ringan)
- Tombol floating bersih **`Tanya Cari Rumah`** di pojok kanan bawah (halaman publik).
- Membuka panel drawer sederhana dengan 3 tombol contoh pertanyaan siap klik (misal: *"Budget 800 juta, 3 kamar, masuk 2 mobil"*, *"Cari rumah SHM siap huni"*, *"Simulasi DP untuk rumah 1 M"*).
- Gunakan mock *natural-language keyword parser* lokal di `src/services/chat.service.ts` agar benar-benar memfilter data mock, menampilkan **maks 3 kartu rumah asli** beserta alasan kecocokan & catatan kekurangannya (*trade-off*), serta tombol WA atau `Simpan sebagai Titip Cari`. Dilarang mengarang unit yang tidak ada di data mock.

---

## 7. Struktur & Alur Dashboard Admin (Khusus Papa — Mudah Dipahami Orang Awam)

Prinsip desain admin: **maksimal 6 menu sidebar yang jelas**, tidak memakai tabel padat penuh kolom kecil, tiap baris memakai badge warna lembut, tombol aksi bertuliskan kata kerja nyata (misal `Cek Draf`, `Atur Survei`, `Catat Transaksi`, `Terbitkan`).

### A. `/admin/login` — Halaman Masuk Sederhana
- Kartu login tengah bersih (Email & Kata Sandi) dengan tombol info kecil akun demo agar mudah diuji pada fase mock ini. Lindungi semua route `/admin/*` lewat state auth sederhana (siap diganti Supabase Auth middleware).

### B. `/admin` — Ringkasan Hari Ini
- **Sapaan & 3 Tombol Aksi Cepat** di paling atas: `+ Tambah Rumah`, `Cek Draf Telegram`, `Catat Jadwal Survei`.
- **4 Kartu Statistik Inti:** Rumah Tersedia, Draf Menunggu Cek, Jadwal Survei Minggu Ini, Proses Transaksi/KPR.
- **Kotak "Perlu Diperhatikan":**
  - Daftar **Pengingat Cek Ulang (>30 hari)** untuk unit `Tersedia` yang belum diperbarui, dengan 3 tombol langsung: **`Masih Ada`**, **`Ubah Harga`**, **`Sudah Terjual`**.
  - Jadwal survei terdekat hari ini/besok lengkap dengan tombol `Kirim Shareloc WA`.

### C. `/admin/listings` — Kelola Semua Rumah + Tambah/Edit
- Filter tab mudah: `Semua`, `Tersedia`, `Draf`, `Proses Survei/Nego`, `DP / KPR`, `Terjual`, `Diarsipkan`.
- Tampilan desktop berupa tabel lapang (maks 6 kolom: Foto+Nama, Area, Harga, Status [dropdown cepat dengan konfirmasi], Update Terakhir, Aksi). Di mobile berubah menjadi kartu tumpuk.
- **Halaman `/admin/listings/new` (dan Edit) dengan 2 Opsi Input di Atas:**
  1. **Opsi 1 — Tempel Teks (Format Otomatis):** Kolom besar tempat Papa mem-paste pesan chat/deskripsi rumah mentah + tombol **`Rapikan ke Form`**. Jalankan mock parser regex/heuristic lokal agar otomatis mengisi kolom harga, LT/LB, KT/KM, listrik, surat, dan jenis projek ke form di bawahnya untuk dicek ulang.
  2. **Opsi 2 — Form Manual Terstruktur:** Dikelompokkan dalam bagian bernomor yang sangat jelas:
     - *1. Informasi Utama & Foto* (upload/preview drag-and-drop lokal, urutan foto utama, toggle watermark preview)
     - *2. Spesifikasi Rumah* (LT, LB, Dimensi, KT/KM, Lantai, Interior, Listrik, Sumber Air, Akses Jalan, Banjir, Arah Hadap, Jenis Projek)
     - *3. Legalitas & Harga* (Sertifikat, PBG/IMB, Harga Tayang, Nego/Nett)
     - *4. Area Publik vs Lokasi Asli (Privat)* — **beri kotak penanda warna lembut berbeda** agar Papa paham betul bahwa **Area Umum** tampil di website, sedangkan **Link Shareloc Google Maps Asli** hanya tersimpan di admin.
     - *5. Data Pemilik & Kesepakatan Komisi (Privat)* — Nama owner, no. telepon owner, harga nett owner, catatan kesepakatan fee komisi.
  - Tombol bawah selalu terlihat (sticky bar): **`Simpan sebagai Draf`** dan **`Simpan & Tayangkan`** (dengan ringkasan validasi jelas jika ada isian wajib terlewat).
- **Detail Mini Riwayat Harga:** Saat harga diturunkan, catat ke riwayat perubahan harga dan munculkan notice ramah *"Ada 2 pembeli yang pernah menolak karena harga di area ini — lihat daftar mereka?"*.

### D. `/admin/drafts` — Draf dari Bot Telegram
- Halaman khusus untuk memeriksa pesan/foto yang masuk dari alur *forward* Bot Telegram (disimulasikan dengan data mock realistis lengkap dengan singkatan lokal seperti `"850jt nego"`, `"LT 90 LB 110 SHM"`).
- Layout **2 kolom (Atas-Bawah di mobile)**:
  - **Kiri:** Pesan mentah Telegram asli + lampiran foto yang diterima + waktu masuk.
  - **Kanan:** Hasil pemisahan otomatis ke kolom form (langsung bisa diedit jika ada angka salah baca, termasuk peringatan amber jika ada data yang belum lengkap seperti nomor owner atau link shareloc).
- Tombol aksi jelas: **`Terbitkan ke Website (+ Siapkan Teks Grup)`**, **`Simpan sebagai Draf`**, dan **`Hapus/Tolak`**.
- Setelah klik Terbitkan, tampilkan modal pratinjau berisi **template teks siap salin untuk Grup Telegram *Listing Only*** (tombol 1 klik `Salin Teks Grup`).

### E. `/admin/buyers` — Permintaan Pembeli & Pencocokan Otomatis
- Dua sub-tab jelas: `Daftar Permintaan` (berasal dari form web `/request`, chatbot, dan input manual dari *Grup Request Telegram*) dan `Tambah Permintaan Baru`.
- Setiap kartu pembeli langsung menampilkan **badge jumlah "Rumah Cocok"** berdasarkan filter otomatis terhadap unit `Tersedia`. Klik **`Lihat Kecocokan`** membuka panel samping berisi unit yang pas + tombol **`Kirim Penawaran via WA`** (auto-template pesan).

### F. `/admin/surveys` — Jadwal Survei & Tindak Lanjut
- Daftar terbagi rapi: `Akan Datang`, `Selesai — Perlu Catatan`, dan `Riwayat Survei`.
- Kartu survei menampilkan: Nama Pembeli, Rumah yang Disurvei, Tanggal/Jam, tombol **`Buka Shareloc`** & **`Kirim Shareloc ke WA Pembeli`**.
- Setelah survei selesai, ada **2 tombol keputusan besar**:
  - **`Cocok → Lanjut Negosiasi / Transaksi`** (mengubah status rumah ke `NEGOTIATION` dan langsung menawarkan pindah ke halaman transaksi).
  - **`Kurang Cocok`** (membuka modal cepat berisi *chip* alasan: `Harga Kemahalan`, `Kamar Kurang`, `Akses Mobil Sempit`, `Lokasi Terlalu Jauh`, `Kurang Sreg Kondisi/Surat` → otomatis menyimpan catatan, menambahkan/memperbarui data pembeli di menu `Permintaan Pembeli`, dan langsung menampilkan **3 saran rumah lain yang mirip** + tombol `Kirim Opsi Baru ke WA`).

### G. `/admin/transactions` — Pantau Pembayaran, KPR & Riwayat Transaksi
- Tegaskan lewat catatan kecil bahwa menu ini adalah **buku catatan progres privat** (website tidak memproses transfer uang langsung).
- **Tab 1: Transaksi Berjalan** — Kartu visual berurutan dengan langkah jelas (**Cash** atau **KPR**):
  - **Alur KPR:** `Booking / DP` → `Kumpulkan Berkas` → `Pengajuan & SP3K Bank` → `Akad & Bank Cair ke Owner` → `Fee Komisi Diterima` → `Selesai (Terjual)`.
  - **Alur Cash:** `Booking / DP` → `Cek Surat di Notaris` → `Pelunasan ke Owner` → `Fee Komisi Diterima` → `Selesai (Terjual)`.
  - Tiap transaksi KPR memiliki **checklist dokumen centang** (KTP, KK, Slip Gaji, Rekening Koran, PBB, SHM, PBG/IMB) dan input tanggal batas waktu (SP3K/akad).
  - Menampilkan panel ringkasan hitungan bersih (*Net Deal*): Harga Deal, Estimasi Pajak/Notaris, Kesepakatan Fee Komisi, dan Estimasi Bersih Diterima Owner.
- **Tab 2: Riwayat Transaksi Selesai** — Arsip rapi transaksi yang sudah lunas/terjual (filter tahun/skema Cash atau KPR), lengkap dengan ringkasan total unit terjual dan total komisi yang sudah diterima (data privat).

---

## 8. Struktur Folder yang Diminta (di dalam `web/`)
```text
web/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── rumah/page.tsx
│   │   │   ├── rumah/[slug]/page.tsx
│   │   │   ├── area/[kecamatan]/page.tsx
│   │   │   └── request/page.tsx
│   │   ├── (admin)/
│   │   │   └── admin/
│   │   │       ├── layout.tsx
│   │   │       ├── login/page.tsx
│   │   │       ├── page.tsx
│   │   │       ├── listings/page.tsx
│   │   │       ├── listings/new/page.tsx
│   │   │       ├── listings/[id]/edit/page.tsx
│   │   │       ├── drafts/page.tsx
│   │   │       ├── buyers/page.tsx
│   │   │       ├── surveys/page.tsx
│   │   │       └── transactions/page.tsx
│   │   ├── globals.css
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/               # shadcn/ui primitives
│   │   ├── layout/           # Navbar, Footer, AdminSidebar, MobileNav
│   │   ├── property/         # ListingCard, FilterBar, RadiusMap, KprCalculator, CompareDrawer
│   │   ├── chat/             # ChatbotDrawer
│   │   └── admin/            # PropertyForm, AutoFormatPanel, DraftSplitView, SurveyDecisionModal, TransactionCard
│   ├── config/
│   │   └── site.ts           # Identitas brand, nomor WA, area layanan, jam kerja
│   ├── data/
│   │   └── mock/             # Data dummy realistis Indonesia (properties, drafts, buyers, surveys, transactions)
│   ├── schemas/              # Zod schemas (property, draft, buyer, survey, transaction)
│   ├── services/             # Layer async wrapper (siap tukar ke Supabase & FastAPI)
│   └── lib/                  # kpr.ts, format.ts (Rupiah, wa.me builder), mock-parser.ts, matching.ts
```

---

## 9. Spesifikasi Data Mock Minimal (Supaya Semua Alur Terasa Hidup)
Siapkan data dummy realistis Indonesia (gunakan foto arsitektur/interior rumah berkualitas yang konsisten dari URL aman atau SVG/aset placeholder rapi, pastikan tidak ada gambar broken):
- **10 properti** beragam: rumah baru cluster, rumah second siap huni, 1 rumah hoek, variasi status (`6 AVAILABLE`, `1 SURVEY_BOOKED`, `1 NEGOTIATION`, `2 SOLD`), plus 1–2 unit berstatus `AVAILABLE` yang sengaja memiliki tanggal `lastVerifiedAt` >30 hari agar fitur **Pengingat Cek Ulang** di dashboard langsung bekerja.
- **3 draf Telegram** dengan gaya pesan mentah asli Indonesia (termasuk 1 draf yang kurang info harga/shareloc agar warning kelengkapan terlihat).
- **4 data Permintaan Pembeli** (kombinasi sumber form web, chatbot, dan grup request Telegram) yang minimal sebagian cocok dengan katalog.
- **3 jadwal Survei** (1 akan datang, 1 selesai perlu catatan, 1 riwayat kurang cocok beserta alasan dan rekomendasi).
- **3 data Transaksi** (1 `KPR_PROCESS` dengan sebagian checklist dokumen tercentang, 1 `DP_BOOKING` Cash, dan 1 `SOLD` di tab riwayat).

---

## 10. Checklist Kualitas Sebelum Selesai
- Tidak ada TypeScript error (`tsc --noEmit`) dan build produksi Next.js sukses.
- Semua angka uang, dimensi, dan cicilan memakai `tabular-nums` dan format Rupiah konsisten (`Rp 850.000.000` atau `Rp 850 jt` pada kartu ringkas).
- Tidak ada data privat (`ownerPhone`, `exactMapsUrl`, `netPrice`, `commission`) bocor ke halaman atau komponen publik.
- Seluruh navigasi, filter, modal, form Zod validation, kalkulator KPR, compare drawer, chatbot mock, auto-format teks, review draf Telegram, tindak lanjut survei, dan checklist transaksi benar-benar berfungsi secara interaktif di state lokal.
- Responsif bersih tanpa overflow horizontal pada lebar layar `375px` (HP), `768px` (tablet), dan `1440px` (desktop).