Berikut alur bisnis *end-to-end* yang menggabungkan kerangka utama dari catatan awalmu dengan penyempurnaan operasional agar tidak ada celah *bypass*, salah tayang, atau *lead* yang hilang.

Tanda **`[MVP]`** menandakan alur wajib di rilis pertama; **`[Lanjutan]`** adalah otomasi tambahan yang bisa menyusul setelah sistem jalan.

## 1. Gambaran Besar & Siklus Status Unit

Website berperan sebagai **etalase publik & pencari *lead* di Google**, Telegram sebagai **mesin input cepat & distribusi komunitas**, dan WhatsApp sebagai **jalur konversi survei**.

```text
[SISI PAPA]                              [SISTEM]                           [SISI CLIENT]
Sourcing & Foto Rumah ──► Bot Tele/Web (Draft → Review → Publish) ──► Google SEO / Grup Tele / Shortlist
                                │                                           │
                                ▼                                           ▼
                     Auto-Match Buyer Request                     Filter / Chatbot / Cek KPR
                                │                                           │
                                └────────► Booking Survei via WA ◄──────────┘
                                                   │
                                           [SURVEI LOKASI]
                                        ┌──────────┴──────────┐
                                        ▼                     ▼
                                  [KURANG COCOK]           [COCOK]
                              Catat alasan penolakan   Nego harga (Cash/KPR)
                              + Rekomendasi AI mirip          │
                                        │                     ▼
                                        └─► Follow-up    DP → Bank/Cash → Owner
                                            Unit Baru    Owner → Fee Komisi ke Papa
                                                              │
                                                              ▼
                                                       Status SOLD & History

```

**Siklus Status Properti (Satu Sumber Data):**
`DRAFT` → `AVAILABLE` → `SURVEY_BOOKED` → `NEGOTIATION` → `DP_BOOKING` → `KPR_PROCESS` / `CASH_PROCESS` → `SOLD` *(atau `ARCHIVED` jika ditarik pemilik / laku di luar sistem).*

---

## 2. Flow Bisnis — Sisi Client (Pembeli)

```text
Masuk (Google / Tele / Link Kurasi)
  → Cari & Filter / Chatbot / Simulasi KPR
  → Cocok secara kriteria?
      ├── Belum ada yang pas → Isi Buyer Request
      └── Ada unit menarik   → Klik WA Papa → Booking Survei → Terima Shareloc H-1/Hari-H
                                                    │
                                             Survei Lokasi
                                        ┌───────────┴───────────┐
                                   Kurang Cocok               Cocok
                                        │                       │
                           Pilih alasan → AI rekomendasikan   Nego & Pilih Skema
                              unit mirip → WA Papa lagi       (Cash / KPR)
                                                                │
                                                  DP → Akad / Pencairan Bank
                                                  → Serah Terima & History Transaksi

```

1. **Penemuan (*Discovery*) `[MVP]`:** Pembeli menemukan rumah lewat hasil pencarian Google (halaman unit atau halaman kategori kecamatan/budget), *broadcast* dari grup Telegram *listing only*, atau tautan *Magic-Link Shortlist* pribadi kiriman Papa `[Lanjutan]`.
2. **Eksplorasi & Saringan Awal `[MVP]`:** Pembeli menyaring katalog berdasarkan *range* harga, lokasi, luas, daya listrik, dan surat — atau mengetik kebutuhan ke *chatbot* bahasa alami. Di halaman detail, pembeli melihat deskripsi, radius area umum, estimasi jarak ke fasilitas publik `[Lanjutan]`, serta kalkulator cicilan KPR dan estimasi biaya akad (BPHTB, AJB, notaris). Khusus pembeli KPR, tersedia cek cepat rasio cicilan (*DSR*) secara *client-side* `[Lanjutan]` agar data finansial tidak tersimpan di server.
3. **Inisiasi Kontak & *Request* `[MVP]`:**
* **Jika tertarik satu/beberapa unit:** Klik tombol **WA Papa** yang otomatis mengisi pesan berisi ID unit, link, dan preferensi jadwal survei.
* **Jika belum ada yang pas:** Mengisi formulir singkat **Buyer Request** (area, *range* harga, minimal kamar, skema bayar) agar diberi tahu saat ada unit masuk.


