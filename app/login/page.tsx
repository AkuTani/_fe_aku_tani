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
    <LoginMotion className="min-h-svh bg-white text-[#0A0A0A]">
      <div className="grid min-h-svh w-full overflow-hidden bg-white lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)]">
        {/* Panel kiri: form login */}
        <section className="flex flex-col bg-white px-6 py-7 sm:px-10 sm:py-9 lg:px-12">
          <header className="flex items-center justify-between gap-4">
            <Link
              href="/"
              className="flex items-center gap-2"
              data-anim="brand"
            >
              <span className="flex h-15 w-15 items-center justify-center rounded-lg  border-[#3F7D26]/60 text-[#3F7D26]">
                <Image
                  src={"/logo.png"}
                  alt="Logo"
                  width={100}
                  height={100}
                ></Image>
              </span>
              <span className="text-lg font-bold tracking-tight">AkuTani</span>
            </Link>

            <Link
              href="/register"
              data-anim="register-link"
              className="text-sm font-medium text-gray-600 transition hover:text-[#3F7D26]"
            >
              Daftar akun
            </Link>
          </header>

          <div className="flex flex-1 flex-col justify-center py-12">
            <div className="mx-auto w-full max-w-[430px]">
              <h1
                data-anim="heading"
                className="text-[34px] font-bold leading-tight tracking-tight sm:text-[42px]"
              >
                Masuk ke akun Anda
              </h1>
              <p
                data-anim="subheading"
                className="mt-3 max-w-[360px] text-[15px] leading-relaxed text-gray-500"
              >
                Cari tahu tanaman yang sesuai dengan kondisi iklim lahan anda
                hari ini.
              </p>

              <LoginForm />
            </div>
          </div>

          <footer
            data-anim="left-footer"
            className="flex items-center justify-between gap-4 border-t border-gray-200 pt-5 text-xs text-gray-400"
          >
            <span>© 2026 AkuTani</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.3em]">
              Iklim · Tanaman · Presisi
            </span>
          </footer>
        </section>

        {/* Panel kanan: visual iklim */}
        <section className="relative hidden flex-col bg-[#0A0A0A] px-10 py-9 text-white lg:flex lg:px-14">
          <header className="flex items-center justify-between gap-4">
            <span
              data-anim="live-badge"
              className="flex items-center gap-1 font-mono text-[11px] tracking-[0.08em] text-white/40"
            >
              Data iklim real-time
            </span>

            <span className="" data-anim="location">
              <UserLocationLabel />
            </span>
          </header>

          <div className="flex flex-1 flex-col justify-center py-12">
            <div className="max-w-full">
              <h2
                data-anim="hero"
                className="text-[44px] font-bold leading-[1.05] tracking-tight xl:text-[56px]"
              >
                Tanam tepat waktu, selaras dengan iklim saat ini.
              </h2>
              <p
                data-anim="hero-desc"
                className="mt-6 max-w-[560px] text-[15px] leading-relaxed text-white/50"
              >
                AkuTani membaca suhu, kelembapan, dan pola curah hujan lokal
                untuk mencocokkan Tanaman apa yang paling cocok di lokasi anda.
              </p>

              <div
                data-anim="weather-card"
                className="mt-10 w-full rounded-2xl border border-white/10 bg-[#111111] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                  <span className="inline-flex items-center gap-2 text-[15px] font-semibold">
                    <MapPin size={16} className="text-[#55ff00]" />
                    {weather.location}
                  </span>
                  <span className="font-mono text-[11px] text-white/45">
                    {weather.temperature}
                    <span className="mx-1.5 text-white/20">·</span>
                    {weather.humidity}
                    <span className="mx-1.5 text-white/20">·</span>
                    <span className="text-[#55ff00]">{weather.condition}</span>
                  </span>
                </div>

                <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
                  {CROPS.map((crop) => (
                    <div
                      key={crop.name}
                      data-anim="crop-row"
                      className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0B0B0B] px-4 py-3.5"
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
            className="flex items-center justify-between gap-4 border-t border-white/10 pt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/35"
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
