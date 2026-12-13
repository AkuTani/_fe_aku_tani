import {
  BookOpen,
  ChartColumn,
  CloudSun,
  Database,
  FlaskConical,
  Images,
  MapPin,
  Server,
  ShieldCheck,
  Sparkles,
  Waypoints,
} from "lucide-react";

const pipeline = [
  {
    number: "1.",
    title: "Registrasi & Pemetaan ADM4",
    icon: MapPin,
    description:
      "User memilih provinsi hingga desa. Backend memvalidasi dan menyimpan ADM4 sebagai kunci lokasi untuk BMKG.",
    code: 'adm4 = "31.75.09.1001"',
  },
  {
    number: "2.",
    title: "Autentikasi JWT",
    icon: ShieldCheck,
    description:
      "Password di-hash bcrypt, login menerbitkan JWT 7 hari. Endpoint suitability memakai ADM4 dari token, bukan dari request.",
    code: "Authorization: Bearer <jwt>",
  },
  {
    number: "3.",
    title: "Prakiraan BMKG",
    icon: CloudSun,
    description:
      "Backend memanggil API terbuka BMKG dengan timeout 10 detik dan memvalidasi format ADM4 sebelum request.",
    code: "GET /api/bmkg/weather?adm4=...",
  },
  {
    number: "4.",
    title: "Plant Resolver Berbasis Sumber",
    icon: Sparkles,
    description:
      "Nama tanaman dicari lewat alias. Jika belum ada, GBIF memvalidasi taksonomi, ECOCROP menyediakan suhu/pH/hujan, dan Claude mencari bulan tanam. Hasil disimpan sebagai source GROUNDED dengan source_refs.",
    code: 'source = "GROUNDED"',
  },
  {
    number: "5.",
    title: "Climate Matching",
    icon: ChartColumn,
    description:
      "Suhu optimal dibandingkan dengan prakiraan, batas absolut menjadi pengaman, lalu bulan tanam dan cahaya ikut dinilai. Data yang belum tersedia ditandai skipped, bukan ditebak.",
    code: "GET /api/plants/:id/suitability",
  },
  {
    number: "6.",
    title: "Forecast 1–3 Hari",
    icon: Waypoints,
    description:
      "Slot 3 jam dikelompokkan per tanggal lokal menjadi status suitable, not_suitable, atau unknown.",
    code: "GET /api/plants/:id/suitability/forecast",
  },
];

const endpoints = [
  { method: "POST", path: "/api/users/register", auth: "Publik" },
  { method: "POST", path: "/api/users/login", auth: "Publik" },
  { method: "GET", path: "/api/users/profile", auth: "Bearer" },
  { method: "GET", path: "/api/bmkg/weather?adm4=...", auth: "Publik" },
  { method: "GET", path: "/api/plant-sources?name=...", auth: "Publik" },
  { method: "GET", path: "/api/plants", auth: "Publik" },
  { method: "POST", path: "/api/plants/resolve", auth: "Bearer" },
  { method: "GET", path: "/api/plants/:id/suitability", auth: "Bearer" },
  {
    method: "GET",
    path: "/api/plants/:id/suitability/forecast?days=3",
    auth: "Bearer",
  },
];

const technologies = [
  {
    icon: Server,
    title: "NestJS 12",
    description: "REST API modular: users, plants, plant-sources, bmkg, ai",
  },
  {
    icon: Database,
    title: "Prisma 7 · MariaDB",
    description: "ORM + adapter MariaDB, pool 5 koneksi",
  },
  {
    icon: ShieldCheck,
    title: "JWT + Passport",
    description: "Bearer token 7 hari + bcrypt password",
  },
  {
    icon: CloudSun,
    title: "BMKG Public API",
    description: "Prakiraan slot 3 jam, timeout 10 detik",
  },
  {
    icon: Sparkles,
    title: "Gemini / Claude",
    description: "Deskripsi; Claude web search untuk bulan tanam",
  },
  {
    icon: Images,
    title: "Wikimedia Commons",
    description: "Foto tanaman dari API Commons",
  },
  {
    icon: BookOpen,
    title: "Swagger / OpenAPI",
    description: "Dokumentasi interaktif di /api/docs",
  },
  {
    icon: FlaskConical,
    title: "Vitest",
    description: "Unit test, e2e, dan coverage",
  },
];

