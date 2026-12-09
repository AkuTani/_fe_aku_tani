export function SiteFooter() {
  return (
    <footer
      data-motion="footer"
      className="border-t border-[#E7E8E0] bg-[#F7F7F5] px-5 py-6 sm:px-8"
    >
      <div className="mx-auto flex w-full max-w-[1120px] flex-col items-center justify-between gap-2 sm:flex-row">
        <p className="text-[11px] text-[#6B6B6B]">
          © 2026 AkuTani — Platform Pencocokan Tanaman &amp; Iklim
        </p>
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#6B6B6B]">
          Iklim · Tanaman · Presisi
        </p>
      </div>
    </footer>
  );
}
