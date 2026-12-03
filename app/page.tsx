"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Inter } from "next/font/google";
import { ArrowRight, CloudSun, Search, Zap } from "lucide-react";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

const navigation = [
  { id: "beranda", label: "Beranda" },
  { id: "fitur", label: "Fitur" },
  { id: "cara-kerja", label: "Cara kerja" },
  { id: "tanaman", label: "Tanaman" },
  { id: "faq", label: "FAQ" },
] as const;

const highlights = [
  {
    number: "01",
    title: "Kenali tanamannya",
    description: "Kebutuhan tumbuh yang mudah dipahami",
  },
  {
    number: "02",
    title: "Pahami iklimnya",
    description: "Pertimbangkan kondisi di sekitarmu",
  },
  {
    number: "03",
    title: "Mulai langkahmu",
    description: "Dari memilih, hingga siap menanam",
  },
];

const features = [
  {
    Icon: Search,
    title: "Temukan tanamanmu",
    description:
      "Jelajahi daftar tanaman dan cari pilihan yang ingin kamu tanam. Mulai dari sayuran yang dekat dengan keseharianmu.",
  },
  {
    Icon: Zap,
    title: "Kenali kebutuhan tumbuh",
    description:
      "Lihat rentang suhu, kelembapan, serta kebutuhan air dan cahaya dalam satu tempat yang mudah dibaca.",
  },
  {
    Icon: CloudSun,
    title: "Cek dengan iklim sekitar",
    description:
      "Bandingkan kebutuhan tanaman dengan kondisi iklim untuk melihat hal yang sesuai dan yang perlu diperhatikan.",
  },
];

const steps = [
  {
    number: "01",
    title: "Buat akun",
    description: "Daftar atau masuk untuk mulai menjelajahi fitur Aku Tani.",
  },
  {
    number: "02",
    title: "Pilih tanaman",
    description: "Cari tanaman yang kamu sukai dan pelajari kebutuhan tumbuhnya.",
  },
  {
    number: "03",
    title: "Cek kecocokan",
    description:
      "Lihat perbandingan dengan iklim, lalu tentukan langkah menanammu.",
  },
];

const plants = [
  {
    category: "SAYURAN DAUN",
    name: "Kangkung",
    description:
      "Sayuran daun yang tumbuh baik di lingkungan hangat dengan tanah yang lembap.",
    image: "/_kangkung.jpg",
    alt: "Tanaman kangkung berdaun hijau",
  },
  {
    category: "TANAMAN BUAH",
    name: "Cabai",
    description:
      "Tanaman buah dari genus Capsicum yang cocok ditanam di area terbuka dan hangat.",
    image: "/_cabai.jpg",
    alt: "Tanaman cabai yang tumbuh di kebun",
  },
  {
    category: "SAYURAN DAUN",
    name: "Pakcoy",
    description:
      "Sayuran berdaun hijau dengan batang renyah yang menyukai tanah subur dan lembap.",
    image: "/Pakcoy.webp",
    alt: "Tanaman pakcoy berdaun hijau",
  },
];

const questions = [
  {
    question: "Harus punya kebun yang luas?",
    answer:
      "Tidak harus. Kamu bisa mulai dari ruang kecil atau pot. Tetap sesuaikan pilihan tanaman dengan ruang, cahaya, dan perawatan yang tersedia.",
  },
  {
    question: "Apa yang dibandingkan saat cek iklim?",
    answer:
      "Kamu dapat melihat perbandingan suhu dan kelembapan dengan kebutuhan tanaman. Informasi air dan cahaya menjadi pertimbangan tambahan.",
  },
  {
    question: "Apakah hasil cek menjamin tanaman tumbuh?",
    answer:
      "Tidak. Kondisi tanah, penyiraman, cahaya, hama, dan perawatan juga berpengaruh. Gunakan hasil cek sebagai bahan pertimbangan awal.",
  },
  {
    question: "Bagaimana cara mulai menggunakan Aku Tani?",
    answer:
      "Pilih Daftar untuk membuat akun, atau Masuk jika sudah punya akun. Setelah itu, cari tanaman dan pelajari kebutuhan tumbuhnya.",
  },
];

const linkFocus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#435E19] focus-visible:ring-offset-2";

