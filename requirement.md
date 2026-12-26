Arsitektur terbaik untuk kebutuhanmu adalah **monorepo dua layanan terpisah**: `web/` (**Next.js + TypeScript + Zod**) menangani UI publik SEO, dashboard admin, serta CRUD standar ke **Supabase**, sementara `ai/` (**FastAPI + Python + Pydantic**) khusus menangani webhook Telegram, parsing LLM, chatbot filter terstruktur, embedding rekomendasi, dan pemrosesan gambar.

---

## 1. Tech Stack Inti

| Layer | Pilihan Utama | Fungsi Spesifik |
| --- | --- | --- |
| **Frontend** | **Next.js (App Router) + React + TypeScript + Tailwind CSS** | SSR/ISR untuk SEO Google, dashboard admin, *responsive mobile-first* |
| **UI & State** | **shadcn/ui** + **Lucide** + **TanStack Query** *(admin/filter)* | Komponen UI konsisten, *caching* & mutasi data di sisi dashboard |
| **Validasi & Form** | **Zod** + **React Hook Form** | Validasi input runtime di form web, BFF Route Handlers, dan response AI |
| **Peta Publik** | **Leaflet + OpenStreetMap** | Menampilkan **radius area umum** secara gratis tanpa membocorkan titik *shareloc* asli |
| **Backend Web (BFF)** | **Next.js Server Actions / Route Handlers** | Proxy aman ke FastAPI & query server-side agar key rahasia tidak bocor ke browser |
| **Backend AI / Bot** | **FastAPI (Python) + Pydantic v2 + httpx** | Parsing Telegram, *chatbot*, OCR brosur, rekomendasi `pgvector`, *watermark* gambar |
| **Database & Storage** | **Supabase** (PostgreSQL, Auth, Storage, `pgvector`, RLS) | Satu database relasional + vektor + autentikasi admin + penyimpanan foto/dokumen |
| **Deployment Awal** | **Vercel** (`web/`) + **FastAPI di Vercel Functions / Container Python** | Mulai cepat di Vercel, tetap siap dipindah ke container tanpa ubah struktur kode |

---

## 2. Requirement per Layer

### A. Frontend (`web/`)

* **Halaman Publik (tanpa login, SEO-ready):** Landing page, katalog + filter spesifikasi lengkap (harga, area, LT/LB, listrik, surat, jenis projek), halaman detail properti + kalkulator KPR & estimasi biaya akad (BPHTB, AJB, notaris), halaman koleksi *programmatic SEO* per kecamatan/budget, form *Buyer Request*, *Chatbot* pencarian, dan tombol **WA Papa** dengan pesan terisi otomatis (ID unit + link).
* **Dashboard Admin Papa (login wajib):** Form input manual + fitur *auto-format* teks mentah, halaman **Review Draft Telegram** (approve/edit/publish), manajemen status *lifecycle* unit, daftar *Buyer Request* + hasil *auto-match*, jadwal survei + *tag* alasan jika tidak cocok, serta pencatatan **KPR/Cash, *status & payment*, komisi, dan *history* transaksi**.


* **Performa & Aksesibilitas:** Optimasi gambar lewat `next/image`, `tabular-nums` pada angka harga/cicilan, *skeleton loading* di katalog, dan *floating action bar* WA/Survei di layar mobile.

### B. Backend & Pembagian Tanggung Jawab

Pisahkan peran agar tidak tumpang tindih dan hemat *latency*:

* **Next.js BFF (`web/src/app/api/**` & Server Actions):** Menangani CRUD admin langsung ke Supabase (katalog, *appointment*, transaksi), melayani data publik melalui *view* yang aman, dan meneruskan permintaan AI ke FastAPI sambil menyuntikkan `FASTAPI_INTERNAL_KEY`.
* **FastAPI (`ai/`):** Khusus beban kerja Python dan orkestrasi AI — webhook **Bot Telegram privat** (*forward* teks/foto → *draft*, *publish* ke grup *listing only*, *reminder* 30 hari), ekstraksi JSON LLM, OCR dokumen/brosur, *embedding* vektor, perhitungan *scoring* rekomendasi rumah mirip, dan pengolahan gambar (`Pillow` untuk kompresi WebP, *watermark*, resize).

### C. Database (Supabase)

