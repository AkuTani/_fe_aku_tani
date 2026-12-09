"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  House,
  Info,
  LogOut,
  Mail,
  Sprout,
  UserRound,
} from "lucide-react";
import {
  getErrorMessage,
  getWeatherNow,
  updatePassword,
  updateProfile,
  type UpdateProfileInput,
  type User,
} from "@/lib/api";
import { useSession } from "@/lib/use-session";
import { useRegionName, type RegionName } from "@/lib/use-region";
import {
  fetchDistricts,
  fetchProvinces,
  fetchRegencies,
  fetchVillages,
  type WilayahOption,
} from "@/lib/wilayah";
import { SiteNav } from "@/components/site-nav";

const inputClass =
  "h-10 w-full rounded-lg border border-[#E4E4E4] bg-[#FBFBFB] px-3 text-sm text-[#1B1B1B] outline-none transition placeholder:text-[#A0A0A0] focus:border-[#1B1B1B] focus:bg-white focus:ring-2 focus:ring-black/5";

const readonlyClass =
  "h-10 w-full rounded-lg border border-[#E9E9E9] bg-[#F6F6F6] px-3 text-sm text-[#5E5E5E] outline-none";

type WeatherState = "idle" | "loading" | "synced" | "error";

function displayNameFrom(username: string) {
  const parts = username.split(/[._\-\s]+/).filter(Boolean);

  if (parts.length === 0) return username;

  return parts
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function initialsFrom(name: string) {
  const words = name.split(/\s+/).filter(Boolean);

  if (words.length >= 2) {
    return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
  }

  return name.slice(0, 2).toUpperCase();
}

function titleCase(value: string | null) {
  if (!value) return "";

  return value
    .toLowerCase()
    .split(" ")
    .map((word) => {
      if (!word) return word;
      if (word.length <= 3) return word.toUpperCase();
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

function shortJoined(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("id-ID", {
    month: "short",
    year: "numeric",
  });
}

export default function ProfilPage() {
  const router = useRouter();
  const { user, loading, refresh } = useSession();
  const { region, loading: regionLoading } = useRegionName(user);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  return (
    <main className="min-h-screen bg-white text-[#161616]">
      <div className="flex min-h-screen w-full flex-col bg-white">
        {/* SiteNav */}
        <SiteNav user={user} onLogout={handleLogout} />

        <div className="flex-1 px-4 py-7 sm:px-7 sm:py-9">
          <div className="mx-auto w-full max-w-6xl">
            {loading ? (
              <ProfileSkeleton />
            ) : !user ? (
              <GuestState />
            ) : (
              <ProfileDetails
                key={user.id}
                user={user}
                region={region}
                regionLoading={regionLoading}
                onLogout={handleLogout}
                onSaved={() => void refresh()}
              />
            )}
          </div>
        </div>

        <footer className="border-t border-[#ECECEC] px-4 py-4 sm:px-7">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 text-[10px] text-[#8A8A8A] sm:text-[11px]">
            <p>© 2026 AkuTani · Dashboard Iklim &amp; Komoditas</p>
            <p className="font-mono tracking-[0.14em] uppercase">
              Iklim · Tanaman · Presisi
            </p>
          </div>
        </footer>
      </div>
    </main>
  );
}

function ProfileDetails({
  user,
  region,
  regionLoading,
  onLogout,
  onSaved,
}: {
  user: User;
  region: RegionName | null;
  regionLoading: boolean;
  onLogout: () => void;
  onSaved: () => void;
}) {
  const router = useRouter();

  const [baseline, setBaseline] = useState({
    username: user.username,
    email: user.email,
    address: user.address ?? "",
  });

  const [username, setUsername] = useState(baseline.username);
  const [email, setEmail] = useState(baseline.email);
  const [address, setAddress] = useState(baseline.address);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const weather = useWeatherStatus(user.adm4);

  const displayName = displayNameFrom(username || user.username);
  const initials = initialsFrom(displayName);
  const handle = username ? `@${username.replace(/^@/, "")}` : "";

  const dirty =
    username !== baseline.username ||
    email !== baseline.email ||
    address !== baseline.address;

  const province = titleCase(region?.province ?? "");
  const regency = titleCase(region?.regency ?? "");
  const district = titleCase(region?.district ?? "");
  const village = titleCase(region?.village ?? "");

  const regionLineOne =
    village || district
      ? [
          village ? `Desa ${village}` : null,
          district ? `Kec. ${district}` : null,
        ]
          .filter(Boolean)
          .join(", ")
      : regionLoading
        ? "Memuat wilayah..."
        : "Wilayah belum terpetakan";

  const regionLineTwo =
    [regency, province].filter(Boolean).join(", ") ||
    (user.adm4 ? `Kode wilayah ${user.adm4}` : "Lengkapi data wilayah akun");

  const weatherLabel =
    weather === "synced"
      ? "Tersinkron"
      : weather === "loading"
        ? "Memeriksa..."
        : weather === "error"
          ? "Tidak tersedia"
          : "Menunggu data";

  const weatherClass =
    weather === "synced"
      ? "text-[#1B7A43]"
      : weather === "error"
        ? "text-[#B4442F]"
        : "text-[#7A7A7A]";

  function handleReset() {
    setUsername(baseline.username);
    setEmail(baseline.email);
    setAddress(baseline.address);
    setNotice("");
    setError("");
  }

  async function handleSave() {
    setNotice("");
    setError("");

    const nextUsername = username.trim();
    const nextEmail = email.trim().toLowerCase();
    const nextAddress = address.trim();

    if (nextUsername.length < 3 || nextUsername.length > 20) {
      setError("Nama pengguna harus 3–20 karakter.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
      setError("Format email tidak valid.");
      return;
    }

    const changes: UpdateProfileInput = {};
    if (nextUsername !== baseline.username) changes.username = nextUsername;
    if (nextEmail !== baseline.email) changes.email = nextEmail;
    if (nextAddress !== baseline.address) changes.address = nextAddress;

    if (Object.keys(changes).length === 0) {
      setNotice("Belum ada perubahan untuk disimpan.");
      return;
    }

    setSaving(true);

    try {
      const result = await updateProfile(changes);
      const next = {
        username: result.user.username,
        email: result.user.email,
        address: result.user.address ?? "",
      };

      setBaseline(next);
      setUsername(next.username);
      setEmail(next.email);
      setAddress(next.address);
      setNotice(result.message || "Profil berhasil disimpan.");
      onSaved();
      router.refresh();
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-[32px]">
            Profil &amp; Lokasi Lahan
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#6B6B6B]">
            Kelola informasi akun petani, alamat lahan terdaftar, dan
            sinkronisasi kode wilayah BMKG.
          </p>
        </div>

        {user.adm4 ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0FAF3] px-3 py-1.5 text-[11px] font-medium text-[#1B7A43]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#25A35A]" />
            adm4 Terverifikasi
          </span>
        ) : null}
      </div>

      <div className="mt-7 grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-6">
        <div className="space-y-5">
          <section className="rounded-2xl border border-[#E7E7E7] bg-white p-5">
            <div className="flex items-center gap-3.5">
              <span
                aria-hidden="true"
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#0C0C0C] text-base font-semibold text-white"
              >
                {initials || "AT"}
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold tracking-tight">
                  {displayName}
                </h2>
                <p className="truncate text-xs text-[#6B6B6B]">{handle}</p>
              </div>
            </div>

            <div className="my-4 border-t border-[#EDEDED]" />

            <dl className="space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <dt className="shrink-0 text-xs text-[#6B6B6B]">Email</dt>
                <dd className="min-w-0 break-all text-right text-xs font-medium text-[#2B2B2B]">
                  {user.email}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-xs text-[#6B6B6B]">Bergabung</dt>
                <dd className="text-xs font-medium text-[#2B2B2B]">
                  {shortJoined(user.created_at)}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-[#E7E7E7] bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.08em] text-[#1B7A43] uppercase">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    user.adm4 ? "bg-[#25A35A]" : "bg-[#BDBDBD]"
                  }`}
                />
                {user.adm4 ? "Wilayah BMKG aktif" : "Wilayah BMKG belum aktif"}
              </span>
              {user.adm4 ? (
                <span className="shrink-0 font-mono text-[10px] text-[#8A8A8A]">
                  {user.adm4}
                </span>
              ) : null}
            </div>

            <h3 className="mt-4 text-base font-semibold tracking-tight">
              {regionLineOne}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#6B6B6B]">
              {regionLineTwo}
            </p>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-lg bg-[#F6F6F6] px-3 py-2.5">
              <span className="text-[11px] text-[#6B6B6B]">
                Status API Cuaca
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${weatherClass}`}
              >
                {weather === "synced" ? (
                  <Check aria-hidden="true" size={12} />
                ) : null}
                {weatherLabel}
              </span>
            </div>
          </section>
        </div>

        <div className="min-w-0">
          <section className="rounded-2xl border border-[#E7E7E7] bg-white p-5 sm:p-6">
            <h2 className="text-xl font-semibold tracking-tight">
              Informasi Akun
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#7A7A7A]">
              Identitas dasar akun yang ditampilkan pada dashboard AkuTani.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Nama lengkap">
                <input
                  readOnly
                  value={displayName}
                  className={`${readonlyClass} cursor-default`}
                />
                <span className="mt-1.5 block text-[11px] text-[#8A8A8A]">
                  Mengikuti nama pengguna, tidak disimpan terpisah.
                </span>
              </Field>

              <Field label="Nama pengguna">
                <input
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="mt-4">
              <Field label="Email">
                <div className="relative">
                  <Mail
                    aria-hidden="true"
                    size={15}
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#8A8A8A]"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    className={`${inputClass} pl-9`}
                  />
                </div>
              </Field>
            </div>

            <div className="my-6 border-t border-[#EDEDED]" />

            <h2 className="text-xl font-semibold tracking-tight">
              Alamat Lahan &amp; Wilayah BMKG
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#7A7A7A]">
              Alamat ini menentukan kode adm4 yang digunakan untuk menarik data
              cuaca BMKG pada halaman Home.
            </p>

            <div className="mt-5">
              <RegionEditor user={user} onSaved={onSaved} />
            </div>

            <div className="mt-4">
              <Field label="Alamat lengkap lahan">
                <input
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="Contoh: Jl. Raya Punten No. 14, RT 02/RW 04"
                  autoComplete="street-address"
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="mt-4">
              <Field label="Kode wilayah BMKG (adm4)">
                <input
                  readOnly
                  value={user.adm4 || "—"}
                  className={`${readonlyClass} font-mono text-xs`}
                />
              </Field>
              <p className="mt-2 text-[11px] leading-relaxed text-[#8A8A8A]">
                Dipetakan otomatis dari desa &amp; kecamatan terdaftar untuk
                sinkronisasi API BMKG.
              </p>
            </div>

            <div className="mt-6 border-t border-[#EDEDED] pt-5">
              {notice ? (
                <p
                  role="status"
                  className="mb-3 flex items-start gap-2 rounded-lg bg-[#F1F8EC] px-3 py-2.5 text-[11px] leading-relaxed text-[#2F5B1E]"
                >
                  <Info
                    aria-hidden="true"
                    size={14}
                    className="mt-0.5 shrink-0"
                  />
                  {notice}
                </p>
              ) : null}

              {error ? (
                <p
                  role="alert"
                  className="mb-3 flex items-start gap-2 rounded-lg bg-[#FDF3F1] px-3 py-2.5 text-[11px] leading-relaxed text-[#B4442F]"
                >
                  <Info
                    aria-hidden="true"
                    size={14}
                    className="mt-0.5 shrink-0"
                  />
                  {error}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={!dirty || saving}
                  className="rounded-full border border-[#E1E1E1] bg-white px-5 py-2.5 text-xs font-semibold text-[#1B1B1B] transition hover:bg-[#F7F7F7] disabled:cursor-not-allowed disabled:text-[#B5B5B5]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!dirty || saving}
                  className="rounded-full bg-[#0C0C0C] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#262626] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : "Simpan perubahan"}
                </button>
              </div>
            </div>
          </section>

          <PasswordForm />

          <section className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E7E7E7] bg-white p-5 sm:px-6">
            <div>
              <h2 className="text-base font-semibold tracking-tight">
                Sesi Akun
              </h2>
              <p className="mt-0.5 text-xs text-[#7A7A7A]">
                Akhiri sesi masuk Anda pada perangkat ini.
              </p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 rounded-full border border-[#F0C9C4] bg-white px-4 py-2 text-xs font-semibold text-[#B4442F] transition hover:bg-[#FDF3F1]"
            >
              <LogOut aria-hidden="true" size={14} />
              Keluar dari akun
            </button>
          </section>
        </div>
      </div>
    </>
  );
}

function RegionEditor({ user, onSaved }: { user: User; onSaved: () => void }) {
  const [provinceId, setProvinceId] = useState(user.province_id);
  const [regencyId, setRegencyId] = useState(user.regency_id);
  const [districtId, setDistrictId] = useState(user.district_id);
  const [villageId, setVillageId] = useState(user.village_id);
  const [provinces, setProvinces] = useState<WilayahOption[]>([]);
  const [regencies, setRegencies] = useState<WilayahOption[]>([]);
  const [districts, setDistricts] = useState<WilayahOption[]>([]);
  const [villages, setVillages] = useState<WilayahOption[]>([]);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProvinces()
      .then(setProvinces)
      .catch(() => setError("Gagal memuat daftar provinsi."));
  }, []);

  useEffect(() => {
    if (!provinceId) return;

    let alive = true;

    fetchRegencies(provinceId)
      .then((list) => {
        if (alive) setRegencies(list);
      })
      .catch(() => {
        if (alive) setError("Gagal memuat kabupaten/kota.");
      });

    return () => {
      alive = false;
    };
  }, [provinceId]);

  useEffect(() => {
    if (!regencyId) return;

    let alive = true;

    fetchDistricts(regencyId)
      .then((list) => {
        if (alive) setDistricts(list);
      })
      .catch(() => {
        if (alive) setError("Gagal memuat kecamatan.");
      });

    return () => {
      alive = false;
    };
  }, [regencyId]);

  useEffect(() => {
    if (!districtId) return;

    let alive = true;

    fetchVillages(districtId)
      .then((list) => {
        if (alive) setVillages(list);
      })
      .catch(() => {
        if (alive) setError("Gagal memuat desa/kelurahan.");
      });

    return () => {
      alive = false;
    };
  }, [districtId]);

  function changeProvince(value: string) {
    setProvinceId(value);
    setRegencyId("");
    setDistrictId("");
    setVillageId("");
    setRegencies([]);
    setDistricts([]);
    setVillages([]);
  }

  function changeRegency(value: string) {
    setRegencyId(value);
    setDistrictId("");
    setVillageId("");
    setDistricts([]);
    setVillages([]);
  }

  function changeDistrict(value: string) {
    setDistrictId(value);
    setVillageId("");
    setVillages([]);
  }

  async function handleSave() {
    setNotice("");
    setError("");

    if (!provinceId || !regencyId || !districtId || !villageId) {
      setError("Lengkapi provinsi, kabupaten, kecamatan, dan desa.");
      return;
    }

    setSaving(true);

    try {
      const result = await updateProfile({
        province_id: provinceId,
        regency_id: regencyId,
        district_id: districtId,
        village_id: villageId,
        adm4: villageId,
      });

      setNotice(result.message || "Wilayah berhasil diperbarui.");
      onSaved();
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setSaving(false);
    }
  }

  const selectClass = `${inputClass} cursor-pointer`;

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Provinsi">
          <select
            value={provinceId}
            onChange={(event) => changeProvince(event.target.value)}
            className={selectClass}
          >
            <option value="">Pilih provinsi</option>
            {provinces.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Kota / Kabupaten">
          <select
            value={regencyId}
            onChange={(event) => changeRegency(event.target.value)}
            disabled={!provinceId}
            className={selectClass}
          >
            <option value="">Pilih kabupaten/kota</option>
            {regencies.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Kecamatan">
          <select
            value={districtId}
            onChange={(event) => changeDistrict(event.target.value)}
            disabled={!regencyId}
            className={selectClass}
          >
            <option value="">Pilih kecamatan</option>
            {districts.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Desa / Kelurahan">
          <select
            value={villageId}
            onChange={(event) => setVillageId(event.target.value)}
            disabled={!districtId}
            className={selectClass}
          >
            <option value="">Pilih desa/kelurahan</option>
            {villages.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
        <p className="text-[11px] leading-relaxed text-[#8A8A8A]">
          Kode BMKG mengikuti desa yang dipilih.
        </p>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="rounded-full border border-[#DCEAC0] bg-[#F3F8E8] px-4 py-2 text-xs font-semibold text-[#4B6B00] transition hover:bg-[#E8F3D6] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Menyimpan..." : "Simpan wilayah"}
        </button>
      </div>

      {notice ? (
        <p
          role="status"
          className="mt-3 text-[11px] leading-relaxed text-[#2F5B1E]"
        >
          {notice}
        </p>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="mt-3 text-[11px] leading-relaxed text-[#B4442F]"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

function PasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const dirty =
    currentPassword !== "" || newPassword !== "" || confirmPassword !== "";

  function handleReset() {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setNotice("");
    setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setError("");

    if (!currentPassword) {
      setError("Masukkan kata sandi saat ini.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Kata sandi baru minimal 8 karakter.");
      return;
    }

    if (newPassword === currentPassword) {
      setError("Kata sandi baru harus berbeda dari kata sandi saat ini.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setSaving(true);

    try {
      const result = await updatePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });

      setNotice(result.message || "Kata sandi berhasil diperbarui.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-5 rounded-2xl border border-[#E7E7E7] bg-white p-5 sm:p-6">
      <h2 className="text-base font-semibold tracking-tight">Keamanan</h2>
      <p className="mt-0.5 text-xs leading-relaxed text-[#7A7A7A]">
        Ganti kata sandi akun AkuTani Anda. Minimal 8 karakter.
      </p>

      <form onSubmit={handleSubmit} className="mt-5" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <PasswordField
              id="current-password"
              label="Kata sandi saat ini"
              value={currentPassword}
              onChange={setCurrentPassword}
              visible={showCurrent}
              onToggle={() => setShowCurrent((value) => !value)}
              autoComplete="current-password"
              disabled={saving}
            />
          </div>

          <PasswordField
            id="new-password"
            label="Kata sandi baru"
            value={newPassword}
            onChange={setNewPassword}
            visible={showNew}
            onToggle={() => setShowNew((value) => !value)}
            autoComplete="new-password"
            disabled={saving}
          />

          <PasswordField
            id="confirm-password"
            label="Konfirmasi kata sandi baru"
            value={confirmPassword}
            onChange={setConfirmPassword}
            visible={showConfirm}
            onToggle={() => setShowConfirm((value) => !value)}
            autoComplete="new-password"
            disabled={saving}
          />
        </div>

        {notice ? (
          <p
            role="status"
            className="mt-4 flex items-start gap-2 rounded-lg bg-[#F1F8EC] px-3 py-2.5 text-[11px] leading-relaxed text-[#2F5B1E]"
          >
            <Info aria-hidden="true" size={14} className="mt-0.5 shrink-0" />
            {notice}
          </p>
        ) : null}

        {error ? (
          <p
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg bg-[#FDF3F1] px-3 py-2.5 text-[11px] leading-relaxed text-[#B4442F]"
          >
            <Info aria-hidden="true" size={14} className="mt-0.5 shrink-0" />
            {error}
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            disabled={!dirty || saving}
            className="rounded-full border border-[#E1E1E1] bg-white px-5 py-2.5 text-xs font-semibold text-[#1B1B1B] transition hover:bg-[#F7F7F7] disabled:cursor-not-allowed disabled:text-[#B5B5B5]"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={!dirty || saving}
            className="rounded-full bg-[#0C0C0C] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#262626] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Perbarui kata sandi"}
          </button>
        </div>
      </form>
    </section>
  );
}

function useWeatherStatus(adm4: string): WeatherState {
  const [weather, setWeather] = useState<WeatherState>(
    adm4 ? "loading" : "idle",
  );

  useEffect(() => {
    if (!adm4) return;

    let alive = true;

    getWeatherNow(adm4)
      .then(() => {
        if (alive) setWeather("synced");
      })
      .catch(() => {
        if (alive) setWeather("error");
      });

    return () => {
      alive = false;
    };
  }, [adm4]);

  return weather;
}

function HeaderLink({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#5E5E5E] transition hover:bg-[#F4F4F4] hover:text-[#1B1B1B] sm:px-4"
    >
      <span className="text-[#6B6B6B]">{icon}</span>
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-[#5B5B5B]">
        {label}
      </span>
      {children}
    </label>
  );
}

function ProfileSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-9 w-72 rounded-lg bg-[#F1F1F1]" />
      <div className="mt-2 h-4 w-[420px] max-w-full rounded bg-[#F5F5F5]" />
      <div className="mt-7 grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-6">
        <div className="space-y-5">
          <div className="h-[190px] rounded-2xl bg-[#F5F5F5]" />
          <div className="h-[170px] rounded-2xl bg-[#F5F5F5]" />
        </div>
        <div className="h-[540px] rounded-2xl bg-[#F5F5F5]" />
      </div>
    </div>
  );
}

function GuestState() {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#E1E1E1] bg-[#F7F7F7] text-[#1B1B1B]">
        <UserRound aria-hidden="true" size={26} strokeWidth={1.7} />
      </span>
      <h1 className="mt-5 text-2xl font-bold tracking-tight">
        Kamu belum masuk ke akun
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#6B6B6B]">
        Masuk atau daftar dulu supaya profil, alamat lahan, dan prakiraan cuaca
        wilayahmu bisa ditampilkan.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#0C0C0C] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#262626]"
        >
          Masuk
          <ArrowRight aria-hidden="true" size={14} />
        </Link>
        <Link
          href="/register"
          className="rounded-full border border-[#E1E1E1] bg-white px-5 py-2.5 text-xs font-semibold text-[#1B1B1B] transition hover:bg-[#F7F7F7]"
        >
          Daftar akun
        </Link>
      </div>
    </div>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  visible,
  onToggle,
  autoComplete,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggle: () => void;
  autoComplete: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-medium text-[#5B5B5B]"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          disabled={disabled}
          className={`${inputClass} pr-10`}
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={
            visible
              ? `Sembunyikan ${label.toLowerCase()}`
              : `Tampilkan ${label.toLowerCase()}`
          }
          aria-pressed={visible}
          className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#8A8A8A] transition hover:bg-[#F1F1F1] hover:text-[#1B1B1B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F7D26]"
        >
          {visible ? (
            <EyeOff aria-hidden="true" size={15} />
          ) : (
            <Eye aria-hidden="true" size={15} />
          )}
        </button>
      </div>
    </div>
  );
}
