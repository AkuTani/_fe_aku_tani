"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  Plus,
  Menu,
  X,
  Play,
  Pause,
  ScanLine,
} from "lucide-react";
import {
  FAQS,
  NAV_LINKS,
  PEST_CLASSES,
  PEST_STATS,
  SPECIMENS,
  STEPS,
  WEATHER_SAMPLE,
} from "./landing-content";
import type { WorldController } from "./world/engine";
import "./journey.css";

const chapters = NAV_LINKS.slice(0, 4);
const number = (i: number) => String(i).padStart(2, "0");

function Brand() {
  return (
    <a
      href="#beranda"
      className="valley-brand"
      aria-label="AkuTani, kembali ke beranda"
    >
      <Image src="/_t_logo.png" alt="AkuTani" width={108} height={66} />
    </a>
  );
}

export function LandingExperience() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<WorldController | null>(null);
  const scrollProgress = useRef(0);
  const tourEnd = useRef(0);
  const [phase, setPhase] = useState<"loading" | "ready" | "fallback">(
    "loading",
  );
  const [active, setActive] = useState(0);
  const [menu, setMenu] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState(0);
  const [step, setStep] = useState(0);
  const specimen = SPECIMENS[selected];
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let cancelled = false;
    function fallback() {
      if (cancelled) return;
      world.current?.dispose();
      world.current = null;
      setPlaying(false);
      setPhase("fallback");
    }
    import("./world/engine")
      .then(({ createLandingWorld }) => {
        if (cancelled) return;
        world.current = createLandingWorld(
          el,
          fallback,
          scrollProgress.current,
        );
        setPhase("ready");
      })
      .catch(fallback);
    return () => {
      cancelled = true;
      world.current?.dispose();
      world.current = null;
    };
  }, []);
  useEffect(() => {
    world.current?.setActiveStep(step);
  }, [step, phase]);
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-world-waypoint]"),
    );
    const hero = sections[0];
    const end = sections.findIndex((el) => el.id === "penutup");
    let anchors: number[] = [];
    let height = 0;
    let chapter = 0;
    let opacity = 1;
    function update() {
      const y = Math.max(0, window.scrollY);
      let i = 0;
      while (i < anchors.length - 2 && y >= anchors[i + 1]) i++;
      const distance = Math.max(1, anchors[i + 1] - anchors[i]);
      scrollProgress.current = i + Math.min(1, (y - anchors[i]) / distance);
      world.current?.setProgress(scrollProgress.current);

      let current = i;
      while (
        current + 1 < anchors.length &&
        y + height * 0.46 >= anchors[current + 1]
      )
        current++;
      if (current !== chapter) {
        chapter = current;
        setActive(current);
      }
      const nextOpacity = Math.max(0, 1 - y / (height * 0.54));
      if (nextOpacity !== opacity) {
        opacity = nextOpacity;
        hero.style.opacity = String(opacity);
      }
    }
    function measure() {
      anchors = sections.map((el) => el.offsetTop);
      tourEnd.current = anchors[end];
      height = window.innerHeight;
      update();
    }
    const observer = new ResizeObserver(measure);
    sections.forEach((el) => observer.observe(el));
    measure();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
    };
  }, []);
  useEffect(() => {
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") setMenu(false);
    }
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const start = performance.now();
    const origin = window.scrollY;
    function stop(event?: Event) {
      if (
        event?.target instanceof Element &&
        event.target.closest(".valley-pause")
      )
        return;
      setPlaying(false);
    }
    function move(now: number) {
      const y = origin + ((now - start) * innerHeight) / 8800;
      const target = tourEnd.current;
      window.scrollTo({ top: Math.min(y, target), behavior: "instant" });
      if (y >= target) stop();
      else frame = requestAnimationFrame(move);
    }
    frame = requestAnimationFrame(move);
    const events = [
      "wheel",
      "pointerdown",
      "keydown",
      "touchstart",
      "visibilitychange",
    ];
    events.forEach((event) =>
      window.addEventListener(event, stop, { passive: true }),
    );
    return () => {
      cancelAnimationFrame(frame);
      events.forEach((event) => window.removeEventListener(event, stop));
    };
  }, [playing]);

  return (
    <div className="valley" data-phase={phase} data-chapter={active}>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="valley-shade" aria-hidden="true" />
      <header className="valley-header">
        <Brand />
        <nav aria-label="Navigasi utama">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              aria-current={item.chapter === active ? "location" : undefined}
              href={item.href}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <Link href="/login" className="valley-login">
          Masuk <ArrowUpRight size={15} />
        </Link>
        <button
          aria-controls="valley-menu"
          aria-label={menu ? "Tutup menu" : "Buka menu"}
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
        {menu && (
          <div id="valley-menu" onClick={() => setMenu(false)}>
            {NAV_LINKS.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
                <ArrowDown size={16} />
              </a>
            ))}
            <Link href="/login">
              Masuk
              <ArrowUpRight size={16} />
            </Link>
            <Link href="/register">
              Daftar
              <ArrowUpRight size={16} />
            </Link>
          </div>
        )}
      </header>
      <nav className="valley-rail" aria-label="Posisi bab">
        {[
          { href: "#beranda", label: "Beranda" },
          ...chapters,
          { href: "#penutup", label: "Mulai" },
          NAV_LINKS[4],
        ].map((link, i) => (
          <a
            key={link.href}
            href={link.href}
            aria-label={link.label}
            aria-current={active === i ? "location" : undefined}
          />
        ))}
      </nav>
      {playing && (
        <button className="valley-pause" onClick={() => setPlaying(false)}>
          <Pause size={15} /> Jeda tur
        </button>
      )}
      <main>
        <section id="beranda" className="valley-hero" data-world-waypoint>
          <div className="valley-intro">
            <p className="valley-kicker">00 &nbsp; / &nbsp; Musim tanam</p>
            <h1>
              Kenali <em>iklim.</em>
              <br />
              Pilih <em>tanaman.</em>
            </h1>
            <p>
              Cocokkan kebutuhan tanaman dengan prakiraan cuaca BMKG di desamu.
            </p>
            <Link className="valley-link" href="/register">
              Cek lahan saya <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="valley-index">
            <a className="valley-scroll" href="#meja-uji">
              <ArrowDown size={15} /> Gulir untuk menjelajah
            </a>
            <div>
              {chapters.map((chapter, i) => (
                <a href={chapter.href} key={chapter.href}>
                  <b>{number(i + 1)}</b>
                  {chapter.label}
                </a>
              ))}
            </div>
          </div>
          {!playing && phase === "ready" && (
            <button className="valley-play" onClick={() => setPlaying(true)}>
              <span>
                <Play size={17} fill="currentColor" />
              </span>
              Putar tur
            </button>
          )}
        </section>

        <section id="meja-uji" className="valley-scene" data-world-waypoint>
          <div className="valley-split">
            <div>
              <p className="valley-kicker">
                01 &nbsp; / &nbsp; Meja uji tumbuh
              </p>
              <h2>
                Satu lahan.
                <br />
                <em>Tiga pilihan.</em>
              </h2>
              <p>
                Bandingkan kebutuhan setiap tanaman pada suhu dan kelembapan
                yang sama.
              </p>
              <div
                className="valley-plants"
                role="group"
                aria-label="Pilih spesimen tanaman"
              >
                {SPECIMENS.map((plant, i) => (
                  <button
                    key={plant.id}
                    onClick={() => setSelected(i)}
                    aria-pressed={selected === i}
                  >
                    <Image src={plant.image} alt="" width={240} height={160} />
                    {plant.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="valley-reading" aria-live="polite">
              <small>Ilustrasi kecocokan</small>
              <h3>{specimen.name}</h3>
              <i>{specimen.scientificName}</i>
              <dl>
                <div>
                  <dt>Suhu contoh</dt>
                  <dd>{specimen.sampleTemp}°C</dd>
                  <dt>Ideal {specimen.temp.join("–")}°C</dt>
                </div>
                <div>
                  <dt>Kelembapan</dt>
                  <dd>{specimen.sampleHum}%</dd>
                  <dt>Ideal {specimen.humidity.join("–")}%</dt>
                </div>
              </dl>
              <strong>{specimen.status}</strong>
              <p>{specimen.note}</p>
            </div>
          </div>
        </section>

        <section id="iklim-lokal" className="valley-scene" data-world-waypoint>
          <div className="valley-weather">
            <p className="valley-kicker">02 &nbsp; / &nbsp; Iklim lokal</p>
            <h2>
              Cuaca di <em>desamu.</em>
            </h2>
            <p>
              AkuTani menggunakan kode wilayah desa atau kelurahan untuk membaca
              prakiraan BMKG. Bila data terbatas, kamu akan melihat parameter
              yang belum tersedia.
            </p>
            <dl>
              {WEATHER_SAMPLE.map((item) => (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
            <small>Contoh prakiraan &nbsp; / &nbsp; ADM4 35.79.02.2001</small>
          </div>
        </section>

        <section id="pindai-hama" className="valley-scene" data-world-waypoint>
          <div className="valley-split">
            <div>
              <p className="valley-kicker">03 &nbsp; / &nbsp; Pindai hama</p>
              <h2>
                Amati <em>daun</em>
                <br />
                lebih dekat.
              </h2>
              <p>
                Unggah foto tanaman untuk melihat perkiraan jenis hama, lokasi
                objek dalam foto, dan saran pengendalian.
              </p>
              <Link className="valley-link" href="/pindai">
                <ScanLine size={18} /> Coba pindai hama{" "}
                <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="valley-reading">
              <small>YOLO11s &nbsp; / &nbsp; AgroPest-12</small>
              <dl>
                {PEST_STATS.map((stat) => (
                  <div key={stat.label}>
                    <dt>{stat.label}</dt>
                    <dd>{stat.value}</dd>
                  </div>
                ))}
              </dl>
              <p>
                {PEST_CLASSES.filter((item) => item.isPest)
                  .map((item) => item.name)
                  .join(" · ")}
              </p>
              <p>
                Lebah, cacing tanah, dan tawon juga dikenali. AkuTani tidak
                menyarankan pestisida untuk ketiganya.
              </p>
              <p>
                Model masih dalam pengujian. Konfirmasi hasil dengan penyuluh
                pertanian sebelum mengambil tindakan.
              </p>
            </div>
          </div>
        </section>

        <section id="cara-kerja" className="valley-scene" data-world-waypoint>
          <div className="valley-split">
            <div>
              <p className="valley-kicker">04 &nbsp; / &nbsp; Cara kerja</p>
              <h2>
                Dari lokasi
                <br />
                ke <em>keputusan.</em>
              </h2>
            </div>
            <div className="valley-steps">
              {STEPS.map((item, i) => (
                <button
                  key={item.number}
                  aria-expanded={step === i}
                  onClick={() => setStep(i)}
                >
                  <small>{item.number}</small>
                  <span>{item.title}</span>
                  <Plus size={20} />
                  {step === i && <span>{item.description}</span>}
                </button>
              ))}
            </div>
          </div>
        </section>
        <section id="penutup" className="valley-scene" data-world-waypoint>
          <div>
            <p className="valley-kicker">AkuTani</p>
            <h2>
              Siap <em>menanam?</em>
            </h2>
            <Link href="/register" className="valley-link">
              Mulai cek lahan <ArrowUpRight size={17} />
            </Link>
            <Link href="/login" className="valley-link">
              Masuk akun <ArrowUpRight size={17} />
            </Link>
          </div>
        </section>
        <section id="faq" className="valley-scene" data-world-waypoint>
          <div>
            <p className="valley-kicker">FAQ</p>
            <h2>
              Pertanyaan <em>umum.</em>
            </h2>
            {FAQS.map((faq) => (
              <details key={faq.question}>
                <summary>
                  {faq.question}
                  <Plus size={18} />
                </summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer>
        <Brand />
        <Link href="/tanaman">Katalog tanaman</Link>
        <Link href="/arsitektur">Arsitektur</Link>
        <Link href="/register">Daftar</Link>
        <a href="#beranda">
          Kembali ke atas <ArrowUp size={14} />
        </a>
      </footer>
    </div>
  );
}