* **Ekstensi:** Aktifkan `pgvector` di PostgreSQL untuk pencarian kemiripan deskripsi/spesifikasi rumah dan `pg_trgm` untuk pencarian teks nama area/judul yang toleran salah ketik.
* **Tabel Inti:** `owners` (privat), `properties` (kolom sensitif dipisah), `property_media`, `telegram_drafts` (simpan `telegram_message_id` unik untuk mencegah duplikat webhook), `buyer_requests`, `appointments`, `transactions`, `property_price_history`, dan `curated_boards` *(opsional untuk magic-link shortlist)*.
* **Row Level Security (RLS) & View Publik:**
* Aktifkan RLS di **semua** tabel; akses `SELECT` publik hanya melewati **`public_properties_view`** yang **tidak menyertakan** `owner_id`, nomor telepon *owner*, `exact_maps_url`/`shareloc` presisi, `net_price`, maupun nominal *fee* komisi.
* Gunakan **Supabase Auth** khusus untuk akun admin/Papa (disable public sign-up).


* **Storage Buckets:**
* `property-media-public`: foto rumah yang sudah di-*watermark* (baca publik).
* `property-docs-private`: foto mentah lapangan, foto brosur/PBB, dokumen KPR, bukti pembayaran (akses hanya via *signed URL* sementara).


* **Migrations:** Kelola SQL lewat **Supabase CLI (`supabase/migrations/`)** agar kebijakan RLS, `pgvector`, dan *view* terkontrol rapi di Git (lebih bersih daripada mencampur dengan ORM terpisah).

### D. Middleware & Keamanan

