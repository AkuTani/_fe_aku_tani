import { Loader2 } from "lucide-react";

type PageLoaderProps = {
  label?: string;
};

export function PageLoader({ label = "Menyiapkan dashboard..." }: PageLoaderProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F5F2] text-[#1B1B1B]">
      <div className="flex flex-col items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E5E7E1] bg-white">
          <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" />
        </span>
        <p className="text-sm text-[#6B6B6B]">{label}</p>
      </div>
    </main>
  );
}
