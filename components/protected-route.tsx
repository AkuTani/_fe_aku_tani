"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/lib/use-session";

/**
 * Penjaga rute terproteksi. Dipasang di layout supaya seluruh halaman turunan
 * (termasuk detail tanaman) ikut teralihkan begitu cookie sesi hilang, bukan
 * hanya halaman yang memasang efeknya sendiri.
 */
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading } = useSession();

  useEffect(() => {
    if (loading || user) return;

    router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, pathname, router]);

  return <>{children}</>;
}
