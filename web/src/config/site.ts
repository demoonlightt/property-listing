export const siteConfig = {
  brandName: "RumahTeduh",
  brandTagline: "Informasi jujur, surat jelas, proses tenang hingga serah terima kunci.",
  consultantName: "Hendra Wijaya",
  consultantRole: "Konsultan Properti Pribadi",
  whatsappNumber: "6281298765432",
  phoneDisplay: "+62 812-9876-5432",
  email: "halo@rumahteduh.id",
  officeAddress: "Ruko Emerald Park Blok B-12, Bintaro Sektor 9, Tangerang Selatan",
  operatingHours: "Senin – Minggu, 09.00 – 19.00 WIB",
  surveyHours: "Tersedia jadwal survei akhir pekan dengan konfirmasi H-1",
  primaryCity: "Tangerang Selatan & Sekitarnya",
  serviceAreas: [
    "Bintaro",
    "Pondok Aren",
    "Ciputat",
    "Pamulang",
    "Serpong",
    "BSD City",
    "Cinere",
  ],
  disclaimer:
    "Angka cicilan KPR, BPHTB, dan biaya notaris pada situs ini merupakan simulasi awal. Perhitungan final mengikuti ketentuan bank dan notaris terkait.",
  siteUrl: "https://rumahteduh.id",
} as const;

export type SiteConfig = typeof siteConfig;
