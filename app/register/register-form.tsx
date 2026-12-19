"use client";

import {
  AlertCircleIcon,
  ArrowLeft,
  ArrowRight,
  AtSign,
  CheckCircle2Icon,
  ChevronDown,
  Eye,
  EyeOff,
  KeyRound,
  MailIcon,
  MapPin,
  UserLock,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  fetchDistricts,
  fetchProvinces,
  fetchRegencies,
  fetchVillages,
  type WilayahOption,
} from "@/lib/wilayah";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { parseRetryAfter, RATE_LIMIT_ERROR_TITLE } from "@/lib/rate-limit";

gsap.registerPlugin(useGSAP);

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fieldClass =
  "h-12 w-full rounded-[14px] border border-[#E4E4E4] bg-[#FBFBFB] px-4 text-sm text-[#171717] outline-none transition placeholder:text-[#9AA29B] focus:border-[#3F7D26] focus:bg-white focus:ring-2 focus:ring-[#3F7D26]/12";
const inputGroupClass =
  "h-12 w-full rounded-[14px] bg-[#FBFBFB] [--input:#e4e4e4] [--ring:#3f7d26]";

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  placeholder,
  disabled,
  loading,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: WilayahOption[];
  placeholder: string;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <div className="min-w-0" data-anim="reg-field">
      <label htmlFor={id} className="text-[13px] font-medium text-[#1A1A1A]">
        {label}
      </label>
      <div className="relative mt-2">
        <select
          id={id}
          name={id}
          value={value}
          disabled={disabled || loading}
          onChange={(event) => onChange(event.target.value)}
          className={`${fieldClass} cursor-pointer appearance-none pr-10 ${
            value ? "text-[#1A1A1A]" : "text-gray-400"
          } disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400`}
        >
          <option value="">{loading ? "Memuat..." : placeholder}</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
        />
      </div>
    </div>
  );
}

