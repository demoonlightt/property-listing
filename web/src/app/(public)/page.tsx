import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  MessageCircle,
  SearchCheck,
  ShieldCheck,
} from "lucide-react";
import { ListingCard } from "@/components/property/ListingCard";
import { QuickSearchBox } from "@/components/property/QuickSearchBox";
import { siteConfig } from "@/config/site";
import { buildWhatsAppUrl } from "@/lib/format";
import { propertyPublicService } from "@/services/property.service";

const HOW_IT_WORKS_STEPS = [
  {
    number: "01",
    title: "Pilih atau ceritakan kriteria rumah",
    description:
      "Saring katalog berdasarkan area, budget, dan surat — atau isi form Titip Cari jika belum ada yang pas.",
  },
  {
    number: "02",
    title: "Jadwalkan survei via WhatsApp",
    description:
      "Pilih waktu yang cocok termasuk akhir pekan. Tautan lokasi tepat (shareloc) dikirim setelah jadwal dikonfirmasi.",
  },
  {
    number: "03",
    title: "Kami carikan alternatif bila kurang cocok",
    description:
      "Cukup sampaikan alasannya (harga, kamar, atau akses jalan), kami bantu siapkan pilihan lain yang lebih sesuai.",
  },
  {
    number: "04",
    title: "Pendampingan hingga serah terima kunci",
    description:
      "Didampingi penuh saat negosiasi, pengecekan surat di notaris, pengajuan Cash atau KPR, sampai akad selesai.",
  },
] as const;

const FAQ_ITEMS = [
  {
    question: "Kapan saya bisa mendapatkan titik lokasi tepat (shareloc)?",
    answer:
      "Untuk menjaga privasi pemilik rumah, halaman publik hanya menampilkan radius area umum (±500m). Titik lokasi tepat Google Maps kami kirimkan melalui WhatsApp setelah jadwal survei dikonfirmasi.",
  },
  {
    question: "Apakah bisa mengatur jadwal survei di akhir pekan?",
    answer:
      "Bisa. Sebagian besar pemilik rumah tersedia pada Sabtu dan Minggu. Cukup hubungi kami melalui WhatsApp minimal H-1 agar kami bisa memastikan kunci dan kesiapan lokasi.",
  },
  {
    question: "Biaya apa saja yang perlu disiapkan selain harga rumah?",
    answer:
      "Secara umum pembeli perlu menyiapkan uang muka (DP jika KPR), estimasi BPHTB, biaya AJB/notaris, serta biaya administrasi bank bila menggunakan KPR. Anda dapat melihat perkiraan kasarnya di kalkulator tiap halaman rumah.",
  },
  {
    question: "Apakah bisa dibantu jika ingin membeli lewat KPR?",
    answer:
      "Tentu. Kami membantu mengarahkan kelengkapan dokumen awal (KTP, KK, slip gaji, rekening koran) dan mendampingi proses koordinasi hingga SP3K terbit serta jadwal akad di bank.",
  },
  {
    question: "Apakah ada biaya konsultasi atau biaya survei?",
    answer:
      "Tidak ada. Konsultasi kriteria, pendampingan survei, maupun pengiriman rekomendasi alternatif rumah tidak dipungut biaya bagi calon pembeli.",
  },
] as const;

