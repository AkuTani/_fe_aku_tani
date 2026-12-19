"use client";

import { useRouter } from "next/navigation";
import { useSession, logoutSession } from "@/lib/use-session";
import { useRegionName } from "@/lib/use-region";
import { usePlantCatalog } from "@/lib/use-plant-catalog";
import { PageLoader } from "@/components/page-loader";
import { IklimScreen } from "./iklim-screen";

export function IklimView() {
  const router = useRouter();
  const { user, loading: userLoading, status: sessionStatus } = useSession();
  const { region, loading: regionLoading } = useRegionName(user);
  const {
    plants,
    weather,
    loading: catalogLoading,
    weatherError,
    fallback,
    retry,
  } = usePlantCatalog(user?.adm4);

  async function handleLogout() {
    await logoutSession();
    router.replace("/login");
    router.refresh();
  }

  if (userLoading) {
    return <PageLoader label="Memeriksa sesi..." />;
  }

  if (sessionStatus === "error") {
    return <PageLoader label="Gagal menghubungi server. Muat ulang halaman." />;
  }

  if (!user) {
    return <PageLoader label="Mengalihkan ke halaman masuk..." />;
  }

  const hasAdm4 = Boolean(user.adm4);
  const loading = hasAdm4 && catalogLoading;

  return (
    <IklimScreen
      user={user}
      region={region}
      regionLoading={regionLoading}
      weather={weather}
      weatherLoading={loading && !weather}
      weatherError={weatherError}
      plants={plants}
      catalogLoading={loading}
      catalogFallback={fallback}
      onRetry={retry}
      onLogout={handleLogout}
    />
  );
}