export default function RegisterForm() {
  const [step, setStep] = useState<1 | 2>(1);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [provinceId, setProvinceId] = useState("");
  const [regencyId, setRegencyId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [villageId, setVillageId] = useState("");
  const [address, setAddress] = useState("");
  const [provinces, setProvinces] = useState<WilayahOption[]>([]);
  const [regencies, setRegencies] = useState<WilayahOption[]>([]);
  const [districts, setDistricts] = useState<WilayahOption[]>([]);
  const [villages, setVillages] = useState<WilayahOption[]>([]);
  const [loadingRegencies, setLoadingRegencies] = useState(false);
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingVillages, setLoadingVillages] = useState(false);
  const [error, setError] = useState("");
  const [errorTitle, setErrorTitle] = useState("Daftar gagal");
  const [success, setSuccess] = useState("");
  const [retryAfter, setRetryAfter] = useState(0);
  const [adm4, setAdm4] = useState("");
  const [adm4Label, setAdm4Label] = useState("");
  const formRef = useRef<HTMLDivElement>(null);
  const timelines = useRef<gsap.core.Timeline[]>([]);

  const isRateLimited = retryAfter > 0;

  useEffect(() => {
    if (!isRateLimited) {
      return;
    }

    const timer = setInterval(() => {
      setRetryAfter((value) => (value > 1 ? value - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [isRateLimited]);

  useEffect(() => {
    fetchProvinces()
      .then(setProvinces)
      .catch(() => setError("Gagal memuat daftar provinsi."));
  }, []);

  useEffect(() => {
    let alive = true;

    async function loadRegencies() {
      if (!provinceId) {
        setRegencies([]);
        return;
      }

      setLoadingRegencies(true);

      try {
        const list = await fetchRegencies(provinceId);
        if (alive) setRegencies(list);
      } catch {
        if (alive) setError("Gagal memuat kabupaten/kota.");
      } finally {
        if (alive) setLoadingRegencies(false);
      }
    }

    void loadRegencies();

    return () => {
      alive = false;
    };
  }, [provinceId]);

  useEffect(() => {
    let alive = true;

    async function loadDistricts() {
      if (!regencyId) {
        setDistricts([]);
        return;
      }

      setLoadingDistricts(true);

      try {
        const list = await fetchDistricts(regencyId);
        if (alive) setDistricts(list);
      } catch {
        if (alive) setError("Gagal memuat kecamatan.");
      } finally {
        if (alive) setLoadingDistricts(false);
      }
    }

    void loadDistricts();

    return () => {
      alive = false;
    };
  }, [regencyId]);

  useEffect(() => {
    let alive = true;

    async function loadVillages() {
      if (!districtId) {
        setVillages([]);
        return;
      }

      setLoadingVillages(true);

      try {
        const list = await fetchVillages(districtId);
        if (alive) setVillages(list);
      } catch {
        if (alive) setError("Gagal memuat kelurahan/desa.");
      } finally {
        if (alive) setLoadingVillages(false);
      }
    }

    void loadVillages();

    return () => {
      alive = false;
    };
  }, [districtId]);

  function handleAccountSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccess("");

    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();

    if (!trimmedUsername || !trimmedEmail || !password || !confirmPassword) {
      setError("Semua kolom wajib diisi.");
      return;
    }

    if (!emailPattern.test(trimmedEmail)) {
      setError("Format email tidak valid.");
      return;
    }

    if (trimmedUsername.length < 3 || trimmedUsername.length > 20) {
      setError("Username harus 3-20 karakter.");
      return;
    }

    if (password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Konfirmasi kata sandi tidak sama.");
      return;
    }

    setError("");
    setStep(2);
  }

  async function handleLocationSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isRateLimited) {
      return;
    }

    setSuccess("");

    if (!provinceId || !regencyId || !districtId || !villageId || !adm4) {
      setError(
        "Pilih wilayah sampai kelurahan/desa untuk mendapatkan kode ADM4.",
      );
      return;
    }

    setError("");
    setErrorTitle("Daftar gagal");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
          password,
          provinceId,
          regencyId,
          districtId,
          villageId,
          adm4,
          address: address.trim(),
        }),
      });

      const result = (await response.json()) as {
        error?: string;
        authenticated?: boolean;
        message?: string;
        retryAfter?: number;
      };

      if (!response.ok) {
        if (response.status === 429) {
          const seconds = Math.max(
            1,
            Math.ceil(
              result.retryAfter ??
                parseRetryAfter(response.headers.get("retry-after")) ??
                60,
            ),
          );

          setRetryAfter(seconds);
          setErrorTitle(RATE_LIMIT_ERROR_TITLE);
          setError("Terlalu banyak percobaan pendaftaran.");
          return;
        }

        setError(result.error ?? "Pendaftaran gagal.");
        return;
      }

      setSuccess(result.message ?? "Akun berhasil dibuat. Mengalihkan...");
      router.replace(result.authenticated ? "/home" : "/login");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  function changeProvince(value: string) {
    setProvinceId(value);
    setRegencyId("");
    setDistrictId("");
    setVillageId("");
    setAdm4("");
    setAdm4Label("");
  }

  function changeRegency(value: string) {
    setRegencyId(value);
    setDistrictId("");
    setVillageId("");
    setAdm4("");
    setAdm4Label("");
  }

  function changeDistrict(value: string) {
    setDistrictId(value);
    setVillageId("");
    setAdm4("");
    setAdm4Label("");
  }

  function changeVillage(value: string) {
    setVillageId(value);
    setAdm4(value);
    const wilayah = [
      regencies.find((item) => item.id === regencyId)?.name,
      districts.find((item) => item.id === districtId)?.name,
      villages.find((item) => item.id === value)?.name,
    ]
      .filter(Boolean)
      .join(" / ");
    setAdm4Label(wilayah);
    setError("");
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const nodes = formRef.current?.querySelectorAll("[data-anim]");
      timelines.current.forEach((timeline) => timeline.kill());
      if (nodes) {
        gsap.set(nodes, { opacity: 1, y: 0 });
      }
    }, 4000);

    return () => window.clearTimeout(timeout);
  }, [step]);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      const hasNote = Boolean(
        formRef.current?.querySelector("[data-anim='reg-note']"),
      );

      gsap.set(
        "[data-anim='reg-title'], [data-anim='reg-subtitle'], [data-anim='reg-section'], [data-anim='reg-field'], [data-anim='reg-submit'], [data-anim='reg-switch']",
        { y: 18 },
      );

      if (hasNote) {
        gsap.set("[data-anim='reg-note']", { y: 18 });
      }

      const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });

      timeline
        .to("[data-anim='reg-title']", { opacity: 1, y: 0, duration: 0.55 })
        .to(
          "[data-anim='reg-subtitle']",
          { opacity: 1, y: 0, duration: 0.45 },
          "-=0.4",
        )
        .to(
          "[data-anim='reg-section']",
          { opacity: 1, y: 0, duration: 0.4 },
          "-=0.35",
        )
        .to(
          "[data-anim='reg-field']",
          { opacity: 1, y: 0, duration: 0.45, stagger: 0.08 },
          "-=0.3",
        );

      if (hasNote) {
        timeline.to(
          "[data-anim='reg-note']",
          { opacity: 1, y: 0, duration: 0.4 },
          "-=0.2",
        );
      }

      timeline
        .to(
          "[data-anim='reg-submit']",
          { opacity: 1, y: 0, duration: 0.45 },
          "-=0.2",
        )
        .to(
          "[data-anim='reg-switch']",
          { opacity: 1, y: 0, duration: 0.4 },
          "-=0.25",
        );

      timelines.current = [timeline];
    },
    { scope: formRef, dependencies: [step], revertOnUpdate: true },
  );

  return (
    <div ref={formRef} className="flex w-full flex-1 flex-col">
      {step === 1 ? (
        <form
          key="step-1"
          method="post"
          onSubmit={handleAccountSubmit}
          className="flex w-full flex-1 flex-col"
          noValidate
        >
          <h1
            data-anim="reg-title"
            className="font-serif text-[clamp(2.1rem,3vw,2.5rem)] font-medium leading-[1.03] tracking-[-0.02em] text-[#171717]"
          >
            Buat <em className="italic text-[#9A4A2C]">akun</em> AkuTani
          </h1>
          <p
            data-anim="reg-subtitle"
            className="mt-3 max-w-[440px] text-[15px] leading-relaxed text-[#6B6B6B]"
          >
            Lengkapi data akun dan lokasi lahan agar rekomendasi tanaman sesuai
            iklim setempat.
          </p>

          <p
            data-anim="reg-section"
            className="app-eyebrow mt-8 text-[#4B6B00]"
          >
            1. Data Akun
          </p>

          <div className="mt-4 space-y-4">
            <div data-anim="reg-field">
              <label htmlFor="username" className="text-[13px] font-medium text-[#1A1A1A]">
                Username
              </label>
              <div className="mt-2">
                <InputGroup className={inputGroupClass}>
                  <InputGroupAddon>
                    <AtSign />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="bagas.tani"
                  />
                </InputGroup>
              </div>
            </div>

            <div data-anim="reg-field">
              <label htmlFor="email" className="text-[13px] font-medium text-[#1A1A1A]">
                Alamat email
              </label>
              <div className="mt-2">
                <InputGroup className={inputGroupClass}>
                  <InputGroupAddon>
                    <MailIcon />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="nama@akutani.id"
                  />
                </InputGroup>
              </div>
            </div>

            <div data-anim="reg-field">
              <label htmlFor="password" className="text-[13px] font-medium text-[#1A1A1A]">
                Password
              </label>
              <div className="relative mt-2">
                <InputGroup className={inputGroupClass}>
                  <InputGroupAddon>
                    <UserLock />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Minimal 8 karakter"
                    className="pr-12"
                  />
                </InputGroup>
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-gray-400 transition hover:text-[#3F7D26]"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div data-anim="reg-field">
              <label htmlFor="confirmPassword" className="text-[13px] font-medium text-[#1A1A1A]">
                Konfirmasi password
              </label>
              <div className="relative mt-2">
                <InputGroup className={inputGroupClass}>
                  <InputGroupAddon>
                    <KeyRound />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Ulangi password Anda"
                    className="pr-12"
                  />
                </InputGroup>
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                  aria-label={
                    showConfirmPassword
                      ? "Sembunyikan konfirmasi password"
                      : "Tampilkan konfirmasi password"
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-gray-400 transition hover:text-[#3F7D26]"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div
            data-anim="reg-note"
            className="mt-6 flex items-start gap-3 rounded-[18px] border border-dashed border-[#DCEAC0] bg-[#F7F7F2] px-4 py-3.5"
          >
            <MapPin size={16} className="mt-0.5 shrink-0 text-[#3F7D26]" />
            <p className="text-sm leading-relaxed text-[#5E5E5E]">
              Bagian{" "}
              <span className="font-semibold text-[#1A1A1A]">
                2. Lokasi Lahan
              </span>{" "}
              akan terbuka setelah data akun di atas terisi lengkap.
            </p>
          </div>

          <FormStatus
            error={error}
            errorTitle={errorTitle}
            success={success}
            retryAfter={retryAfter}
          />

          <button
            type="submit"
            data-anim="reg-submit"
            className="group mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0A0A0A] text-sm font-semibold text-white transition hover:bg-[#1B2A10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F7D26] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Lanjut ke Lokasi Lahan
            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </button>

          <p
            data-anim="reg-switch"
            className="mt-5 text-center text-sm text-[#6B6B6B]"
          >
            Sudah memiliki akun?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#4B6B00] transition hover:text-[#3F7D26] hover:underline"
            >
              Masuk di sini
            </Link>
          </p>
        </form>
      ) : (
        <form
          key="step-2"
          method="post"
          onSubmit={handleLocationSubmit}
          className="flex w-full flex-1 flex-col"
          noValidate
        >
          <h1
            data-anim="reg-title"
            className="font-serif text-[clamp(2.1rem,3vw,2.5rem)] font-medium leading-[1.03] tracking-[-0.02em] text-[#171717]"
          >
            Lokasi <em className="italic text-[#9A4A2C]">Lahan</em>
          </h1>
          <p
            data-anim="reg-subtitle"
            className="mt-3 max-w-[440px] text-[15px] leading-relaxed text-[#6B6B6B]"
          >
            Bantu kami menghubungkan telemetri mikroklimat dan prakiraan cuaca
            BMKG untuk lahan Anda.
          </p>

          <p
            data-anim="reg-section"
            className="app-eyebrow mt-8 text-[#4B6B00]"
          >
            2. Lokasi Lahan
          </p>

          <div className="mt-4 space-y-4">
            <SelectField
              id="province"
              label="Provinsi"
              value={provinceId}
              onChange={changeProvince}
              options={provinces}
              placeholder="Pilih provinsi"
            />

            <SelectField
              id="regency"
              label="Kabupaten / Kota"
              value={regencyId}
              onChange={changeRegency}
              options={regencies}
              placeholder="Pilih kabupaten / kota"
              disabled={!provinceId}
              loading={loadingRegencies}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SelectField
                id="district"
                label="Kecamatan"
                value={districtId}
                onChange={changeDistrict}
                options={districts}
                placeholder="Pilih kecamatan"
                disabled={!regencyId}
                loading={loadingDistricts}
              />
              <SelectField
                id="village"
                label="Kelurahan / Desa"
                value={villageId}
                onChange={changeVillage}
                options={villages}
                placeholder="Pilih kelurahan / desa"
                disabled={!districtId}
                loading={loadingVillages}
              />
            </div>

            <div data-anim="reg-field">
              <label htmlFor="address" className="text-[13px] font-medium text-[#1A1A1A]">
                Detail Alamat / Titik Koordinat Lahan{" "}
                <span className="font-normal text-[#8A928B]">(Opsional)</span>
              </label>
              <div className="mt-2">
                <InputGroup className={inputGroupClass}>
                  <InputGroupInput
                    id="address"
                    name="address"
                    type="text"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    placeholder="Jl. Raya Pertanian No. 12 atau patokan lahan"
                  />
                  <InputGroupAddon align="inline-end">
                    <MapPin className="text-[#3F7D26]" />
                  </InputGroupAddon>
                </InputGroup>
              </div>
            </div>
          </div>

          {adm4 ? (
            <div className="mt-5 flex items-start gap-3 rounded-[18px] border border-[#DCEAC0] bg-[#F3F8E8] px-4 py-3.5">
              <CheckCircle2Icon
                size={16}
                className="mt-0.5 shrink-0 text-[#3F7D26]"
              />
              <div>
                <p className="text-sm text-[#2F5B1E]">
                  Kode ADM4: <span className="font-semibold">{adm4}</span>
                </p>
                {adm4Label ? (
                  <p className="mt-1 text-xs text-[#4B6B00]/75">{adm4Label}</p>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="mt-5 flex items-start gap-3 rounded-[18px] border border-dashed border-[#DCEAC0] bg-[#F7F7F2] px-4 py-3.5">
              <MapPin size={16} className="mt-0.5 shrink-0 text-[#3F7D26]" />
              <p className="text-sm leading-relaxed text-[#5E5E5E]">
                Kode ADM4 akan muncul otomatis setelah kelurahan/desa dipilih.
              </p>
            </div>
          )}

          <FormStatus
            error={error}
            errorTitle={errorTitle}
            success={success}
            retryAfter={retryAfter}
          />

          <button
            type="submit"
            data-anim="reg-submit"
            disabled={!adm4 || loading || isRateLimited}
            className="group mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0A0A0A] text-sm font-semibold text-white transition hover:bg-[#1B2A10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F7D26] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isRateLimited
              ? `Coba lagi dalam ${retryAfter} detik`
              : loading
                ? "Memproses..."
                : "Simpan & Masuk ke Dashboard"}
            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </button>

          <button
            type="button"
            data-anim="reg-switch"
            onClick={() => {
              setError("");
              setSuccess("");
              setStep(1);
            }}
            className="focus-ring mt-4 inline-flex items-center justify-center gap-2 self-center rounded-full px-3 py-1.5 text-sm text-[#6B6B6B] transition hover:text-[#3F7D26]"
          >
            <ArrowLeft size={14} /> Kembali ke Data Akun
          </button>
        </form>
      )}
    </div>
  );
}

function FormStatus({
  error,
  errorTitle,
  success,
  retryAfter,
}: {
  error: string;
  errorTitle: string;
  success: string;
  retryAfter: number;
}) {
  const showRateLimit = retryAfter > 0;
  const showError =
    Boolean(error) && errorTitle !== RATE_LIMIT_ERROR_TITLE;

  if (!showError && !success && !showRateLimit) {
    return null;
  }

  return (
    <div className="mt-5 space-y-3">
      {showError || showRateLimit ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[16px] border border-[#F0D9D2] bg-[#FDF7F5] px-4 py-3 text-sm text-[#8A3B2E]"
        >
          <AlertCircleIcon size={16} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">{errorTitle}</p>
            <p className="mt-0.5">
              {retryAfter > 0
                ? `Coba lagi dalam ${retryAfter} detik.`
                : error}
            </p>
          </div>
        </div>
      ) : null}
      {success ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-[16px] border border-[#DCEAC0] bg-[#F3F8E8] px-4 py-3 text-sm text-[#2F5B1E]"
        >
          <CheckCircle2Icon size={16} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Berhasil</p>
            <p className="mt-0.5">{success}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
