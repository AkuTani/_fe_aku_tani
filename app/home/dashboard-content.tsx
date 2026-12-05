import { AlertCircleIcon, Mail, MapPin, Sprout } from "lucide-react";
import { redirect } from "next/navigation";
import { ApiError, apiFetch } from "@/lib/api";
import { getSessionToken } from "@/lib/session";
import LogoutButton from "./logout-button";

type UserProfile = {
  id?: string | number;
  username?: string;
  email?: string;
  address?: string;
  adm4?: string;
};

function InfoCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E4F0C8] text-[#4B6B00]">
        {icon}
      </div>
      <p className="mt-4 text-xs font-medium uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold break-words">{value}</p>
    </div>
  );
}

function SessionExpired() {
  return (
    <div className="mx-auto w-full max-w-5xl px-6 pb-16">
      <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
        <AlertCircleIcon className="mx-auto text-red-600" size={32} />
        <h1 className="mt-3 text-xl font-semibold">Sesi Anda sudah berakhir</h1>
        <p className="mt-2 text-sm text-gray-600">
          Silakan keluar lalu masuk kembali untuk melanjutkan.
        </p>
        <div className="mt-6 flex justify-center">
          <LogoutButton label="Keluar & Masuk Kembali" />
        </div>
      </div>
    </div>
  );
}

export default async function DashboardContent() {
  const token = await getSessionToken();

  if (!token) {
    redirect("/login");
  }

  let profile: UserProfile;

  try {
    profile = await apiFetch<UserProfile>("/api/users/profile", { token });
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      return <SessionExpired />;
    }

    return (
      <div className="mx-auto w-full max-w-5xl px-6 pb-16">
        <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
          <AlertCircleIcon className="mx-auto text-red-600" size={32} />
          <h1 className="mt-3 text-xl font-semibold">Gagal memuat profil</h1>
          <p className="mt-2 text-sm text-gray-600">
            {error instanceof ApiError
              ? error.message
              : "Terjadi kesalahan yang tidak diketahui."}
          </p>
        </div>
      </div>
    );
  }

  const displayName = profile.username || profile.email || "Petani Aku Tani";

  return (
    <div className="mx-auto w-full max-w-5xl px-6 pb-16">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            Selamat datang, <span className="text-[#4B6B00]">{displayName}</span>
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Pantau kondisi lahan dan rekomendasi waktu tanam Anda dari sini.
          </p>
        </div>
        <LogoutButton />
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <InfoCard
          icon={<Sprout size={20} />}
          label="Username"
          value={profile.username || "-"}
        />
        <InfoCard
          icon={<Mail size={20} />}
          label="Email"
          value={profile.email || "-"}
        />
        <InfoCard
          icon={<MapPin size={20} />}
          label="Kode ADM4 Lahan"
          value={profile.adm4 || "-"}
        />
      </div>

      {profile.address ? (
        <div className="mt-4 rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            Alamat Lahan
          </p>
          <p className="mt-1 text-sm">{profile.address}</p>
        </div>
      ) : null}
    </div>
  );
}