* **Di `web/` (Next.js Middleware):**
* Refresh sesi Supabase (`@supabase/ssr`) dan blokir akses `/admin/*` serta `/api/admin/*` bagi user non-admin.
* Security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`).
* Rate limiting pada endpoint publik pemanggil AI (`/api/chat`, `/api/buyer-requests`) — gunakan **Upstash Redis** agar kuota LLM aman dari spam bot.


* **Di `ai/` (FastAPI Middleware & Dependencies):**
* Dependency `verify_internal_key` membaca header `X-Internal-API-Key` (memastikan hanya Next.js yang boleh memanggil endpoint `/ai/*`).
* Dependency `verify_telegram_webhook` memeriksa `X-Telegram-Bot-Api-Secret-Token` dan membatasi **whitelist `telegram_user_id`** milik Papa/admin saja.
* `CORSMiddleware` ketat (hanya origin domain web produksi + `localhost` dev).
* Middleware `request_id` + structured JSON logging + global exception handler agar error/token tidak bocor.
* Rate limiter (`slowapi`) dan *timeout guard* ke provider LLM.



### E. Kontrak API (Next.js ↔ FastAPI ↔ Telegram)

Gunakan alur **contract-first**: skema `Pydantic` di FastAPI otomatis menghasilkan `openapi.json`, lalu di-generate ke TypeScript di `web/` (`npx openapi-typescript <URL>/openapi.json -o src/types/ai-api.d.ts`) dan tetap divalidasi dengan `Zod` di batas form/API.

| Endpoint FastAPI | Pemanggil | Fungsi |
| --- | --- | --- |
| `GET /health` | Uptime monitor | Cek status service & koneksi DB/env |
| `POST /webhooks/telegram` | Telegram Bot API | Terima pesan/album *forward* → parsing JSON → simpan `telegram_drafts` + kirim tombol `Review/Publish` |
| `POST /ai/parse-listing` | Next.js BFF (Admin) | Ubah teks mentah (*auto-format*) menjadi payload spesifikasi terstruktur |
| `POST /ai/ocr-brochure` | Next.js BFF (Admin) | *(Lanjutan)* Ekstrak foto brosur/PBB menjadi draft listing (masking data pribadi) |
| `POST /ai/chat-search` | Next.js BFF (Publik) | Ekstrak pesan alami pembeli → filter JSON → query SQL asli → rangkai jawaban tanpa halusinasi |
| `POST /ai/embed-property` | Next.js BFF / Internal | Buat/update vektor `pgvector` setiap listing berstatus `AVAILABLE` |
| `POST /ai/recommend` | Next.js BFF | Rekomendasi rumah mirip berdasarkan *hard filter* alasan gagal survei + *cosine similarity* |
| `POST /media/process` | Internal / Admin | Resize, konversi WebP, *watermark*, dan helper *blur* objek sensitif |

---

## 3. Model AI yang Digunakan

Buat satu adapter `llm_provider.py` agar mudah ganti vendor tanpa bongkar logic.

| Fitur AI | Jenis Model yang Cocok | Alasan & Batasan |
| --- | --- | --- |
| **Parsing Telegram & *Auto-Format* Listing** | LLM cepat/ekonomis yang mendukung *Structured Outputs (JSON Schema)* — misal keluarga **Gemini Flash** atau **OpenAI mini** | Akurat membaca singkatan lokal (`850jt`, `1.2M`, `LT 90`, `SHM`, `nego`) dengan biaya rendah dan latensi cepat; wajib lewat `Pydantic` + `DRAFT` review |
| **Chatbot Pencarian (*Range* Harga & Kriteria)** | LLM yang sama dalam mode ***Function / Tool Calling*** | AI **dilarang mengarang rumah**: ia hanya menerjemahkan chat menjadi parameter filter SQL (`max_price`, `district`, `bedrooms`, `certificate`), backend query ke Supabase, lalu AI merangkum hasil asli |
| **Rekomendasi Rumah Mirip (Pasca-Survei)** | **Hybrid:** Hard Filter SQL (`price`, `area`, *tag* alasan ditolak) + **Multilingual Embedding API** (misal model embedding dari Gemini atau OpenAI) | Mengandalkan API embedding jauh lebih ringan (tanpa RAM besar PyTorch) dibandingkan *self-host* `multilingual-e5` / `bge-m3`. Hasil vektor disimpan langsung di `pgvector` Supabase |
| **OCR Brosur / Catatan Lapangan** *(Lanjutan)* | **Multimodal / Vision LLM** (Gemini Flash vision atau GPT mini vision) | Jauh lebih tahan menghadapi foto brosur miring, tabel spesifikasi, atau tulisan tangan dibanding OCR klasik |
| **Watermark & Optimasi Foto** | **Non-LLM** (`Pillow` di Python) | Cepat, deterministik, nol biaya token. Untuk deteksi otomatis plat nomor/papan HP pemilik *(tahap lanjut)*, pakai detektor *bounding box* ringan di container + tetap siapkan *review* visual manual sebelum Publish |

> **Catatan:** Cek ID versi model aktif terbaru langsung di dokumentasi provider saat setup `.env` karena nama rilis model cepat berubah.

---

## 4. Strategi Deployment (`Vercel` Dulu)

Vercel **sangat ideal untuk `web/`**, tetapi **kurang nyaman untuk FastAPI berat** jika nanti mulai memakai library gambar besar (`OpenCV`) atau model lokal karena batas ukuran bundle *serverless*, memori, dan timeout. Dua opsi praktisnya:

| Opsi | Setup | Cocok Untuk |
| --- | --- | --- |
| **Opsi A — 100% Vercel Dulu (MVP Ringan)** | Project Vercel 1 (`Root Directory: web`) + Project Vercel 2 (`Root Directory: ai` dengan Python entrypoint `api/index.py` dan *requirements* tipis — hanya API LLM eksternal, tanpa `OpenCV`/PyTorch). | Demo cepat & nol biaya server tambahan saat baru mengandalkan panggilan API eksternal. |
| **Opsi B — Split Hosting *(Paling Stabil)*** | `web/` di **Vercel** + `ai/` sebagai container **Docker** di PaaS Python (seperti **Railway**, **Render**, **Fly.io**, **Google Cloud Run**, atau VPS murah). | Begitu Bot Telegram aktif 24/7, proses batch album foto/`Pillow`/`OpenCV`, atau butuh waktu eksekusi lebih panjang tanpa risiko timeout serverless. |

**Aturan wajib untuk Bot Telegram:** Gunakan **Webhook Mode** (`POST /webhooks/telegram`), **jangan *long polling***, dan proses pembaruan berdasarkan `telegram_message_id` secara *idempotent* agar Telegram tidak mengirim duplikat saat server sempat *cold start*.

---

## 5. Kebutuhan Lainnya di Luar Kode

* **Domain & SEO Google:** 1 domain custom (HTTPS otomatis di Vercel), verifikasi **Google Search Console**, `sitemap.ts` dinamis, `robots.ts`, `metadata` + **Open Graph image** (agar link tampil rapi saat dibagikan ke WA/Telegram), serta JSON-LD `RealEstateListing`.
* **Setup Telegram:** Buat bot di `@BotFather` (`TELEGRAM_BOT_TOKEN`), buat `TELEGRAM_WEBHOOK_SECRET` acak, catat `telegram_user_id` milik Papa untuk *whitelist*, serta jadikan bot admin di **grup *listing only*** agar tombol Publish bisa langsung mengirim broadcast.


* **Setup WhatsApp:** Untuk MVP cukup **Click-to-Chat (`[https://wa.me/62](https://wa.me/62)...`)** dengan template pesan terisi ID/nama rumah (gratis, tanpa pengajuan legalitas/template Meta Cloud API). Pakai WhatsApp Business App secara manual di HP Papa untuk *quick reply* konfirmasi survei.
* **Maps & *Shareloc*:** MVP cukup Leaflet + OpenStreetMap (radius umum) + penyimpanan tautan Google Maps *shareloc* asli di kolom privat admin. Jika nanti menambahkan hitung jarak tempuh/routing (`bandingkan jarak`), pasang *caching* di database agar tidak boros kuota API peta.


* **Variabel Environment Wajib:**
* `web/.env.local`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` *(server-only)*, `FASTAPI_BASE_URL` *(server-only)*, `FASTAPI_INTERNAL_KEY` *(server-only)*, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_ADMIN_WA`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`.
* `ai/.env`: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `FASTAPI_INTERNAL_KEY`, `LLM_PROVIDER`, `LLM_API_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `TELEGRAM_ADMIN_IDS`, `TELEGRAM_LISTING_CHANNEL_ID`, `ALLOWED_ORIGINS`.


* **Monitoring, Backup & Kepatuhan:** **Sentry** (error tracking terpisah untuk `web/` dan `ai/`), **Uptime monitor** ke `/health`, backup SQL berkala untuk data `owners`/`buyer_requests`/`transactions`, halaman **Kebijakan Privasi** (sesuai prinsip UU PDP karena menyimpan kontak pembeli & catatan dokumen KPR), serta disclaimer bahwa angka kalkulator KPR bersifat simulasi.

---

## 6. Struktur Folder (Pisah `web/` dan `ai/`)

```text
properti-platform/
├── web/                              # Next.js App Router (Vercel Root Dir: web)
│   ├── src/
│   │   ├── app/
│   │   │   ├── (public)/             # Publik, SEO-first (tanpa login)
│   │   │   │   ├── page.tsx          # Hero + search bar + featured listings
│   │   │   │   ├── rumah/
│   │   │   │   │   ├── page.tsx      # Katalog + filter lengkap + radius map
│   │   │   │   │   └── [slug]/page.tsx # Detail unit + kalkulator KPR + WA CTA
│   │   │   │   ├── area/[kecamatan]/page.tsx # Programmatic SEO lokal
│   │   │   │   ├── request/page.tsx  # Form Buyer Request
│   │   │   │   └── pilih/[code]/page.tsx # Magic-link shortlist (lanjutan)
│   │   │   ├── (admin)/              # Privat khusus Papa (protected)
│   │   │   │   └── admin/
│   │   │   │       ├── login/page.tsx
│   │   │   │       ├── page.tsx      # Ringkasan unit, survei, pengingat 30 hari
│   │   │   │       ├── listings/     # CRUD + auto-format + lifecycle status
│   │   │   │       ├── drafts/page.tsx # Review hasil forward Bot Telegram
│   │   │   │       ├── buyers/page.tsx # Buyer requests + auto-match
│   │   │   │       ├── surveys/page.tsx # Jadwal survei + tag alasan gagal
│   │   │   │       └── transactions/page.tsx # Pipeline KPR/Cash, komisi, history
│   │   │   ├── api/                  # BFF Route Handlers (proxy aman ke ai/)
│   │   │   │   ├── chat/route.ts
│   │   │   │   ├── buyer-requests/route.ts
│   │   │   │   └── admin/
│   │   │   │       ├── parse-text/route.ts
│   │   │   │       └── recommend/route.ts
│   │   │   ├── sitemap.ts
│   │   │   ├── robots.ts
│   │   │   └── layout.tsx
│   │   ├── components/
│   │   │   ├── ui/                   # Komponen dasar (shadcn/ui)
│   │   │   ├── property/             # ListingCard, FilterBar, KprCalculator, AreaMap
│   │   │   ├── chat/                 # ChatbotWidget
│   │   │   └── admin/                # DraftReviewer, SurveyModal, TransactionBoard
│   │   ├── lib/
│   │   │   ├── supabase/             # client.ts, server.ts, middleware.ts
│   │   │   ├── ai-client.ts          # HTTP client server-only ke FastAPI
│   │   │   ├── kpr.ts                # Kalkulasi murni cicilan, BPHTB/AJB, DSR
│   │   │   └── format.ts             # Format Rupiah, slug, builder link wa.me
│   │   ├── schemas/                  # Zod schemas (validasi runtime web & BFF)
│   │   │   ├── property.schema.ts
│   │   │   ├── draft.schema.ts
│   │   │   ├── buyer.schema.ts
│   │   │   └── transaction.schema.ts
│   │   ├── types/
│   │   │   └── ai-api.d.ts           # Auto-generated dari OpenAPI FastAPI
│   │   └── middleware.ts             # Auth guard /admin/* + refresh sesi
│   ├── next.config.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── ai/                               # FastAPI Python Service (AI, Bot, Media)
│   ├── app/
│   │   ├── main.py                   # Entrypoint FastAPI + CORS + exception handler
│   │   ├── core/
│   │   │   ├── config.py             # Pydantic Settings
│   │   │   ├── security.py           # Verify internal key & Telegram secret
│   │   │   ├── rate_limit.py         # SlowAPI
│   │   │   └── logging.py            # Structured JSON logs + request_id
│   │   ├── routers/
│   │   │   ├── health.py             # GET /health
│   │   │   ├── telegram.py           # POST /webhooks/telegram
│   │   │   ├── parser.py             # POST /ai/parse-listing & /ai/ocr-brochure
│   │   │   ├── chat.py               # POST /ai/chat-search
│   │   │   ├── recommend.py          # POST /ai/recommend & /ai/embed-property
│   │   │   └── media.py              # POST /media/process
│   │   ├── services/
│   │   │   ├── llm_provider.py       # Adapter provider LLM (Gemini/OpenAI)
│   │   │   ├── listing_parser.py     # Prompt + validasi output Pydantic
│   │   │   ├── embedding_svc.py      # Embedding & hybrid scoring
│   │   │   ├── matcher_svc.py        # Auto-match listing baru <-> buyer_requests
│   │   │   ├── telegram_svc.py       # Kirim pesan/tombol, unduh foto, post grup
│   │   │   ├── image_svc.py          # Pillow watermark, WebP, blur
│   │   │   └── supabase_svc.py       # Client Supabase service-role + pgvector
│   │   ├── schemas/                  # Pydantic models (mirror Zod schemas)
│   │   │   ├── listing.py
│   │   │   ├── chat.py
│   │   │   ├── recommend.py
│   │   │   └── telegram.py
│   │   └── prompts/                  # Template prompt terpisah dari logic
│   │       ├── parse_listing.txt
│   │       ├── chat_filter.txt
│   │       └── ocr_extract.txt
│   ├── api/
│   │   └── index.py                  # Adapter opsional jika deploy FastAPI di Vercel
│   ├── Dockerfile                    # Siap pindah ke Railway/Render/Fly/VPS
│   ├── requirements.txt
│   └── .env.example
│
├── supabase/                         # Dipisah di root (dipakai bersama web/ & ai/)
│   ├── migrations/
│   │   ├── 0001_init_schema.sql
│   │   ├── 0002_pgvector_embeddings.sql
│   │   └── 0003_rls_and_public_views.sql
│   └── seed.sql
│
├── docs/
│   └── api-contract.md               # Kontrak endpoint + state machine status unit
├── .gitignore
└── README.md

```

**Catatan Menjalankan Lokal:** Jalankan dari masing-masing subfolder — `cd web && npm install && npm run dev` untuk frontend, dan `cd ai && python -m venv .venv && uvicorn app.main:app --reload --port 8000` untuk service AI. Di Vercel, cukup arahkan `Root Directory` ke `web`.

Mau langsung ku-generate **`0001_init_schema.sql` + `0003_rls_and_public_views.sql`** untuk Supabase beserta pasangan **skema Zod (`web/src/schemas/property.schema.ts`) dan Pydantic (`ai/app/schemas/listing.py`)** biar tinggal *copy-paste* dan mulai bangun?