import { ChartColumn, KeyRound, Search, UserPlus } from "lucide-react";

const steps = [
  {
    label: "Tahap 1",
    icon: UserPlus,
    title: "Daftar Akun & Alamat",
    description:
      "Isi username, email, password, lalu lengkapi lokasi lahan dari provinsi hingga desa.",
  },
  {
    label: "Tahap 2",
    icon: KeyRound,
    title: "Masuk ke AkuTani",
    description:
      "Login menggunakan email dan kata sandi untuk membuka profil wilayah lahan Anda.",
  },
  {
    label: "Tahap 3",
    icon: Search,
    title: "Cari Tanaman",
    description:
      "Cari nama komoditas atau varietas yang ingin Anda tanam pada musim ini.",
  },
  {
    label: "Tahap 4",
    icon: ChartColumn,
    title: "Analisis Kecocokan",
    description:
      "Dapatkan skor kecocokan (%) serta rincian kesesuaian suhu dan kelembapan.",
  },
];

export function AlurPenggunaan() {
  return (
    <section
      id="alur-pengguna"
      className="scroll-mt-20 bg-white px-5 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto w-full max-w-[1120px]">
        <div className="text-center">
          <p
            data-motion="reveal"
            className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#7C9C3C]"
          >
            Alur Penggunaan
          </p>
          <h2
            data-motion="reveal"
            className="mx-auto mt-4 max-w-[520px] text-[24px] font-bold leading-tight tracking-tight sm:text-[30px]"
          >
            Empat langkah dari pendaftaran hingga hasil analisis
          </h2>
          <p
            data-motion="reveal"
            className="mx-auto mt-4 max-w-[540px] text-[12px] leading-relaxed text-gray-500"
          >
            Dirancang ringkas agar petani dan pengelola lahan bisa langsung
            memeriksa kecocokan komoditas.
          </p>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <div
                key={step.label}
                data-motion="reveal"
                className="rounded-xl border border-[#ECECE7] bg-[#FAFAF8] p-5 sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF3DC] text-[#4B6B00]">
                    <Icon size={17} />
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-gray-400">
                    {step.label}
                  </span>
                </div>
                <h3 className="mt-5 text-[13px] font-semibold">{step.title}</h3>
                <p className="mt-2 text-[11px] leading-relaxed text-gray-500">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
