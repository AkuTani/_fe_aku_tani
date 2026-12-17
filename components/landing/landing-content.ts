export type SpecimenId = "kangkung" | "cabai" | "pakcoy";

export type Specimen = {
  id: SpecimenId;
  name: string;
  scientificName: string;
  image: string;
  shortDescription: string;
  temp: [number, number];
  humidity: [number, number];
  sampleTemp: number;
  sampleHum: number;
  status: string;
  ok: boolean;
  note: string;
};

export const SPECIMENS: Specimen[] = [
  {
    id: "kangkung",
    name: "Kangkung",
    scientificName: "Ipomoea aquatica",
    image: "/landing/kangkung-specimen.jpg",
    shortDescription:
      "Sayuran daun cepat tumbuh di media lembap, cocok di pekarangan maupun media air.",
    temp: [24, 32],
    humidity: [60, 85],
    sampleTemp: 31,
    sampleHum: 78,
    status: "Sesuai",
    ok: true,
    note: "Suhu dan kelembapan berada di rentang optimal.",
  },
  {
    id: "cabai",
    name: "Cabai",
    scientificName: "Capsicum annuum",
    image: "/landing/cabai-specimen.jpg",
    shortDescription:
      "Komoditas buah yang menyukai lahan terbuka dan hangat dengan drainase baik.",
    temp: [21, 30],
    humidity: [60, 80],
    sampleTemp: 31,
    sampleHum: 78,
    status: "Perlu perhatian",
    ok: false,
    note: "Suhu 1°C di atas rentang. Kelembapan masih sesuai.",
  },
  {
    id: "pakcoy",
    name: "Pakcoy",
    scientificName: "Brassica rapa subsp. chinensis",
    image: "/landing/pakcoy-specimen.jpg",
    shortDescription:
      "Sayuran daun renyah dengan siklus panen singkat untuk rotasi tanam lahan sempit.",
    temp: [18, 28],
    humidity: [60, 80],
    sampleTemp: 31,
    sampleHum: 78,
    status: "Perlu naungan",
    ok: false,
    note: "Suhu 3°C di atas rentang. Pertimbangkan naungan saat siang.",
  },
];

export type Step = {
  number: string;
  title: string;
  description: string;
  tag: string;
};

export const STEPS: Step[] = [
  {
    number: "01",
    title: "Daftar & tandai lahan",
    description:
      "Pilih provinsi hingga desa. Kode ADM4 desa menjadi kunci pembacaan cuaca BMKG untuk lahanmu.",
    tag: "ADM4",
  },
  {
    number: "02",
    title: "Masuk ke dashboard",
    description:
      "Lihat telemetri BMKG terkini di lokasi: suhu, kelembapan, angin, dan curah hujan.",
    tag: "BMKG",
  },
  {
    number: "03",
    title: "Pilih atau tambah tanaman",
    description:
      "Cari komoditas di katalog. Belum ada? Profil agronomis disusun dari GBIF dan FAO ECOCROP.",
    tag: "Katalog",
  },
  {
    number: "04",
    title: "Baca skor kecocokan",
    description:
      "Lihat skor, alasan tiap parameter, dan prakiraan tiga hari sebelum memutuskan tanam.",
    tag: "Skor",
  },
];

