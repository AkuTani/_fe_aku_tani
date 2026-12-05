import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import DashboardContent from "./dashboard-content";

function DashboardSkeleton() {
  return (
    <div className="mx-auto w-full max-w-5xl animate-pulse px-6 pb-16">
      <div className="h-8 w-64 rounded-lg bg-black/10" />
      <div className="mt-3 h-4 w-96 max-w-full rounded bg-black/5" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-32 rounded-2xl bg-white" />
        <div className="h-32 rounded-2xl bg-white" />
        <div className="h-32 rounded-2xl bg-white" />
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#F5F5F3] text-[#1A1A1A]">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/logo.png"
            alt="Aku Tani"
            width={160}
            height={160}
            priority
            className="h-10 w-auto object-contain"
          />
          <span className="text-sm font-semibold text-[#4B6B00]">Dashboard</span>
        </Link>
      </header>

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </main>
  );
}