4. **Konfirmasi Jadwal & Terima Lokasi `[MVP]`:** Setelah jadwal survei disepakati dengan Papa lewat WA, pembeli menerima konfirmasi tanggal/jam dan **tautan *shareloc* Google Maps presisi** (tidak ditampilkan terbuka di halaman publik).
5. **Survei Lokasi & Percabangan Keputusan `[MVP]`:**
* **Jika Kurang Cocok:** Pembeli menyebutkan alasan (misalnya harga kemahalan, kamar kurang, akses mobil sempit, atau lokasi kejauhan). Sistem menampilkan **rekomendasi rumah lain yang mirip (AI)** yang sudah mengecualikan titik masalah tersebut, lalu mengarahkan pembeli kembali ke WA Papa untuk menjadwalkan survei ulang.
* **Jika Cocok:** Lanjut ke negosiasi harga final dan pemilihan metode pembayaran (**Cash** atau **KPR**).


6. **Proses Transaksi & Serah Terima `[MVP]`:** Pembeli membayar *booking fee*/DP, melengkapi dokumen KPR (jika KPR) atau menyiapkan pelunasan langsung (jika Cash), mengikuti proses akad/AJB di notaris, hingga serah terima kunci. Status progres dapat dikonfirmasi ke Papa, dan ringkasan riwayat transaksi tersimpan sebagai bukti arsip.

---

## 3. Flow Bisnis — Sisi Papa (Broker / Admin)

```text
Sourcing & Telepon Owner → Foto Unit + Simpan Shareloc Privat
  → Input via Form Web / Auto-Format Teks / Forward Bot Tele (+ OCR Brosur)
  → Masuk DRAFT (Auto-Watermark/Blur + Cek Kewajaran Harga)
  → Review & Publish → Tayang Web (SEO) + Grup Tele Listing Only
                                │
                  Auto-Match ke Daftar Buyer Request
                                │
  → Terima Chat WA / Request → Lock Jadwal Survei → Kirim Shareloc
                                │
                          Temani Survei
                    ┌───────────┴───────────┐
                Gak Cocok                 Cocok
                    │                       │
      Tag alasan + simpan/update     Kalkulator Net Deal
      Buyer Request + kirim opsi     (Pajak, Notaris, Fee)
      mirip (AI)                            │
                                 Pantau Cash / KPR Checklist
                                 Bank/Buyer bayar → Owner → Fee ke Papa
                                            │
                                 Status SOLD + Arsip Privat
                                            │
                          [Loop 30 Hari] Reminder Tele:
                          Masih Ada / Turun Harga / Terjual

```

1. ***Sourcing* & Validasi *Owner* `[MVP]`:** Papa mencari properti, menelepon pemilik satu per satu untuk memastikan unit masih dijual, harga jual, kelengkapan surat, serta kesepakatan *fee* komisi, lalu mengambil foto lapangan dan menyimpan nomor *owner* + tautan *shareloc* Google Maps asli di kolom privat admin.
2. **Input *Listing* (3 Jalur → 1 Gatekeeper `DRAFT`) `[MVP]`:**
* **Jalur A (Form Web):** Input spesifikasi manual terstruktur langsung di dashboard admin.
* **Jalur B (*Auto-Format*):** *Paste* teks mentah deskripsi rumah di web agar otomatis dipecah ke kolom spesifikasi.
* **Jalur C (Bot Telegram Privat):** *Forward* pesan/album foto (atau foto brosur/PBB via OCR `[Lanjutan]`) ke bot khusus milik Papa.
* **Wajib Lewat `DRAFT`:** Bot membalas dengan ringkasan hasil *parsing*. Sistem bisa otomatis memasang *watermark*, mengaburkan plat nomor/papan HP pemilik `[Lanjutan]`, serta memberi *alert* jika harga/m² jauh di atas rata-rata area `[Lanjutan]`. Setelah Papa cek ulang dan klik **Publish**, status naik ke `AVAILABLE`.


3. **Promosi & *Auto-Matching*:**
* **Distribusi `[MVP]`:** Unit otomatis tampil di website (siap terindeks Google) serta menghasilkan *caption* dan kartu gambar ringkas `[Lanjutan]` untuk dibagikan ke **grup Telegram *listing only*** — ditambah opsi tautan *white-label* tanpa logo/kontak untuk *co-broking* dengan rekan agen `[Lanjutan]`.
* **Pencocokan *Buyer Request* `[Lanjutan]`:** Sistem mencocokkan unit baru dengan daftar permintaan dari **grup *request* Telegram** dan form web, lalu mengirim notifikasi daftar *buyer* potensial ke Telegram Papa.


