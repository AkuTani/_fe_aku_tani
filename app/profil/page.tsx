"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  LogOut,
  Mail,
  MapPin,
  PencilLine,
  ShieldCheck,
  Sprout,
  UserRound,
} from "lucide-react";
import { useSession } from "@/lib/use-session";
import { useRegionName } from "@/lib/use-region";
import { SiteNav } from "@/components/site-nav";

export default function ProfilPage() {
  const router = useRouter();
  const { user, loading } = useSession();
  const { region, loading: regionLoading } = useRegionName(user);

  const initials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : undefined;

  const joined = user
    ? new Date(user.created_at).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const regionChip = region?.district
    ? [region.district, region.regency].filter(Boolean).join(", ")
    : regionLoading
      ? "Memuat wilayah..."
      : `Kode wilayah ${user?.adm4 ?? "-"}`;

  const regionFull =
    [region?.village, region?.district, region?.regency, region?.province]
      .filter(Boolean)
      .join(", ") ||
    user?.adm4 ||
    "-";

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  return (
    <main className="min-h-screen bg-[#F8F9F6] pb-16 text-[#1F2A24]">
      <SiteNav initials={initials} />

      <div className="mx-auto mt-8 w-[calc(100%-2rem)] max-w-4xl sm:mt-10">
        <header>
          <p className="flex items-center gap-2 text-xs font-medium text-[#6B746D]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7C9C3C]" />
            Akun & lahan
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Profil
          </h1>
          <p className="mt-1.5 text-sm text-[#6B746D]">
            Data ini dipakai untuk prakiraan cuaca dan analisis lokasi lahanmu.
          </p>
        </header>

        {loading ? (
          <div className="mt-6 space-y-4">
            <div className="h-56 animate-pulse rounded-3xl bg-white" />
            <div className="grid gap-4 sm:grid-cols-2">
              {[0, 1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-24 animate-pulse rounded-3xl bg-white"
                />
              ))}
            </div>
          </div>
        ) : !user ? (
          <section className="mt-6 rounded-3xl border border-[#E7E8E0] bg-white p-8 text-center shadow-[0_1px_2px_rgba(31,42,36,0.04)]">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E7F2D4] text-[#4B6B00]">
              <UserRound aria-hidden="true" className="h-7 w-7" />
            </span>
            <h2 className="mt-4 text-lg font-semibold">
              Kamu belum masuk ke akun
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[#6B746D]">
              Masuk atau daftar dulu supaya data lokasi dan prakiraan cuaca
              lahammu bisa ditampilkan.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <Link
                href="/login"
                className="rounded-full bg-[#2E4A32] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#243B28]"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="rounded-full border border-[#E7E8E0] bg-white px-5 py-2.5 text-sm font-semibold text-[#2E4A32] transition hover:bg-[#F3F8E8]"
              >
                Daftar akun
              </Link>
            </div>
          </section>
        ) : (
          <>
            <section className="mt-6 overflow-hidden rounded-3xl border border-[#E7E8E0] bg-white shadow-[0_1px_2px_rgba(31,42,36,0.04)]">
              <div className="h-28 bg-[linear-gradient(110deg,#2E4A32_0%,#4F6B1C_100%)] sm:h-32" />

              <div className="px-5 pb-6 sm:px-7">
                <div className="-mt-10 flex flex-wrap items-end justify-between gap-4 sm:-mt-12">
                  <div className="flex items-end gap-4">
                    <span
                      aria-hidden="true"
                      className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#E7F2D4] text-2xl font-bold text-[#2E4A32] ring-4 ring-white sm:h-24 sm:w-24 sm:text-3xl"
                    >
                      {initials}
                    </span>
                    <div className="pb-1">
                      <h2 className="text-xl font-bold tracking-tight">
                        {user.username}
                      </h2>
                      <p className="text-sm text-[#6B746D]">{user.email}</p>
                    </div>
                  </div>

                  <span className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-[#E7F2D4] px-3 py-1 text-[11px] font-semibold text-[#4B6B00]">
                    <ShieldCheck aria-hidden="true" size={13} />
                    Akun aktif
                  </span>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F7EC] px-3 py-1.5 text-xs text-[#5B665F]">
                    <MapPin
                      aria-hidden="true"
                      size={13}
                      className="text-[#7C9C3C]"
                    />
                    {regionChip}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F7EC] px-3 py-1.5 text-xs text-[#5B665F]">
                    <CalendarDays
                      aria-hidden="true"
                      size={13}
                      className="text-[#7C9C3C]"
                    />
                    Bergabung sejak {joined}
                  </span>
                </div>
              </div>
            </section>

            <section
              aria-label="Detail akun"
              className="mt-4 grid gap-4 sm:grid-cols-2"
            >
              <InfoCard
                icon={<Mail aria-hidden="true" size={16} />}
                label="Email"
                value={user.email}
              />
              <InfoCard
                icon={<MapPin aria-hidden="true" size={16} />}
                label="Wilayah lahan"
                value={regionFull}
                muted={!region}
              />
              <InfoCard
                icon={<Sprout aria-hidden="true" size={16} />}
                label="Alamat lahan"
                value={user.address?.trim() || "Belum diisi"}
                muted={!user.address?.trim()}
              />
              <InfoCard
                icon={<CalendarDays aria-hidden="true" size={16} />}
                label="Terdaftar"
                value={joined}
              />
            </section>

            <section className="mt-4 rounded-3xl border border-[#E7E8E0] bg-white p-5 shadow-[0_1px_2px_rgba(31,42,36,0.04)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold">Pengaturan akun</h2>
                  <p className="mt-0.5 text-xs text-[#8A928B]">
                    Ubah data profil dan lokasi lahan.
                  </p>
                </div>
                <button
                  type="button"
                  disabled
                  className="inline-flex cursor-not-allowed items-center gap-2 rounded-full bg-[#F4F7EC] px-4 py-2 text-xs font-semibold text-[#7C9C3C]"
                >
                  <PencilLine aria-hidden="true" size={14} />
                  Ubah profil
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#4B6B00]">
                    Segera
                  </span>
                </button>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFF1E9] pt-5">
                <p className="max-w-md text-xs leading-relaxed text-[#8A928B]">
                  Keluar akan menghapus sesi di perangkat ini. Data akun dan
                  lahan tetap tersimpan.
                </p>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 rounded-full border border-[#F0C9C4] bg-[#FDF3F1] px-4 py-2 text-xs font-semibold text-[#B4442F] transition hover:bg-[#FBE7E3]"
                >
                  <LogOut aria-hidden="true" size={14} />
                  Keluar dari akun
                </button>
              </div>
            </section>

            <p className="mt-6 text-center text-[11px] text-[#9AA29B]">
              Ingin mencari tanaman?{" "}
              <Link
                href="/tanaman"
                className="font-semibold text-[#4B6B00] hover:underline"
              >
                Buka halaman pencarian
              </Link>
              .
            </p>
          </>
        )}
      </div>
    </main>
  );
}

function InfoCard({
  icon,
  label,
  value,
  muted = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <div className="rounded-3xl border border-[#E7E8E0] bg-white p-5 shadow-[0_1px_2px_rgba(31,42,36,0.04)]">
      <div className="flex items-center gap-2 text-[#7C9C3C]">
        {icon}
        <span className="text-[11px] font-medium uppercase tracking-wide text-[#8A928B]">
          {label}
        </span>
      </div>
      <p
        className={`mt-2 break-words text-sm font-semibold ${
          muted ? "text-[#9AA29B]" : "text-[#1F2A24]"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
