"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/lib/use-session";
import { AppMotion } from "@/components/app-3d/app-motion";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, status } = useSession();

  useEffect(() => {
    if (loading || user || status === "error") return;

    router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, status, pathname, router]);

  return <AppMotion>{children}</AppMotion>;
}
