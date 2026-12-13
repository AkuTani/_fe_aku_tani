import {
  BookOpen,
  ChartColumn,
  CloudSun,
  Database,
  MapPin,
  Sparkles,
} from "lucide-react";

const points = [
  {
    icon: MapPin,
    title: "Berbasis lokasi, bukan rata-rata",
    description:
      "Suhu, kelembapan, angin, curah hujan, dan bulan tanam dibandingkan dengan kondisi lahan Anda saat ini.",
  },
  {
    icon: Sparkles,
    title: "Profil tanaman dari sumber terverifikasi",
    description:
      "GBIF memvalidasi nama ilmiah, ECOCROP menyediakan suhu, pH, hujan, dan siklus tanam, lalu Claude mencari bulan tanam dengan sumber yang tercatat.",
  },
  {
    icon: Database,
    title: "Katalog yang tumbuh bersama petani",
    description:
      "Setiap tanaman baru yang dicari menambah profil grounded di database AkuTani, lengkap dengan source_refs yang bisa diaudit.",
  },
];

const sources = [
  {
    icon: BookOpen,
    title: "Profil tanaman",
    detail: "GBIF + FAO ECOCROP",
    badge: "GROUNDED",
  },
  {
    icon: CloudSun,
    title: "Iklim lokal",
    detail: "BMKG · prakiraan slot 3 jam",
    badge: "BMKG",
  },
  {
    icon: ChartColumn,
    title: "Skor kecocokan",
    detail: "Suhu optimal · batas absolut · cahaya · bulan",
    badge: "MATCH",
  },
];

const checks = ["Suhu optimal ✓", "Batas absolut ✓", "Cahaya ✓", "Bulan tanam ✓"];

export function TentangAkutani() {
  return (
    <section
      id="tentang"
      className="scroll-mt-20 bg-white px-5 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto grid w-full max-w-[1120px] grid-cols-1 items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="min-w-0">
          <p
            data-motion="reveal"
            className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#4B6B00]"
          >
            Tentang AkuTani
          </p>
          <h2
            data-motion="reveal"
            className="mt-4 max-w-[560px] text-[26px] font-bold leading-[1.15] tracking-tight sm:text-[34px]"
          >
            Tahu tanaman cocok atau tidak, sebelum musim berjalan.
          </h2>
          <p
            data-motion="reveal"
            className="mt-5 max-w-[520px] text-[13px] leading-relaxed text-gray-500 sm:text-sm"
          >
            AkuTani adalah sistem pencocokan tanaman dengan iklim lokal. Kami
            memadukan profil agronomis tanaman, prakiraan cuaca BMKG, dan
            analisis sumber data untuk menjawab satu hal: apakah tanaman ini
            layak ditanam di lahan Anda sekarang?
          </p>

          <div className="mt-10 space-y-7">
            {points.map((point) => {
              const Icon = point.icon;

              return (
                <div
                  key={point.title}
                  data-motion="reveal"
                  className="flex gap-4"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E7E8E0] bg-[#FAFAF8] text-[#4B6B00]">
                    <Icon size={17} />
                  </span>
                  <div>
                    <h3 className="text-[14px] font-semibold">{point.title}</h3>
                    <p className="mt-1.5 max-w-[450px] text-[12px] leading-relaxed text-gray-500">
                      {point.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div
          data-motion="reveal"
          className="min-w-0 rounded-2xl border border-[#E7E8E0] bg-[#FAFAF8] p-6 sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#6B6B6B]">
              Dari sumber ke keputusan
            </p>
            <span className="rounded-full border border-[#D9E4C9] bg-white px-2.5 py-1 font-mono text-[11px] text-[#4B6B00]">
              3 sumber data
            </span>
          </div>

          <div className="mt-5 space-y-2.5">
            {sources.map((source) => {
              const Icon = source.icon;

              return (
                <div
                  key={source.title}
                  className="flex items-center gap-3 rounded-xl border border-[#E7E8E0] bg-white px-4 py-3.5"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF3DC] text-[#4B6B00]">
                    <Icon size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-semibold">{source.title}</p>
                    <p className="mt-0.5 truncate text-[12px] text-[#6B6B6B]">
                      {source.detail}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#E0E0DA] px-2 py-0.5 font-mono text-[11px] tracking-wide text-[#6B6B6B]">
                    {source.badge}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="my-4 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[#6B6B6B]">
            <span className="h-px flex-1 bg-[#E7E8E0]" />
            dianalisis menjadi
            <span className="h-px flex-1 bg-[#E7E8E0]" />
          </div>

          <div className="rounded-xl bg-[#0A0A0A] p-5 text-white">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[13px] font-semibold">Oryza Sativa L.</p>
                <p className="mt-1 text-[12px] text-white/60">
                  Suhu 20-25°C · RH 76% · Matahari Penuh
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-[#33552A] bg-[#152410] px-2.5 py-1 font-mono text-[11px] text-[#8BD267]">
                Suitable: true
              </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-white/10 pt-3">
              {checks.map((check) => (
                <span
                  key={check}
                  className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[11px] text-white/60"
                >
                  {check}
                </span>
              ))}
            </div>
          </div>

          <p className="mt-4 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6B6B]">
            Setiap tanaman baru = +1 profil di katalog
          </p>
        </div>
      </div>
    </section>
  );
}
