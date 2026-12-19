import { Loader2 } from "lucide-react";

type PageLoaderProps = {
  label?: string;
};

export function PageLoader({ label = "Menyiapkan dashboard..." }: PageLoaderProps) {
  return (
    <main className="app-canvas flex min-h-screen items-center justify-center px-6 text-[#171717]">
      <div className="app-glass-pill flex flex-col items-center gap-4 rounded-[28px] px-10 py-9 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0E1511] text-[#8BD267]">
          <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" />
        </span>
        <p className="font-serif text-[19px] font-medium italic text-[#9A4A2C]">
          {label}
        </p>
      </div>
    </main>
  );
}
