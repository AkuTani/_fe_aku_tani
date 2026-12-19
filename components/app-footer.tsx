export function AppFooter({
  label,
  tagline = "Iklim · Tanaman · Presisi",
}: {
  label: string;
  tagline?: string;
}) {
  return (
    <footer className="mt-auto border-t border-[#E7E8E0] bg-[#F4F5F2]/80 px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-2 text-[10px] text-[#8A928B] sm:text-[11px]">
        <p>{label}</p>
        <p className="font-mono tracking-[0.18em] uppercase">{tagline}</p>
      </div>
    </footer>
  );
}
