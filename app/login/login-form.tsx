"use client";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  ArrowRight,
  Eye,
  EyeOff,
  MailIcon,
  UserLock,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const inputClass =
  "h-12 w-full rounded-xl border border-gray-200 bg-white text-sm outline-none transition placeholder:text-gray-400 focus:border-[#3F7D26] focus:ring-2 focus:ring-[#3F7D26]/15";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // TODO: hubungkan ke route autentikasi (mis. /api/auth/login).
    // Nilai input tersedia di state `email` dan `password`.
  }

  return (
    <form onSubmit={handleSubmit} className="mt-9 space-y-5" noValidate>
      <div className="flex flex-col gap-2" data-anim="form-field">
        <label htmlFor="email" className="text-sm font-medium">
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
          <label htmlFor="password" className="text-sm font-medium">
            Kata sandi
          </label>
          <button
            type="button"
            className="text-xs font-semibold text-[#3F7D26] transition hover:underline"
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

      <button
        type="submit"
        data-anim="submit"
        className="group flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0A0A0A] text-sm font-semibold text-white transition hover:bg-[#1B2A10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F7D26]"
      >
        Masuk ke AkuTani
        <ArrowRight
          size={17}
          className="transition-transform group-hover:translate-x-0.5"
        />
      </button>

      <p
        data-anim="signup"
        className="pt-1 text-center text-sm text-gray-500"
      >
        Belum memiliki akun?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#3F7D26] transition hover:underline"
        >
          Daftar sekarang
        </Link>
      </p>
    </form>
  );
}