function NavigationLinks({
  activeSection,
  className = "",
  light = false,
}: {
  activeSection: string;
  className?: string;
  light?: boolean;
}) {
  return (
    <nav aria-label="Navigasi bagian" className={className}>
      {navigation.map(({ id, label }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={activeSection === id ? "location" : undefined}
          className={`${linkFocus} whitespace-nowrap text-[11px] font-semibold transition-colors sm:text-sm ${
            activeSection === id
              ? `font-medium ${light ? "text-[#E4F0C2]" : "text-[#435E19]"}`
              : light
                ? "text-white/85 hover:text-white"
                : "text-black/75 hover:text-[#435E19]"
          }`}
        >
          {label}
        </a>
      ))}
    </nav>
  );
}

export default function LandingPage() {
  const [activeSection, setActiveSection] = useState("beranda");
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const visibleSection = visibleSections[0];
        if (visibleSection) setActiveSection(visibleSection.target.id);
      },
      { rootMargin: "-25% 0px -65% 0px", threshold: 0 },
    );

    navigation.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) sectionObserver.observe(section);
    });

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-visible", "true");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.setAttribute("data-reveal-ready", "true");
      document.querySelectorAll("[data-reveal]").forEach((element) => {
        revealObserver.observe(element);
      });
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      sectionObserver.disconnect();
      revealObserver.disconnect();
      document.documentElement.removeAttribute("data-reveal-ready");
    };
  }, []);

  return (
    <div className={`${inter.className} min-h-screen overflow-x-clip bg-white text-black`}>
      <header className="fixed left-1/2 top-4 z-50 w-[calc(100%-2rem)] max-w-6xl -translate-x-1/2 sm:w-[calc(100%-4rem)]">
        <nav
          aria-label="Navigasi utama"
          className={`flex items-center justify-between gap-3 rounded-full bg-white px-4 py-2.5 transition-all duration-300 sm:px-5 ${
            isScrolled
              ? "bg-white/90 shadow-md backdrop-blur-md"
              : "shadow-sm"
          }`}
        >
          <a
            href="#beranda"
            aria-label="Aku Tani, ke beranda"
            className={`${linkFocus} flex h-11 shrink-0 items-center rounded-full`}
          >
            <Image
              src="/_t_logo.png"
              alt="Logo Aku Tani"
              width={72}
              height={44}
              priority
              className="h-11 w-auto object-contain"
            />
          </a>

          <NavigationLinks
            activeSection={activeSection}
            className="hidden items-center gap-5 md:flex lg:gap-8"
          />

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <a
              href="/login"
              className={`${linkFocus} inline-flex items-center justify-center rounded-full border border-black/15 bg-white px-3 py-2 text-xs font-semibold transition-colors hover:border-[#435E19] hover:text-[#435E19] sm:px-4 sm:text-sm`}
            >
              Masuk
            </a>
            <a
              href="/register"
              className={`${linkFocus} inline-flex items-center justify-center rounded-full bg-black px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-black/80 sm:px-5 sm:text-sm`}
            >
              Daftar
            </a>
          </div>
        </nav>
      </header>

      <main>
        <section
          id="beranda"
          className="relative isolate min-h-[720px] scroll-mt-24 overflow-hidden bg-[#34382e] px-5 pb-12 pt-20 text-white sm:px-8 sm:pt-28"
        >
          <Image
            src="/_hero_section_image.png"
            alt="Tangan menanam bibit sayur di tanah"
            fill
            priority
            sizes="100vw"
            className="absolute inset-0 -z-20 object-cover"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/50 to-black/10" />
          <div className="absolute inset-0 -z-10 bg-black/10" />

          <div className="mx-auto max-w-6xl md:hidden">
            <NavigationLinks
              activeSection={activeSection}
              light
              className="flex items-center justify-between gap-2 py-3 text-white"
            />
          </div>

          <div className="relative mx-auto flex min-h-0 max-w-6xl flex-col justify-start pt-5 md:min-h-[592px] md:pt-4">
            <p className="mb-5 inline-flex w-fit rounded-full bg-[#E4F0C2] px-4 py-2 text-[10px] font-semibold tracking-wide text-black">
              TEMAN TUMBUH ANDA
            </p>
            <div className="hidden md:absolute md:right-0 md:top-4 md:inline-flex md:rounded-full md:bg-[#E4F0C2] md:px-6 md:py-2.5 md:text-xs md:font-medium md:text-[#435E19]">
              Dari rasa ingin tahu, jadi tumbuh.
            </div>

            <h1 className="max-w-3xl text-[clamp(1.875rem,8vw,3rem)] font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Tanaman yang tepat,
              <br />
              untuk iklim
              <br />
              <span className="text-[#E4F0C2]">di sekitarmu.</span>
            </h1>
            <p className="mt-6 max-w-xl text-sm leading-6 text-white/90 sm:text-base sm:leading-7">
              Temukan tanaman, pahami kebutuhan tumbuhnya, dan cocokkan dengan
              kondisi iklim. Langkah kecil untuk mulai menanam dengan lebih
              terarah.
            </p>

            <div className="mt-7 grid grid-cols-2 gap-3 sm:flex sm:items-center">
              <a
                href="/register"
                className={`${linkFocus} inline-flex min-h-11 min-w-0 items-center justify-center gap-1 whitespace-nowrap rounded-full bg-[#E4F0C2] px-3 py-3 text-xs font-semibold text-black transition-colors hover:bg-white sm:gap-2 sm:px-6 sm:text-sm`}
              >
                Daftar sekarang
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </a>
              <a
                href="#fitur"
                className={`${linkFocus} inline-flex min-h-11 min-w-0 items-center justify-center whitespace-nowrap rounded-full border border-white/60 bg-black/35 px-3 py-3 text-xs font-semibold text-white transition-colors hover:bg-black/60 sm:px-6 sm:text-sm`}
              >
                Kenali fitur
              </a>
            </div>
            <p className="mt-4 text-xs font-medium text-white sm:text-sm">
              Sudah punya akun?{" "}
              <a
                href="/login"
                className={`${linkFocus} rounded-sm font-semibold text-white underline underline-offset-2`}
              >
                Masuk
              </a>{" "}
              untuk melanjutkan.
            </p>
            <p className="mt-5 w-fit rounded-full bg-[#E4F0C2] px-5 py-2 text-[11px] font-medium text-[#435E19] md:hidden">
              Dari rasa ingin tahu, jadi tumbuh.
            </p>
          </div>

          <aside className="mx-auto mt-4 max-w-6xl rounded-md bg-black/60 text-white md:absolute md:bottom-12 md:left-1/2 md:mt-0 md:w-[calc(100%-4rem)] md:-translate-x-1/2 md:bg-transparent md:p-0">
            <div className="rounded-md bg-black/60 p-5 backdrop-blur-sm md:ml-auto md:max-w-sm">
              <h2 className="text-base font-bold">Tumbuh dimulai dari tahu.</h2>
              <p className="mt-2 text-sm font-medium leading-6 text-white/85">
                Kenali suhu, air, dan cahaya yang dibutuhkan tanamanmu.
              </p>
            </div>
          </aside>
        </section>

        <section
          aria-label="Langkah awal bersama Aku Tani"
          className="bg-[#E4F0C2] px-5 py-7 sm:px-8"
        >
          <ol className="mx-auto grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-8">
            {highlights.map((item) => (
              <li key={item.number} className="flex gap-5">
                <span className="pt-0.5 text-sm font-bold text-[#435E19] sm:text-base">
                  {item.number}
                </span>
                <div>
                  <h2 className="text-base font-semibold sm:text-lg">{item.title}</h2>
                  <p className="mt-1 text-xs text-black/75 sm:text-sm">{item.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section
          id="fitur"
          className="scroll-mt-24 bg-[#F5F5F3] px-5 py-12 sm:px-8 sm:py-20"
        >
          <div className="mx-auto max-w-6xl">
            <div data-reveal className="max-w-3xl">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#435E19]">
                LEBIH KENAL, LEBIH SIAP
              </p>
              <h2 className="mt-4 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
                Bekal sederhana sebelum mulai menanam.
              </h2>
              <p className="mt-5 max-w-xl text-sm leading-6 text-black/70 sm:text-base sm:leading-7">
                Aku Tani membantumu memahami pilihan tanaman, bukan sekadar
                menebak mana yang bisa tumbuh.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-8 sm:mt-14 sm:grid-cols-3 sm:gap-7">
              {features.map(({ Icon, title, description }) => (
                <article
                  key={title}
                  data-reveal
                  className="grid grid-cols-[20px_minmax(0,1fr)] items-start gap-x-4 border-t border-black/70 pt-5 sm:block"
                >
                  <Icon
                    aria-hidden="true"
                    className="h-5 w-5 stroke-[1.5] text-black/80"
                  />
                  <h3 className="col-start-2 text-xl font-bold tracking-tight sm:mt-5">
                    {title}
                  </h3>
                  <p className="col-start-2 mt-2 text-sm font-medium leading-5 text-black/70 sm:mt-3 sm:leading-6">
                    {description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="tanaman"
          className="scroll-mt-24 bg-white px-5 py-16 sm:px-8 sm:py-24"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
            <div data-reveal className="lg:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#435E19]">
                MULAI DARI SATU TANAMAN
              </p>
              <h2 className="mt-4 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-4xl">
                Kenalan dengan
                <br className="hidden md:block" />
                penghuni kebunmu.
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-6 text-black/70">
                Kangkung, cabai, atau pakcoy—temukan pilihanmu dan pelajari apa
                yang dibutuhkannya untuk tumbuh.
              </p>
              <blockquote className="mt-6 border-l border-[#435E19]/40 pl-4">
                <p className="text-sm font-semibold">
                  Belum tahu harus mulai dari mana?
                </p>
                <p className="mt-2 text-sm leading-6 text-black/70">
                  Kenali kebutuhan tanaman terlebih dahulu, lalu pertimbangkan
                  kondisi tempatmu menanam.
                </p>
              </blockquote>
              <a
                href="/register"
                className={`${linkFocus} mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-black px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-black/80`}
              >
                Daftar dan jelajahi
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>

            <div data-reveal className="lg:col-span-7">
              <ul>
                {plants.map((plant) => (
                  <li
                    key={plant.name}
                    className="group border-b border-black/20 py-4 first:pt-0"
                  >
                    <a
                      href="#"
                      aria-label={`Pelajari tanaman ${plant.name}`}
                      className={`${linkFocus} grid grid-cols-[84px_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 rounded-sm py-1 sm:grid-cols-[110px_minmax(0,1fr)_auto] sm:gap-x-5`}
                    >
                      <span className="relative col-start-1 row-span-1 block h-[80px] overflow-hidden rounded-lg bg-[#E8E8E4] sm:row-span-2 sm:h-[105px]">
                        <Image
                          src={plant.image}
                          alt={plant.alt}
                          fill
                          sizes="(max-width: 640px) 84px, 110px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      </span>
                      <div className="min-w-0 self-start">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-[#435E19]">
                          {plant.category}
                        </p>
                        <h3 className="mt-1 text-xl font-semibold tracking-tight">
                          {plant.name}
                        </h3>
                      </div>
                      <ArrowRight
                        aria-hidden="true"
                        className="col-start-3 row-start-1 h-4 w-4 self-start text-[#435E19] transition-transform duration-300 group-hover:translate-x-1"
                      />
                      <p className="col-span-3 col-start-1 row-start-2 text-xs leading-5 text-black/70 sm:col-span-1 sm:col-start-2 sm:row-start-2">
                        {plant.description}
                      </p>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[11px] text-black/60">
                Contoh tanaman dalam katalog Aku Tani.
              </p>
            </div>
          </div>
        </section>

        <section
          id="cara-kerja"
          className="scroll-mt-24 bg-black px-5 py-16 text-white sm:px-8 sm:py-24"
        >
          <div className="mx-auto max-w-6xl">
            <div data-reveal>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#E4F0C2]">
                DARI INGIN MENANAM, JADI PAHAM
              </p>
              <h2 className="mt-4 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
                Tiga langkah untuk memulai.
              </h2>
              <p className="mt-5 text-base leading-6 text-white/70 sm:text-sm">
                Tidak perlu tahu semuanya dari awal. Mulai dari satu tanaman
                dulu.
              </p>
            </div>

            <ol className="mt-12 grid grid-cols-1 gap-8 sm:mt-14 sm:grid-cols-3 sm:gap-7">
              {steps.map((step) => (
                <li
                  key={step.number}
                  data-reveal
                  className="flex items-start gap-4 border-t border-white/50 pt-5 sm:block"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E4F0C2] text-base font-semibold text-black">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="text-xl font-bold sm:mt-5 sm:text-lg sm:font-semibold">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-base leading-6 text-white/70 sm:mt-3 sm:text-sm">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section
          id="faq"
          className="scroll-mt-24 bg-white px-5 py-16 sm:px-8 sm:py-24"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <div data-reveal className="lg:col-span-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#435E19]">
                PERTANYAAN UMUM
              </p>
              <h2 className="mt-4 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
                Masih penasaran?
              </h2>
            </div>
            <div data-reveal className="lg:col-span-8">
              {questions.map(({ question, answer }) => (
                <article
                  key={question}
                  className="border-b border-black/30 py-5 first:pt-0"
                >
                  <h3 className="text-base font-bold sm:text-lg">
                    {question}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-black/70">
                    {answer}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#E4F0C2] px-5 py-16 text-center sm:px-8 sm:py-24">
          <div data-reveal className="mx-auto max-w-4xl">
            <h2 className="text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl">
              Siap memulai
              <br />
              cerita tumbuhmu?
            </h2>
            <p className="mt-5 text-sm text-black/75 sm:text-base">
              Mulai dari satu pilihan tanaman bersama Aku Tani.
            </p>
            <div className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row sm:justify-center">
              <a
                href="/register"
                className={`${linkFocus} inline-flex min-h-11 items-center justify-center rounded-full bg-black px-7 py-3 text-sm font-medium text-white transition-colors hover:bg-black/80 sm:w-auto`}
              >
                Daftar sekarang
              </a>
              <a
                href="/login"
                className={`${linkFocus} inline-flex min-h-11 items-center justify-center rounded-full border border-[#435E19]/35 px-6 py-3 text-sm font-medium transition-colors hover:bg-white/40 sm:w-auto`}
              >
                Sudah punya akun? Masuk
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white px-5 pb-5 pt-12 sm:px-8 sm:pt-14">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-2 gap-10 pb-10 sm:grid-cols-3 lg:grid-cols-[1.4fr_1fr_1fr]">
            <div className="col-span-2 flex items-center gap-6 sm:col-span-1 sm:block">
              <a
                href="#beranda"
                aria-label="Aku Tani, ke beranda"
                className={`${linkFocus} inline-flex rounded-sm`}
              >
                <Image
                  src="/_t_logo.png"
                  alt="Logo Aku Tani"
                  width={92}
                  height={56}
                  className="h-14 w-auto object-contain"
                />
              </a>
              <p className="mt-0 max-w-[14rem] text-sm font-medium leading-5 text-black/70 sm:mt-4 sm:max-w-xs sm:leading-6">
                Kenali tanaman. Pahami iklim.
                <br />
                Mulai menanam.
              </p>
            </div>

            <div>
              <h2 className="text-xs font-extrabold">Jelajahi</h2>
              <ul className="mt-3 space-y-2 text-xs text-black/70">
                <li>
                  <a className={`${linkFocus} rounded-sm hover:text-black`} href="#fitur">
                    Fitur Aku Tani
                  </a>
                </li>
                <li>
                  <a className={`${linkFocus} rounded-sm hover:text-black`} href="#cara-kerja">
                    Cara kerja
                  </a>
                </li>
                <li>
                  <a className={`${linkFocus} rounded-sm hover:text-black`} href="#tanaman">
                    Pilihan tanaman
                  </a>
                </li>
                <li>
                  <a className={`${linkFocus} rounded-sm hover:text-black`} href="#faq">
                    Pertanyaan umum
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-extrabold">Mulai bersama kami</h2>
              <ul className="mt-3 space-y-2 text-xs text-black/70">
                <li>
                  <a className={`${linkFocus} rounded-sm hover:text-black`} href="/register">
                    Daftar akun
                  </a>
                </li>
                <li>
                  <a className={`${linkFocus} rounded-sm hover:text-black`} href="/login">
                    Masuk
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-black/20 pt-4 text-[11px] text-black/65 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Aku Tani</p>
            <p>Teman untuk langkah pertama menanammu.</p>
          </div>
        </div>
      </footer>

      <style jsx global>{`
        html {
          scroll-behavior: smooth;
        }

        html[data-reveal-ready="true"] [data-reveal]:not([data-visible="true"]) {
          opacity: 0;
          transform: translateY(14px);
        }

        [data-reveal] {
          transition:
            opacity 650ms ease,
            transform 650ms ease;
        }

        [data-reveal][data-visible="true"] {
          opacity: 1;
          transform: translateY(0);
        }

        @media (prefers-reduced-motion: reduce) {
          html {
            scroll-behavior: auto;
          }

          [data-reveal] {
            opacity: 1 !important;
            transform: none !important;
            transition: none !important;
          }

          *,
          *::before,
          *::after {
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}
