import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "Dari mana AkuTani mengambil data cuaca dan iklim?",
    answer:
      "AkuTani terhubung langsung dengan API Terbuka BMKG untuk mengambil data suhu udara, kelembapan relatif, kecepatan angin, dan prakiraan curah hujan sesuai wilayah administratif lokasi lahan Anda.",
  },
  {
    question:
      "Mengapa alamat saat daftar harus lengkap hingga kelurahan atau desa?",
    answer:
      "Prakiraan cuaca BMKG berbasis kode wilayah ADM4. Semakin lengkap alamat yang Anda isi, semakin presisi kode wilayah yang dipakai untuk mencocokkan kondisi iklim lahan.",
  },
  {
    question: "Bagaimana cara AkuTani menghitung skor kecocokan tanaman?",
    answer:
      "Suhu optimal dibandingkan dengan prakiraan, batas suhu absolut menjadi pengaman, lalu cahaya dan bulan tanam ikut dinilai. Kelembapan, angin, dan hujan dipakai jika datanya tersedia; parameter yang kosong ditandai sebagai data terbatas, bukan ditebak.",
  },
  {
    question: "Dari mana data profil tanaman berasal?",
    answer:
      "Nama ilmiah dan nama daerah divalidasi lewat GBIF. Suhu, pH, curah hujan, tekstur, dan siklus tanam berasal dari FAO ECOCROP. Bulan tanam dicari Claude dengan sumber yang tercatat, lalu disimpan di source_refs dan belum diverifikasi manusia.",
  },
  {
    question: "Apakah data cuaca diperbarui secara berkala?",
    answer:
      "Ya. Data prakiraan diambil dari BMKG dan diperbarui mengikuti jadwal pembaruan API serta cache aplikasi, sehingga rekomendasi tetap relevan dengan kondisi terkini.",
  },
  {
    question: "Komoditas apa saja yang dapat dianalisis di AkuTani?",
    answer:
      "AkuTani mendukung berbagai komoditas hortikultura dan pangan yang datanya tersedia, mulai dari padi, sayuran, hingga tanaman buah. Anda juga dapat mencari komoditas baru untuk dianalisis.",
  },
];

export function Faqs() {
  return (
    <section
      id="faq"
      className="scroll-mt-20 bg-[#F7F7F5] px-5 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto w-full max-w-[860px]">
        <div className="text-center">
          <p
            data-motion="reveal"
            className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#4B6B00]"
          >
            Pertanyaan Umum
          </p>
          <h2
            data-motion="reveal"
            className="mt-4 text-[24px] font-bold leading-tight tracking-tight sm:text-[30px]"
          >
            Pertanyaan yang sering diajukan
          </h2>
          <p
            data-motion="reveal"
            className="mx-auto mt-4 max-w-[540px] text-[12px] leading-relaxed text-gray-500"
          >
            Informasi ringkas mengenai sumber data cuaca BMKG, pemetaan lokasi
            lahan, dan perhitungan kecocokan tanaman.
          </p>
        </div>

        <div className="mt-12 space-y-3">
          {faqs.map((faq, index) => (
            <details
              key={faq.question}
              data-motion="reveal"
              open={index === 0}
              className="group rounded-xl border border-[#E7E8E0] bg-white px-6 py-5"
            >
              <summary className="focus-ring flex cursor-pointer list-none items-center justify-between gap-4 rounded-sm text-[13px] font-semibold [&::-webkit-details-marker]:hidden">
                <span>{faq.question}</span>
                <ChevronDown
                  size={16}
                  className="shrink-0 text-[#6B6B6B] transition group-open:rotate-180"
                />
              </summary>
              <p className="mt-3 max-w-[720px] text-[12px] leading-relaxed text-gray-500">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
