"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LogoutButton({ label }: { label?: string }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogout() {
    setIsSubmitting(true);

    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isSubmitting}
      className="inline-flex items-center justify-center gap-2 rounded-full border border-[#4B6B00]/20 bg-white px-4 py-2.5 text-sm font-medium text-[#4B6B00] transition hover:bg-[#E4F0C8] disabled:cursor-wait disabled:opacity-70"
    >
      <LogOut size={16} />
      {isSubmitting ? "Memproses..." : (label ?? "Keluar")}
    </button>
  );
}
