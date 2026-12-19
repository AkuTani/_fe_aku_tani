import { MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "./login-form";
import LoginMotion from "./login-motion";
import Image from "next/image";
import UserLocationLabel from "./user-location-label";
import { getWeather } from "./weather";

export const metadata: Metadata = {
  title: "Masuk | Aku Tani",
  description: "Masuk ke portal petani Aku Tani.",
  robots: {
    index: false,
    follow: false,
  },
};

const CROPS = [
  {
    name: "Padi",
    detail: "Oryza Sativa L · Curah hujan sedang",
    match: 94,
  },
  {
    name: "Cabai Rawit Merah",
    detail: "Suhu ideal 22–28°C · Drainase tanah gembur",
    match: 89,
  },
];

export default async function LoginPage() {
  const weather = await getWeather();

  return (
    <LoginMotion className="min-h-svh bg-[#F7F7F5] text-[#171717]">
      <div className="grid grid-cols-1 min-h-svh w-full overflow-hidden bg-[#F7F7F5] lg:grid-cols-[minmax(0,44fr)_minmax(0,56fr)]">
        <section className="flex flex-col bg-[#F7F7F5] px-6 py-7 sm:px-10 sm:py-9 lg:px-12">
          <header className="flex items-center justify-between gap-4">
            <Link
              href="/"
              className="focus-ring flex items-center gap-2.5 rounded-full"
              data-anim="brand"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DCEAC0] bg-white text-[#3F7D26]">
                <Image
                  src={"/logo.png"}
                  alt="Logo"
                  width={100}
                  height={100}
                  priority
                ></Image>
              </span>
              <span className="text-lg font-bold tracking-tight">AkuTani</span>
            </Link>

            <Link
              href="/register"
              data-anim="register-link"
              className="focus-ring rounded-full text-sm font-medium text-[#5E6660] transition hover:text-[#3F7D26]"
            >
              Daftar akun
            </Link>
          </header>

          <div className="flex flex-1 flex-col justify-center py-12">
            <div className="mx-auto w-full max-w-[430px]">
              <h1
                data-anim="heading"
                className="font-serif text-[clamp(2.3rem,3.8vw,3.05rem)] font-medium leading-[1.02] tracking-[-0.025em] text-[#171717]"
              >
                Masuk ke <em className="italic text-[#9A4A2C]">akun</em> Anda
              </h1>
              <p
                data-anim="subheading"
                className="mt-3 max-w-[360px] text-[15px] leading-relaxed text-[#6B6B6B]"
              >
                Cari tahu tanaman yang sesuai dengan kondisi iklim lahan anda
                hari ini.
              </p>

              <LoginForm />
            </div>
          </div>

          <footer
            data-anim="left-footer"
            className="flex items-center justify-between gap-4 border-t border-[#E7E8E0] pt-5 text-xs text-[#8A928B]"
          >
            <span>© 2026 AkuTani</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.3em]">
              Iklim · Tanaman · Presisi
            </span>
          </footer>
        </section>

        <section className="instrument-panel relative hidden flex-col overflow-hidden bg-[#0E1511] px-10 py-9 text-white lg:flex lg:px-14">
          <header className="relative z-10 flex items-center justify-between gap-4">
            <span
              data-anim="live-badge"
              className="flex items-center gap-2 font-mono text-[11px] tracking-[0.08em] text-[#8BD267]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#8BD267]" />
              Data iklim real-time
            </span>

            <span className="" data-anim="location">
              <UserLocationLabel />
            </span>
          </header>

          <div className="relative z-10 flex flex-1 flex-col justify-center py-12">
            <div className="max-w-full">
              <h2
                data-anim="hero"
                className="font-serif text-[clamp(2.5rem,4vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.025em] xl:text-[56px]"
              >
                Tanam <em className="italic text-[#E2A06D]">tepat waktu,</em>{" "}
                selaras dengan iklim saat ini.
              </h2>
              <p
                data-anim="hero-desc"
                className="mt-6 max-w-[560px] text-[15px] leading-relaxed text-white/55"
              >
                AkuTani membaca suhu, kelembapan, dan pola curah hujan lokal
                untuk mencocokkan Tanaman apa yang paling cocok di lokasi anda.
              </p>

              <div
                data-anim="weather-card"
                className="mt-10 w-full rounded-[26px] border border-white/10 bg-white/[0.04] p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                  <span className="inline-flex items-center gap-2 text-[15px] font-semibold">
                    <MapPin size={16} className="text-[#8BD267]" />
                    {weather.location}
                  </span>
                  <span className="font-mono text-[11px] text-white/45">
                    {weather.temperature}
                    <span className="mx-1.5 text-white/20">·</span>
                    {weather.humidity}
                    <span className="mx-1.5 text-white/20">·</span>
                    <span className="text-[#8BD267]">{weather.condition}</span>
                  </span>
                </div>

                <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
                  {CROPS.map((crop) => (
                    <div
                      key={crop.name}
                      data-anim="crop-row"
                      className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0B120E]/80 px-4 py-3.5"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">{crop.name}</p>
                        <p className="mt-0.5 text-xs text-white/45">
                          {crop.detail}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-[#33552A] bg-[#152410] px-3 py-1 font-mono text-[10px] font-medium text-[#8BD267]">
                        {crop.match}% Cocok
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <footer
            data-anim="right-footer"
            className="relative z-10 flex items-center justify-between gap-4 border-t border-white/10 pt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/35"
          >
            <span>
              Pembaruan data BMKG
              {weather.updatedAt ? ` · ${weather.updatedAt} WIB` : ""}
            </span>
            <span>34 Provinsi</span>
          </footer>
        </section>
      </div>
    </LoginMotion>
  );
}