export default async function HomePage() {
  const [availableListings, soldPortfolio] = await Promise.all([
    propertyPublicService.list({ includeSold: false, sortBy: "newest" }),
    propertyPublicService.getSoldPortfolio(3),
  ]);

  const featuredListings = availableListings.slice(0, 6);
  const heroProperty = featuredListings[0];
  const readyCount = availableListings.filter(
    (p) => p.publicStatus === "AVAILABLE"
  ).length;

  const waGeneralUrl = buildWhatsAppUrl(
    `Halo ${siteConfig.brandName}, saya ingin berdiskusi tentang rencana mencari rumah.`
  );

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="border-b border-[#E6E2D8] bg-[#F7F5F0]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <div className="lg:col-span-7">
            <p className="text-sm font-semibold text-[#2F5D50]">
              {siteConfig.primaryCity}
            </p>
            <h1 className="mt-3 font-serif text-3xl leading-[1.15] font-semibold tracking-tight text-[#1F2421] sm:text-5xl">
              Cari rumah tenang dengan informasi yang jujur dan terarah.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#5C635E] sm:text-lg">
              {siteConfig.brandTagline} Setiap unit telah dikonfirmasi langsung
              ke pemilik sebelum ditayangkan.
            </p>

            <QuickSearchBox />
          </div>

          <div className="lg:col-span-5">
            {heroProperty && (
              <Link
                href={`/rumah/${heroProperty.slug}`}
                className="group relative block overflow-hidden rounded-2xl border border-[#E6E2D8] bg-white shadow-[0_12px_36px_-20px_rgba(31,36,33,0.18)]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFECE6] lg:aspect-[4/4.3]">
                  <Image
                    src={heroProperty.images[0]}
                    alt={heroProperty.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/55 to-transparent"
                  />
                  <div className="absolute inset-x-5 bottom-4 text-white">
                    <p className="text-xs font-medium text-white/85">
                      Pilihan Minggu Ini · {heroProperty.district}
                    </p>
                    <p className="mt-0.5 line-clamp-1 font-serif text-lg font-medium">
                      {heroProperty.title}
                    </p>
                  </div>
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* 2. Angka Kepercayaan Singkat */}
      <section className="border-b border-[#E6E2D8] bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-9 sm:px-6 md:grid-cols-4 md:gap-8">
          <div>
            <p className="tabular-nums-strict font-serif text-3xl font-semibold text-[#1F2421]">
              {readyCount}+
            </p>
            <p className="mt-1 text-sm text-[#5C635E]">Unit Siap Huni</p>
          </div>
          <div>
            <p className="tabular-nums-strict font-serif text-3xl font-semibold text-[#1F2421]">
              {soldPortfolio.length + 24}+
            </p>
            <p className="mt-1 text-sm text-[#5C635E]">Transaksi Selesai</p>
          </div>
          <div>
            <p className="tabular-nums-strict font-serif text-3xl font-semibold text-[#1F2421]">
              H-1
            </p>
            <p className="mt-1 text-sm text-[#5C635E]">
              Rata-rata Konfirmasi Survei
            </p>
          </div>
          <div>
            <p className="font-serif text-3xl font-semibold text-[#2F5D50]">
              100%
            </p>
            <p className="mt-1 text-sm text-[#5C635E]">
              Pendampingan Cash & KPR
            </p>
          </div>
        </div>
      </section>

      {/* 3. Pilihan Rumah Terbaru */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-serif text-2xl font-semibold tracking-tight text-[#1F2421] sm:text-3xl">
              Pilihan Rumah Terbaru
            </h2>
            <p className="mt-2 text-[15px] text-[#5C635E]">
              Ringkasan harga, luas, dan status terkini. Klik kartu untuk detail
              surat dan kalkulator KPR.
            </p>
          </div>
          <Link
            href="/rumah"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg border border-[#E6E2D8] bg-white px-4 text-[15px] font-medium text-[#1F2421] transition-colors hover:border-[#2F5D50] hover:text-[#2F5D50]"
          >
            <span>Lihat Semua Listing</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredListings.map((property) => (
            <ListingCard key={property.id} property={property} />
          ))}
        </div>
      </section>

      {/* 4. Cara Kerja Pembelian (4 Langkah Sederhana) */}
      <section
        id="cara-kerja"
        className="scroll-mt-20 border-y border-[#E6E2D8] bg-white"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <div className="max-w-2xl">
            <h2 className="font-serif text-2xl font-semibold tracking-tight text-[#1F2421] sm:text-3xl">
              Cara Kerja yang Sederhana
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-[#5C635E]">
              Dirancang agar Anda yang sibuk bekerja bisa membandingkan rumah
              secara tenang tanpa perlu berulang kali menanyakan hal dasar.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <div
                key={step.number}
                className="flex flex-col rounded-xl border border-[#E6E2D8] bg-[#F7F5F0]/70 p-5"
              >
                <span className="tabular-nums-strict font-serif text-2xl font-semibold text-[#C47A4B]">
                  {step.number}
                </span>
                <h3 className="mt-3 text-base font-semibold text-[#1F2421]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5C635E]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Profil Singkat & Komitmen Transparansi */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-sm font-semibold text-[#2F5D50]">
              Komitmen Transparansi
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-[#1F2421] sm:text-3xl">
              Membeli rumah adalah keputusan besar. Anda berhak tahu kondisi
              sebenarnya sejak awal.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#5C635E]">
              Bersama{" "}
              <strong className="font-semibold text-[#1F2421]">
                {siteConfig.consultantName}
              </strong>
              , setiap listing di {siteConfig.brandName} diperiksa langsung
              sebelum ditawarkan—mulai dari keaktifan unit, kejelasan surat,
              hingga lebar akses mobil di depan rumah.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
            {[
              {
                icon: SearchCheck,
                title: "Dikonfirmasi ke Pemilik",
                text: "Kami rutin mengecek ulang ketersediaan unit dan harga setiap bulan agar Anda tidak kecewa.",
              },
              {
                icon: FileCheck2,
                title: "Surat & Akses Jelas",
                text: "Informasi SHM/HGB, PBG/IMB, daya listrik, dan lebar jalan selalu tercantum apa adanya.",
              },
              {
                icon: ShieldCheck,
                title: "Privasi Terjaga",
                text: "Tidak ada spam. Nomor Anda hanya dipakai untuk koordinasi survei dan rekomendasi yang relevan.",
              },
              {
                icon: CalendarCheck,
                title: "Pendampingan Penuh",
                text: "Ditemani saat survei lokasi, negosiasi harga wajar, cek notaris, hingga serah terima kunci.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#E6E2D8] bg-white p-5"
                >
                  <Icon className="size-5 text-[#2F5D50]" />
                  <h3 className="mt-3 text-[15px] font-semibold text-[#1F2421]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5C635E]">
                    {item.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Portofolio Unit Terjual */}
      {soldPortfolio.length > 0 && (
        <section className="border-y border-[#E6E2D8] bg-[#EFECE6]/50">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-serif text-2xl font-semibold tracking-tight text-[#1F2421] sm:text-3xl">
                  Portofolio Unit Terjual
                </h2>
                <p className="mt-2 text-[15px] text-[#5C635E]">
                  Beberapa rumah yang telah selesai kami dampingi hingga serah
                  terima kunci.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2F5D50]">
                <CheckCircle2 className="size-4" />
                Proses Cash & KPR
              </span>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {soldPortfolio.map((property) => (
                <ListingCard key={property.id} property={property} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. FAQ Ringkas */}
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="text-center">
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-[#1F2421] sm:text-3xl">
            Pertanyaan yang Sering Ditanyakan
          </h2>
          <p className="mt-2 text-[15px] text-[#5C635E]">
            Hal-hal praktis sebelum Anda menjadwalkan survei lokasi.
          </p>
        </div>

        <div className="mt-8 divide-y divide-[#E6E2D8] rounded-2xl border border-[#E6E2D8] bg-white">
          {FAQ_ITEMS.map((item) => (
            <details key={item.question} className="group px-5 py-4 sm:px-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-1 text-left text-[15px] font-semibold text-[#1F2421] marker:content-none sm:text-base">
                <span>{item.question}</span>
                <ChevronDown className="size-4 shrink-0 text-[#5C635E] transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <p className="mt-2.5 pb-1 text-[15px] leading-relaxed text-[#5C635E]">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* 8. CTA Akhir */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20">
        <div className="rounded-2xl bg-[#2F5D50] px-6 py-10 text-white sm:px-10 sm:py-12">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">
                Belum menemukan rumah yang pas di katalog?
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-white/85">
                Titipkan area, kisaran budget, dan jumlah kamar yang Anda
                butuhkan. Kami akan kabari begitu ada unit yang benar-benar
                cocok.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/request"
                className="inline-flex h-12 items-center justify-center rounded-lg bg-white px-5 text-[15px] font-semibold text-[#2F5D50] transition-colors hover:bg-[#F7F5F0]"
              >
                Isi Form Titip Cari
              </Link>
              <a
                href={waGeneralUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/30 bg-transparent px-5 text-[15px] font-semibold text-white transition-colors hover:bg-white/10"
              >
                <MessageCircle className="size-4" />
                <span>Chat WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