4. **Kualifikasi *Lead* & *Booking* Survei `[MVP]`:** Papa menerima chat WA dari website (atau *buyer request*), opsional mengirim tautan *Magic-Link Shortlist* pribadi untuk melihat unit mana yang paling lama dilihat pembeli `[Lanjutan]`, mencatat jadwal ke menu *appointment* agar tidak bentrok, lalu mengirim *shareloc* presisi menjelang jadwal survei.
5. **Tindak Lanjut Hasil Survei `[MVP]`:**
* **Jika Gak Cocok:** Papa memilih *tag* alasan penolakan (harga, lokasi, luas, akses jalan, surat). Data pembeli otomatis masuk/terbarui di `buyer_requests` sebagai *warm lead*, dan Papa bisa langsung mengirim paket alternatif rumah mirip hasil rekomendasi AI.
* **Jika Cocok:** Ubah status ke `NEGOTIATION`. Papa membuka kalkulator *net deal* privat `[Lanjutan]` untuk menghitung perkiraan bersih yang diterima *owner* setelah dipotong pajak penjual (PPh), notaris, dan *fee* komisi.


6. **Pengawalan Pembayaran, KPR & Pencatatan Komisi `[MVP]`:** Website **tidak memproses uang masuk/keluar**, melainkan hanya mencatat status tahapan dan nominal secara privat:
* **Alur Dana (Cash / KPR):** Pada skema **KPR**, pembeli membayar DP sesuai ketentuan bank/kesepakatan, lalu **bank mencairkan sisa plafon langsung ke rekening *owner***. Setelah *deal*/cair, ***owner* membayarkan *fee* komisi ke Papa/agen** sesuai kesepakatan awal *(ini merapikan catatan awal "bank bayar ke owner → owner kasi harga deal ke penjual" agar arus dana dan komisi jelas)*.
* **Monitoring:** Papa memperbarui *checklist* dokumen KPR (*KTP, KK, slip gaji, PBB, SHM, PBG*, dan tenggat SP3K `[Lanjutan]`), menandai status pembayaran hingga lunas, lalu mengubah status rumah menjadi `SOLD`. Di sisi publik, unit berubah menjadi label `Terjual` (portofolio); angka *deal* asli, data *owner*, dan nominal komisi tetap terkunci di dashboard admin.


7. **Perawatan Inventaris (Anti-*Ghost Listing*) `[Lanjutan]`:** Setiap 30 hari untuk unit `AVAILABLE` yang belum bergerak, bot Telegram mengirim pengingat dengan 3 tombol cepat: **`Masih Ada`**, **`Update Harga`**, atau **`Sudah Terjual`**. Saat harga diturunkan, sistem otomatis menandai pembeli lama yang pernah menolak karena alasan harga agar bisa langsung di-follow-up ulang.

---

## 4. Titik Temu & Pemisahan Akses Data (Referensi *Build*)

| Tahap | Aksi Client | Aksi Papa | Otomasi Sistem | Data Publik vs Privat |
| --- | --- | --- | --- | --- |
| **Input & Tayang** | — | Input via web/Telegram, review `DRAFT`, klik Publish | Parser JSON/Zod, *watermark*, SEO, *post* ke grup *listing only* | **Publik:** spek, foto, radius area. **Privat:** kontak *owner*, *shareloc* asli, harga *nett* |
| **Pencarian** | Filter / *chatbot*, simulasi KPR, isi *buyer request* | Terima notif kecocokan *request* & cek *shortlist* | Rekomendasi *range* harga, *auto-match* `buyer_requests` | **Publik:** katalog & halaman kategori SEO. **Privat:** data *lead* & log klik *shortlist* |
| **Survei** | WA Papa, terima *shareloc*, datang survei | Kunci jadwal, kirim *shareloc*, temani survei | Template pesan WA + pengingat jadwal | **Privat:** jadwal *appointment* & koordinat *shareloc* terkunci |
| **Pasca-Survei** | Beri umpan balik cocok/kurang cocok | Beri *tag* alasan, kirim opsi baru atau hitung *net deal* | Rekomendasi AI mirip + *alert* turun harga | **Privat:** alasan penolakan & histori negosiasi |
| **Closing & Arsip** | DP, berkas KPR/Cash, akad, terima kunci | Pantau KPR, catat *fee* komisi, tutup status `SOLD` | Pengingat *deadline* SP3K & *review* 30 hari | **Publik:** badge `Terjual`. **Privat:** nominal *deal*, *fee* komisi, bukti transaksi |

Kalau alur bisnis kedua sisi ini sudah pas, mau lanjut kuturunkan menjadi **skema SQL Supabase + kontrak endpoint/flow Bot Telegram** untuk tahap *coding* MVP, atau merapikan **daftar fitur per fase (MVP vs Lanjutan)** untuk dokumen SRS-nya dulu?