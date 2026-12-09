import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function Banner() {
  return (
    <section className="bg-[#F7F7F5] px-5 pb-24 pt-2 sm:px-8 sm:pb-32">
      <div
        data-motion="reveal"
        className="mx-auto w-full max-w-[960px] rounded-2xl border border-[#E7E8E0] bg-[#FAFAF8] px-8 py-14 text-center sm:px-14 sm:py-16"
      >
        <h2 className="mx-auto max-w-[480px] text-[24px] font-bold leading-tight tracking-tight sm:text-[28px]">
          Siap mengecek kecocokan iklim lahan Anda?
        </h2>
        <p className="mx-auto mt-4 max-w-[540px] text-[12px] leading-relaxed text-gray-500">
          Buat akun AkuTani dalam dua langkah singkat dan temukan komoditas
          terbaik untuk lokasi Anda.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/register"
            className="focus-ring inline-flex items-center gap-2 rounded-full bg-[#0A0A0A] px-5 py-2.5 text-[12px] font-semibold text-white transition hover:bg-[#1B2A10]"
          >
            Coba cek kecocokan tanaman
            <ArrowRight size={15} />
          </Link>
          <Link
            href="/login"
            className="focus-ring inline-flex items-center gap-2 rounded-full border border-[#D8D8D2] bg-white px-5 py-2.5 text-[12px] font-semibold text-[#1A1A1A] transition hover:border-[#B9C9A6] hover:text-[#3F7D26]"
          >
            Masuk akun
          </Link>
        </div>
      </div>
    </section>
  );
}