export function Arsitektur() {
  return (
    <section
      id="cara-kerja"
      className="scroll-mt-20 bg-white px-5 py-24 text-[#1A1A1A] sm:px-8 sm:py-32"
    >
      <div className="mx-auto w-full max-w-[1120px]">
        <div className="text-center">
          <p
            data-motion="reveal"
            className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#3F7D26]"
          >
            Arsitektur &amp; Alur Kerja Teknis
          </p>
          <h2
            data-motion="reveal"
            className="mx-auto mt-4 max-w-[580px] text-[24px] font-bold leading-tight tracking-tight sm:text-[30px]"
          >
            Cara kerja sistem di balik setiap rekomendasi
          </h2>
          <p
            data-motion="reveal"
            className="mx-auto mt-4 max-w-[600px] text-[12px] leading-relaxed text-gray-500"
          >
            Dari registrasi wilayah, autentikasi JWT, prakiraan BMKG, hingga
            mesin kesesuaian tanaman dan profil grounded.
          </p>
        </div>

        <div className="mt-14 grid gap-4 sm:gap-5 lg:grid-cols-3">
          {pipeline.map((step) => {
            const Icon = step.icon;

            return (
              <div
                key={step.title}
                data-motion="reveal"
                className="rounded-xl border border-[#E7E8E0] bg-[#FAFAF8] p-5 sm:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] font-semibold text-[#1A1A1A]/75">
                    {step.number} {step.title}
                  </p>
                  <Icon size={15} className="shrink-0 text-[#4B6B00]" />
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-gray-500">
                  {step.description}
                </p>
                <div className="mt-5 overflow-hidden rounded-lg border border-[#E7E8E0] bg-white px-3 py-2 font-mono text-[10px] text-[#3F7D26]">
                  <span className="block truncate">{step.code}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div data-motion="reveal" className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#3F7D26]">
                API Utama
              </p>
              <h3 className="mt-2 text-[18px] font-semibold">
                Endpoint backend yang tersedia
              </h3>
            </div>
            <span className="font-mono text-[10px] text-gray-400">
              Swagger · /api/docs
            </span>
          </div>

          <div className="mt-5 overflow-hidden rounded-xl border border-[#E7E8E0] bg-white">
            {endpoints.map((endpoint, index) => (
              <div
                key={endpoint.path}
                className={`flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5 ${
                  index > 0 ? "border-t border-[#F0F0EB]" : ""
                }`}
              >
                <span
                  className={`w-12 shrink-0 font-mono text-[10px] font-semibold ${
                    endpoint.method === "GET"
                      ? "text-[#3F7D26]"
                      : "text-[#B7791F]"
                  }`}
                >
                  {endpoint.method}
                </span>
                <span className="min-w-0 flex-1 truncate font-mono text-[11.5px] text-[#1A1A1A]/80">
                  {endpoint.path}
                </span>
                <span className="rounded-full border border-[#E7E8E0] px-2 py-0.5 font-mono text-[9px] uppercase tracking-wide text-gray-400">
                  {endpoint.auth}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-4 text-[10px] leading-relaxed text-gray-400">
            Prakiraan dibatasi maksimal 3 hari. Resolve tanaman dibatasi 10
            request/jam, dan data yang tidak tersedia ditandai skipped.
          </p>
        </div>

        <div id="teknologi" className="mt-20 scroll-mt-24">
          <div data-motion="reveal" className="text-center">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#3F7D26]">
              Teknologi yang Digunakan
            </p>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {technologies.map((tech) => {
              const Icon = tech.icon;

              return (
                <div
                  key={tech.title}
                  data-motion="reveal"
                  className="rounded-xl border border-[#E7E8E0] bg-[#FAFAF8] p-5"
                >
                  <Icon size={15} className="text-[#4B6B00]" />
                  <p className="mt-4 text-[11.5px] font-semibold">
                    {tech.title}
                  </p>
                  <p className="mt-1.5 text-[10.5px] leading-relaxed text-gray-500">
                    {tech.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
