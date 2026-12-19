"use client";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  AlertCircleIcon,
  ArrowRight,
  Eye,
  EyeOff,
  MailIcon,
  UserLock,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { parseRetryAfter, RATE_LIMIT_ERROR_TITLE } from "@/lib/rate-limit";

const inputClass =
  "h-12 w-full rounded-[14px] border border-[#E4E4E4] bg-[#FBFBFB] text-sm text-[#171717] outline-none transition placeholder:text-[#9AA29B] focus:border-[#3F7D26] focus:bg-white focus:ring-2 focus:ring-[#3F7D26]/12";

export default function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [errorTitle, setErrorTitle] = useState("Gagal masuk");
  const [retryAfter, setRetryAfter] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const showRateLimit = isRateLimited;
  const showError =
    Boolean(error) && errorTitle !== RATE_LIMIT_ERROR_TITLE;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isRateLimited) {
      return;
    }

    setError("");
    setErrorTitle("Gagal masuk");

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setError("Email dan password wajib diisi.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      const result = (await response.json()) as {
        error?: string;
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
          setError("Terlalu banyak percobaan masuk.");
          return;
        }

        setError(result.error ?? "Gagal masuk.");
        return;
      }

      router.replace("/home");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
      <div className="flex flex-col gap-2" data-anim="form-field">
        <label htmlFor="email" className="text-[13px] font-medium text-[#1A1A1A]">
          Alamat email
        </label>

        <InputGroup className={`${inputClass}`}>
          <InputGroupInput
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="nama@akutani.id"
          />
          <InputGroupAddon>
            <MailIcon />
          </InputGroupAddon>
        </InputGroup>
      </div>

      <div data-anim="form-field">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="password" className="text-[13px] font-medium text-[#1A1A1A]">
            Kata sandi
          </label>
          <button
            type="button"
            className="text-xs font-semibold text-[#9A4A2C] transition hover:underline"
          >
            Lupa kata sandi?
          </button>
        </div>

        <div className="relative mt-2">
          <InputGroup className={`${inputClass}`}>
            <InputGroupInput
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Masukkan kata sandi"
              className="pr-12"
            />
            <InputGroupAddon>
              <UserLock />
            </InputGroupAddon>
          </InputGroup>

          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={
              showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
            }
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-gray-400 transition hover:text-[#3F7D26]"
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
      </div>

      {showError || showRateLimit ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[16px] border border-[#F0D9D2] bg-[#FDF7F5] px-4 py-3 text-sm text-[#8A3B2E]"
        >
          <AlertCircleIcon size={16} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">{errorTitle}</p>
            <p className="mt-0.5">
              {isRateLimited
                ? `Coba lagi dalam ${retryAfter} detik.`
                : error}
            </p>
          </div>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting || isRateLimited}
        data-anim="submit"
        className="group flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0A0A0A] text-sm font-semibold text-white transition hover:bg-[#1B2A10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F7D26] disabled:cursor-wait disabled:opacity-60"
      >
        {isRateLimited
          ? `Coba lagi dalam ${retryAfter} detik`
          : isSubmitting
            ? "Memproses..."
            : "Masuk ke AkuTani"}
        <ArrowRight
          size={17}
          className="transition-transform group-hover:translate-x-0.5"
        />
      </button>

      <p data-anim="signup" className="pt-1 text-center text-sm text-gray-500">
        Belum memiliki akun?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#4B6B00] transition hover:text-[#3F7D26] hover:underline"
        >
          Daftar sekarang
        </Link>
      </p>
    </form>
  );
}
