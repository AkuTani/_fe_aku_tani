import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { MejaUjiTumbuh } from "@/meja-uji-tumbuh/react/MejaUjiTumbuh";
import { AnatomyMotion } from "./anatomy-motion";

const steps = [
  {
    number: "01",
    title: "Pilih tanaman",
    description: "Kangkung, cabai, atau pakcoy dari rak.",
  },
  {
    number: "02",
    title: "Bandingkan kebutuhan",
    description: "Lihat rentang suhu dan kelembapan yang ideal.",
  },
  {
    number: "03",
    title: "Ambil keputusan",
    description:
      "Tahu mana yang sudah sesuai dan mana yang perlu naungan.",
  },
];

export default function AnatomyPage() {
  return (
    <section
      id="anatomy"
      className="scroll-mt-20 bg-[#F7F7F5] px-5 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto w-full max-w-[1240px]">
        <div className="rounded-[28px] border border-[#E7E8E0] bg-[#FAFAF8] p-6 sm:p-10 lg:p-12">
          <div className="flex items-center justify-between border-b border-[#E7E8E0] pb-5">
            <p
              data-motion="reveal"
              className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#6B6B6B]"
            >
              AkuTani · Cara Kerja
            </p>
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-[#6B6B6B] sm:block">
              Anatomi Komoditas
            </span>
          </div>

          <AnatomyMotion>
            <div className="mt-10 grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
              <div data-anatomy="card" className="min-w-0">
                <MejaUjiTumbuh />
              </div>

              <div>
                <p
                  data-anatomy="copy"
                  className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#4F5F1F]"
                >
                  Cara Kerja
                </p>

                <h2
                  data-anatomy="copy"
                  className="mt-5 text-[clamp(32px,10vw,42px)] font-bold leading-[0.95] tracking-tight sm:text-[56px]"
                >
                  Bukan menebak.
                  <br />
                  <span className="text-[#4F6B1C]">Mencocokkan.</span>
                </h2>

                <p
                  data-anatomy="copy"
                  className="mt-6 max-w-[460px] text-[15px] leading-relaxed text-gray-500"
                >
                  Kebutuhan tanaman di satu sisi, iklim di sekitarmu di sisi
                  lain. AkuTani menunjukkan apa yang sudah sesuai dan apa yang
                  perlu disiapkan sebelum mulai menanam.
                </p>

                <div className="mt-9 space-y-5">
                  {steps.map((step) => (
                    <div
                      key={step.number}
                      data-anatomy="copy"
                      className="flex gap-4"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF3DC] font-mono text-[11px] font-bold text-[#3F5A1E]">
                        {step.number}
                      </span>
                      <div>
                        <h3 className="text-[15px] font-semibold">
                          {step.title}
                        </h3>
                        <p className="mt-1 max-w-[380px] text-[13.5px] leading-relaxed text-gray-500">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <Link
                  data-anatomy="cta"
                  href="/register"
                  className="focus-ring mt-9 inline-flex items-center gap-2 rounded-full bg-[#0A0A0A] px-6 py-3 text-[13px] font-semibold text-white transition hover:bg-[#1B2A10]"
                >
                  Cek kecocokan tanamanmu
                  <ArrowRight size={15} />
                </Link>

                <p
                  data-anatomy="copy"
                  className="mt-5 max-w-[300px] text-[12px] leading-relaxed text-[#6B6B6B]"
                >
                  Ilustrasi dengan data contoh. Hasil sesungguhnya menyesuaikan
                  lokasi, cuaca, dan perawatan.
                </p>
              </div>
            </div>
          </AnatomyMotion>
        </div>
      </div>
    </section>
  );
}
