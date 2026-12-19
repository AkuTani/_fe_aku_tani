import { ShieldAlert } from "lucide-react";

export function PestDisclaimer({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-[22px] border border-[#F0E4C8] bg-[#FDF8EC] px-4 py-3.5 text-xs leading-relaxed text-[#7A5B12]"
      >
        <ShieldAlert
          aria-hidden="true"
          size={15}
          className="mt-0.5 shrink-0 text-[#8A5B00]"
        />
        <p>
          <span className="font-semibold text-[#6B4F0F]">
            Bukan diagnosis final.
          </span>{" "}
          Hasil scan adalah perkiraan model AI dari foto. Selalu verifikasi
          dengan penyuluh pertanian sebelum mengambil tindakan.
        </p>
      </div>
    );
  }

  return (
    <section
      aria-label="Disclaimer hasil scan"
      className="flex items-start gap-3 rounded-[22px] border border-[#F0E4C8] bg-[#FDF8EC] px-4 py-4 text-[#7A5B12] sm:px-5"
    >
      <ShieldAlert
        aria-hidden="true"
        size={16}
        className="mt-0.5 shrink-0 text-[#8A5B00]"
      />
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-[#6B4F0F]">
          Bukan diagnosis final
        </p>
        <p className="mt-0.5 text-xs leading-relaxed">
          Hasil ini adalah prediksi model AI berdasarkan foto, bukan kepastian
          diagnosis. Foto buram, terhalang, atau gejala yang belum khas dapat
          membuat hasil keliru. Konsultasikan dengan penyuluh pertanian atau
          petugas dinas pertanian sebelum mengambil tindakan, terutama sebelum
          menggunakan pestisida. Gunakan pestisida hanya sesuai label produk
          terdaftar.
        </p>
      </div>
    </section>
  );
}