export const FAQS = [
  {
    question: "Dari mana AkuTani mengambil data cuaca dan iklim?",
    answer:
      "AkuTani terhubung dengan API terbuka BMKG untuk membaca suhu udara, kelembapan relatif, kecepatan angin, dan prakiraan curah hujan sesuai kode wilayah administratif (ADM4) lokasi lahan Anda.",
  },
  {
    question:
      "Mengapa alamat saat daftar harus lengkap hingga kelurahan atau desa?",
    answer:
      "Prakiraan cuaca BMKG berbasis kode wilayah ADM4. Semakin lengkap wilayah yang dipilih, semakin presisi kode yang dipakai untuk mencocokkan kondisi iklim lahan Anda.",
  },
  {
    question: "Bagaimana AkuTani menghitung skor kecocokan tanaman?",
    answer:
      "Suhu optimal dibandingkan dengan prakiraan, batas suhu absolut menjadi pengaman, lalu cahaya dan bulan tanam ikut dinilai. Kelembapan, angin, dan hujan dipakai jika datanya tersedia; parameter kosong ditandai sebagai data terbatas, bukan ditebak.",
  },
  {
    question: "Dari mana data profil tanaman berasal?",
    answer:
      "Nama ilmiah dan nama daerah divalidasi lewat GBIF. Suhu, pH, curah hujan, dan siklus tanam berasal dari FAO ECOCROP. Bulan tanam dicari dengan bantuan AI dan sumber yang tercatat, lalu disimpan di source_refs dan belum diverifikasi manusia.",
  },
  {
    question: "Bagaimana AkuTani mendeteksi hama dari foto?",
    answer:
      "Foto dikompres di perangkat lalu dikirim ke layanan inferensi YOLO11n. Model mengembalikan kotak deteksi, kelas, dan confidence untuk 12 kelas fauna AgroPest-12. Hasilnya dipetakan ke katalog hama; saran pengendalian berasal dari katalog dengan bantuan AI sebagai pelengkap, dan selalu memiliki fallback deterministik.",
  },
  {
    question: "Apakah hasil pindai hama bisa dijadikan diagnosis final?",
    answer:
      "Belum. Model masih berstatus provisional dan dilatih pada 12 kelas fauna, belum diuji menyeluruh pada foto ponsel lapangan. Hasil pindai adalah perkiraan awal; verifikasi langsung dengan penyuluh pertanian sebelum mengambil tindakan, terutama penggunaan pestisida.",
  },
  {
    question: "Apakah data cuaca diperbarui secara berkala?",
    answer:
      "Ya. Data prakiraan diambil dari BMKG dan diperbarui mengikuti jadwal pembaruan API serta cache aplikasi, sehingga rekomendasi tetap relevan dengan kondisi terkini.",
  },
  {
    question: "Komoditas apa saja yang dapat dianalisis di AkuTani?",
    answer:
      "AkuTani mendukung berbagai komoditas hortikultura dan pangan yang datanya tersedia, mulai dari padi, sayuran, hingga tanaman buah. Anda juga dapat mencari komoditas baru untuk ditambahkan ke katalog.",
  },
];

export const NAV_LINKS = [
  { href: "#meja-uji", label: "Meja Uji", chapter: 1 },
  { href: "#iklim-lokal", label: "Iklim Lokal", chapter: 2 },
  { href: "#pindai-hama", label: "Pindai Hama", chapter: 3 },
  { href: "#cara-kerja", label: "Cara Kerja", chapter: 4 },
  { href: "#faq", label: "FAQ", chapter: 6 },
];

export const RAIL_CHAPTERS = [
  { id: "beranda", short: "00", label: "Pembuka", href: "#beranda" },
  { id: "meja-uji", short: "01", label: "Meja Uji Tumbuh", href: "#meja-uji" },
  { id: "iklim-lokal", short: "02", label: "Iklim Lokal", href: "#iklim-lokal" },
  { id: "pindai-hama", short: "03", label: "Pindai Hama", href: "#pindai-hama" },
  { id: "cara-kerja", short: "04", label: "Cara Kerja", href: "#cara-kerja" },
  { id: "penutup", short: "05", label: "Saatnya Menanam", href: "#penutup" },
];

export const HERO_CHAPTER_PREVIEWS = [
  {
    number: "01",
    title: "Meja Uji Tumbuh",
    description: "Bandingkan kebutuhan tanaman dengan kondisi lahan.",
    href: "#meja-uji",
  },
  {
    number: "02",
    title: "Iklim Lokal",
    description: "Cuaca desa Anda, dari data BMKG per ADM4.",
    href: "#iklim-lokal",
  },
  {
    number: "03",
    title: "Pindai Hama",
    description: "Deteksi hama dari foto daun dengan YOLO11n.",
    href: "#pindai-hama",
  },
  {
    number: "04",
    title: "Cara Kerja",
    description: "Empat langkah dari alamat ke keputusan tanam.",
    href: "#cara-kerja",
  },
];

export const WEATHER_SAMPLE = [
  { label: "Suhu", value: "31°C", icon: "temp" },
  { label: "Kelembapan", value: "78%", icon: "humidity" },
  { label: "Angin", value: "11 km/j", icon: "wind" },
  { label: "Curah hujan", value: "1,2 mm", icon: "rain" },
] as const;

export const PEST_STATS = [
  { label: "mAP50", value: "75,1%" },
  { label: "Presisi", value: "77,7%" },
  { label: "Recall", value: "74,8%" },
  { label: "Kelas", value: "12" },
];

export const PEST_CLASSES = [
  { name: "Ulat", isPest: true },
  { name: "Kumbang moncong", isPest: true },
  { name: "Ngengat", isPest: true },
  { name: "Belalang", isPest: true },
  { name: "Siput bercangkang", isPest: true },
  { name: "Siput tanpa cangkang", isPest: true },
  { name: "Semut", isPest: true },
  { name: "Kumbang", isPest: true },
  { name: "Cocopet", isPest: true },
  { name: "Lebah", isPest: false },
  { name: "Cacing tanah", isPest: false },
  { name: "Tawon", isPest: false },
];
