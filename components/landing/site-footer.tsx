export function SiteFooter() {
  return (
    <footer
      data-motion="reveal"
      className="border-t border-[#E7E8E0] bg-[#F7F7F5] px-5 py-6 sm:px-8"
    >
      <div className="mx-auto flex w-full max-w-[1120px] flex-col items-center justify-between gap-2 sm:flex-row">
        <p className="text-[10px] text-gray-500">
          © 2026 AkuTani — Platform Pencocokan Tanaman &amp; Iklim
        </p>
        <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-gray-400">
          Iklim · Tanaman · Presisi
        </p>
      </div>
    </footer>
  );
}
