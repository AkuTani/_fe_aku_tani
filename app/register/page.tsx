import { Leaf } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import RegisterForm from "./register-form";
import RegisterMotion from "./register-motion";

export const metadata: Metadata = {
  title: "Daftar | Aku Tani",
  description: "Daftar akun portal petani Aku Tani.",
};

type JsonKind = "plain" | "key" | "string" | "number";
type JsonToken = [text: string, kind: JsonKind];

const TOKEN_CLASS: Record<JsonKind, string> = {
  plain: "text-white/30",
  key: "text-white/85",
  string: "text-[#9BD267]",
  number: "text-[#E2A45C]",
};

const JSON_LINES: JsonToken[][] = [
  [["{", "plain"]],
  [
    ["  ", "plain"],
    ['"lokasi"', "key"],
    [": {", "plain"],
  ],
  [
    ["    ", "plain"],
    ['"provinsi"', "key"],
    [": ", "plain"],
    ['"Jawa Timur"', "string"],
    [",", "plain"],
  ],
  [
    ["    ", "plain"],
    ['"kotkab"', "key"],
    [": ", "plain"],
    ['"Kota Batu"', "string"],
    [",", "plain"],
  ],
  [
    ["    ", "plain"],
    ['"kecamatan"', "key"],
    [": ", "plain"],
    ['"Bumiaji"', "string"],
    [",", "plain"],
  ],
  [
    ["    ", "plain"],
    ['"desa"', "key"],
    [": ", "plain"],
    ['"Punten"', "string"],
  ],
  [["  },", "plain"]],
  [
    ["  ", "plain"],
    ['"cuaca"', "key"],
    [": {", "plain"],
  ],
  [
    ["    ", "plain"],
    ['"suhu_c"', "key"],
    [": ", "plain"],
    ["19", "number"],
    [",", "plain"],
  ],
  [
    ["    ", "plain"],
    ['"kelembapan_persen"', "key"],
    [": ", "plain"],
    ["74", "number"],
    [",", "plain"],
  ],
  [
    ["    ", "plain"],
    ['"kondisi"', "key"],
    [": ", "plain"],
    ['"Cerah Berawan"', "string"],
    [",", "plain"],
  ],
  [
    ["    ", "plain"],
    ['"curah_hujan_mm"', "key"],
    [": ", "plain"],
    ["1.2", "number"],
    [",", "plain"],
  ],
  [
    ["    ", "plain"],
    ['"angin_kmj"', "key"],
    [": ", "plain"],
    ["11", "number"],
  ],
  [["  },", "plain"]],
  [
    ["  ", "plain"],
    ['"akutani_match"', "key"],
    [": [", "plain"],
  ],
  [
    ["    ", "plain"],
    ["{ ", "plain"],
    ['"tanaman"', "key"],
    [": ", "plain"],
    ['"Kentang Granola"', "string"],
    [", ", "plain"],
    ['"suitable"', "key"],
    [": ", "plain"],
    ["true", "string"],
    [" },", "plain"],
  ],
  [
    ["    ", "plain"],
    ["{ ", "plain"],
    ['"tanaman"', "key"],
    [": ", "plain"],
    ['"Stroberi Mencir"', "string"],
    [", ", "plain"],
    ['"suitable"', "key"],
    [": ", "plain"],
    ["false", "string"],
    [" }", "plain"],
  ],
  [["  ]", "plain"]],
  [["}", "plain"]],
];

function ApiPreview() {
  return (
    <section
      data-anim="reg-api-card"
      className="hidden flex-col rounded-[24px] bg-[#0A0A0A] p-6 text-white sm:p-7 lg:flex"
    >
      <div className="flex items-center gap-3 border-b border-white/10 pb-5">
        <span className="shrink-0 rounded-md bg-[#14320D] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wide text-[#8BD267]">
          GET
        </span>
        <span className="truncate font-mono text-[12px] text-white/70">
          /publik/prakiraan-cuaca?adm4=35.79.02.2001
        </span>
        <span className="ml-auto flex shrink-0 items-center gap-2 font-mono text-[11px] text-[#8BD267]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#8BD267]" />
          200 OK
        </span>
      </div>

      <div className="mt-5 flex items-center justify-between gap-4">
        <h2 className="text-[15px] font-semibold">
          Contoh Response Data Cuaca BMKG
        </h2>
        <span className="font-mono text-[12px] text-white/45">
          application/json
        </span>
      </div>

      <div className="mt-4 flex-1 overflow-hidden rounded-xl border border-white/10 bg-[#151515] p-5">
        <div className="font-mono text-[13px] leading-[1.7]">
          {JSON_LINES.map((line, lineIndex) => (
            <div key={lineIndex} className="whitespace-pre">
              {line.map(([text, kind], tokenIndex) => (
                <span key={tokenIndex} className={TOKEN_CLASS[kind]}>
                  {text}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-4 border-t border-white/10 pt-4 font-mono text-[11px]">
        <span className="text-white/45">Sumber: API Terbuka BMKG</span>
        <span className="text-[#8BD267]">42 ms</span>
      </div>
    </section>
  );
}

export default function RegisterPage() {
  return (
    <RegisterMotion className="min-h-svh bg-white text-[#1A1A1A]">
      <div className="mx-auto flex min-h-svh w-full max-w-[1500px] flex-col px-5 py-6 sm:px-8 lg:px-12">
        <header
          data-anim="reg-header"
          className="flex items-center justify-between gap-4"
        >
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-dashed border-[#3F7D26]/60 text-[#3F7D26]">
              <Leaf size={18} />
            </span>
            <span className="text-lg font-bold tracking-tight">AkuTani</span>
            <span className="rounded-full border border-gray-300 px-2 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-gray-500">
              Logo
            </span>
          </Link>

          <Link
            href="/login"
            className="text-sm font-medium text-gray-700 transition hover:text-[#3F7D26]"
          >
            Masuk akun
          </Link>
        </header>

        <div className="flex flex-1 items-center py-10 lg:py-14">
          <div className="mx-auto grid w-full max-w-[1340px] items-stretch gap-7 lg:grid-cols-2">
            <section
              data-anim="reg-form-card"
              className="flex flex-col rounded-[24px]  p-7  sm:p-9"
            >
              <Suspense fallback={<div className="min-h-[560px]" />}>
                <RegisterForm />
              </Suspense>
            </section>

            <ApiPreview />
          </div>
        </div>

        <footer
          data-anim="reg-footer"
          className="flex items-center justify-between gap-4 border-t border-[#DDDDD8] pt-5 text-xs text-gray-400"
        >
          <span>© 2026 AkuTani</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.3em]">
            Iklim · Tanaman · Presisi
          </span>
        </footer>
      </div>
    </RegisterMotion>
  );
}
