"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertCircleIcon,
  ArrowRight,
  CheckCircle2Icon,
  KeyRound,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccess("");

    const emailOrUsername = identifier.trim();
    if (!emailOrUsername || !password) {
      setError("Email/username dan kata sandi wajib diisi.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "login",
          identifier: emailOrUsername,
          password,
        }),
      });
      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(result.error ?? "Gagal masuk. Periksa kembali data Anda.");
        return;
      }

      setSuccess("Berhasil masuk. Mengarahkan ke dashboard...");
      router.replace("/home");
    } catch (error) {
      if (error instanceof TypeError) {
        setError("Layanan autentikasi demo tidak dapat dijangkau. Coba lagi.");
        return;
      }
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 flex w-full flex-1 flex-col"
      noValidate
    >
      <label htmlFor="identifier" className="text-sm font-medium">
        Email / Username
      </label>
      <input
        id="identifier"
        name="identifier"
        type="text"
        autoComplete="username"
        value={identifier}
        onChange={(event) => setIdentifier(event.target.value)}
        placeholder="Masukan Alamat Email anda"
        className="mt-2 w-full rounded-xl bg-[#DCEEB8] px-4 py-3 text-sm outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-[#4B6B00]"
      />

      <label htmlFor="password" className="mt-5 text-sm font-medium">
        Kata Sandi
      </label>
      <div className="relative mt-2">
        <KeyRound
          size={16}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
        />
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Masukkan kata sandi anda"
          className="w-full rounded-xl bg-[#DCEEB8] py-3 pl-11 pr-4 text-sm outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-[#4B6B00]"
        />
      </div>

      <button
        type="button"
        className="mt-2 self-end text-xs font-semibold text-[#4B6B00]"
      >
        Lupa kata sandi?
      </button>

      <AnimatePresence mode="wait">
        {error ? (
          <motion.p
            key="error"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-4 text-sm text-red-600"
            role="alert"
          >
            <Alert variant="destructive" className="max-w-full rounded-xl">
              <AlertCircleIcon />
              <AlertTitle>Gagal masuk</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </motion.p>
        ) : null}
        {success ? (
          <motion.p
            key="success"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-4 text-sm text-[#4B6B00]"
            role="status"
          >
            <Alert className="max-w-full">
              <CheckCircle2Icon />
              <AlertTitle>Berhasil masuk ke Aku Tani</AlertTitle>
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          </motion.p>
        ) : null}
      </AnimatePresence>

      <motion.button
        type="submit"
        disabled={isSubmitting}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="mt-10 flex w-full items-center justify-center gap-2 rounded-full bg-[#4B6B00] py-3.5 text-sm font-medium text-white hover:bg-[#3d5700] disabled:cursor-wait disabled:opacity-70"
      >
        {isSubmitting ? "Memproses..." : "Masuk ke Aku Tani"} <ArrowRight size={18} />
      </motion.button>

      <p className="mt-4 text-center text-sm text-[#4B6B00]">
        Belum punya akun AkuTani?{" "}
        <Link href="/register" className="font-bold">
          Daftar Sekarang
        </Link>
      </p>
    </form>
  );
}
