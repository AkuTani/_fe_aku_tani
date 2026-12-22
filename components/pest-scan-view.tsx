"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Camera,
  CircleAlert,
  GripVertical,
  History,
  Loader2,
  RefreshCw,
  ScanLine,
  Upload,
  X,
} from "lucide-react";
import {
  ApiError,
  getErrorMessage,
  scanPestImage,
  type PestScan,
} from "@/lib/api";
import {
  compressImageFile,
  formatFileSize,
  ImageProcessError,
  type CompressedImage,
} from "@/lib/image-compress";
import {
  findPindaiLibraryPhoto,
  PINDAI_LIBRARY_DRAG_TYPE,
  PINDAI_LIBRARY_PHOTOS,
  type PindaiLibraryPhoto,
} from "@/lib/pindai-library";
import { useSession, logoutSession } from "@/lib/use-session";
import { SiteNav } from "@/components/site-nav";
import { PageLoader } from "@/components/page-loader";
import { AppFooter } from "@/components/app-footer";
import { AppStage } from "@/components/app-3d/stage";
import { PestDisclaimer } from "@/components/pest-disclaimer";
import { PestScanResult } from "@/components/pest-scan-result";

const focusRingClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F7D26]";
const primaryButtonClass = `app-btn-primary h-11 px-5 text-xs disabled:cursor-wait ${focusRingClass}`;
const secondaryButtonClass = `app-btn-secondary h-11 px-5 text-xs disabled:cursor-not-allowed disabled:opacity-40 ${focusRingClass}`;

type ScanBusy = "fetch" | "compress" | "scan" | null;

function cameraErrorMessage(caught: unknown): string {
  const name =
    caught instanceof DOMException
      ? caught.name
      : caught instanceof Error
        ? caught.name
        : "";
  if (name === "NotAllowedError" || name === "SecurityError") {
    return 'Izin kamera ditolak. Izinkan akses kamera di pengaturan browser, atau gunakan opsi "Unggah file".';
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return 'Kamera tidak ditemukan di perangkat ini. Gunakan opsi "Unggah file".';
  }
  if (name === "NotReadableError") {
    return "Kamera sedang dipakai aplikasi lain. Tutup aplikasi tersebut lalu coba lagi.";
  }
  return 'Kamera tidak dapat dibuka. Gunakan opsi "Unggah file".';
}

function scanErrorMessage(caught: unknown): string {
  if (caught instanceof ApiError) {
    if (caught.status === 413) {
      const message = caught.message.trim();
      const generic =
        !message ||
        message.toLowerCase() === "payload too large" ||
        /file too large/i.test(message);
      return generic
        ? "Ukuran gambar terlalu besar. Maksimal 5 MB."
        : message;
    }
    if (caught.status === 400 && /file too large/i.test(caught.message)) {
      return "Ukuran gambar terlalu besar. Maksimal 5 MB.";
    }
  }
  return getErrorMessage(caught);
}

export function PestScanView() {
  const router = useRouter();
  const { user, loading: userLoading } = useSession();
  const [compressed, setCompressed] = useState<CompressedImage | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<PestScan | null>(null);
  const [busy, setBusy] = useState<ScanBusy>(null);
  const [error, setError] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const previewRef = useRef<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    if (!cameraOpen) return;
    const video = videoRef.current;
    const stream = streamRef.current;
    if (!video || !stream) return;
    video.srcObject = stream;
    void video.play().catch(() => {});
  }, [cameraOpen]);

  useEffect(() => {
    if (!cameraOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setCameraOpen(false);
      setCameraError(null);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cameraOpen]);

  async function handleLogout() {
    await logoutSession();
    router.replace("/login");
    router.refresh();
  }

  function closeCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOpen(false);
    setCameraError(null);
  }

  async function openCamera() {
    setError(null);
    setCameraError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setError(
        'Kamera langsung tidak tersedia di browser atau koneksi ini. Gunakan opsi "Unggah file" untuk memilih foto dari perangkat.',
      );
      return;
    }
    setCameraStarting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });
      streamRef.current = stream;
      setCameraOpen(true);
    } catch (caught) {
      setError(cameraErrorMessage(caught));
    } finally {
      setCameraStarting(false);
    }
  }

  async function handleFile(file: File) {
    setError(null);
    setResult(null);
    setBusy("compress");
    try {
      const next = await compressImageFile(file, file.name);
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      const url = URL.createObjectURL(next.blob);
      previewRef.current = url;
      setPreviewUrl(url);
      setCompressed(next);
    } catch (caught) {
      setCompressed(null);
      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current);
        previewRef.current = null;
      }
      setPreviewUrl(null);
      setError(
        caught instanceof ImageProcessError
          ? caught.message
          : "Gambar tidak dapat diproses. Coba foto lain dengan format JPG, PNG, atau WebP.",
      );
    } finally {
      setBusy(null);
    }
  }

  function handleInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void handleFile(file);
  }

  async function handleLibraryPhoto(photo: PindaiLibraryPhoto) {
    if (busy) return;
    setError(null);
    setResult(null);
    setBusy("fetch");
    try {
      const response = await fetch(photo.src);
      if (!response.ok) throw new Error("library-unavailable");
      const blob = await response.blob();
      const filename = photo.src.split("/").pop() ?? `${photo.id}.jpg`;
      const file = new File([blob], filename, {
        type: blob.type || "image/jpeg",
      });
      await handleFile(file);
    } catch {
      setBusy(null);
      setError(
        "Foto contoh gagal dimuat. Coba pilih foto library lain atau unggah foto dari perangkat.",
      );
    }
  }

  async function captureFrame() {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setCameraError("Kamera belum siap. Tunggu sebentar lalu coba lagi.");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      setCameraError("Gagal mengambil gambar dari kamera.");
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.92),
    );
    if (!blob) {
      setCameraError("Gagal mengambil gambar dari kamera.");
      return;
    }
    closeCamera();
    await handleFile(
      new File([blob], `kamera-${Date.now()}.jpg`, { type: "image/jpeg" }),
    );
  }

  async function runScan() {
    if (!compressed || busy === "scan") return;
    setError(null);
    setBusy("scan");
    try {
      const scan = await scanPestImage(compressed.blob, {
        filename: compressed.filename,
      });
      setResult(scan);
    } catch (caught) {
      setError(scanErrorMessage(caught));
    } finally {
      setBusy(null);
    }
  }

  function resetAll() {
    setResult(null);
    setCompressed(null);
    setError(null);
    setBusy(null);
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }
    setPreviewUrl(null);
  }

  if (userLoading || !user) {
    return <PageLoader label="Menyiapkan halaman pindai..." />;
  }

  return (
    <main className="app-canvas flex min-h-screen flex-col text-[#171717]">
      <SiteNav user={user} onLogout={handleLogout} />

      <div className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        <div data-app-reveal="hero" className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="font-serif text-[clamp(2.1rem,4vw,2.9rem)] font-medium leading-[1.03] tracking-[-0.02em] text-[#171717]">
              Pindai <em className="italic text-[#9A4A2C]">Hama</em> dari Foto
              Tanaman
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#6B6B6B] sm:text-[15px]">
              Ambil atau unggah foto bagian tanaman yang dicurigai terserang
              hama. Gambar dikompres di perangkat Anda ke maksimal 1600 px
              sebelum dikirim ke model.
            </p>
          </div>
          <Link
            href="/riwayat"
            className={`app-glass-pill inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-[#2B2B2B] transition hover:text-[#3F7D26] ${focusRingClass}`}
          >
            <History aria-hidden="true" size={14} />
            Riwayat scan
          </Link>
        </div>

        <div data-app-reveal="hero" className="mt-6 overflow-hidden rounded-[26px] border border-[#E7E8E0] bg-[#0c120f] shadow-[0_14px_34px_rgba(31,42,36,0.08)]">
          <AppStage
            variant="scan"
            scanning={busy === "scan"}
            className={
              result
                ? "h-[180px] sm:h-[210px]"
                : "h-[250px] sm:h-[310px]"
            }
          />
        </div>

        {!result ? (
          <div className="mt-5">
            <PestDisclaimer compact />
          </div>
        ) : null}

        <div data-app-reveal="section" className="mt-5 sm:mt-6">
          {result ? (
            <PestScanResult
              scan={result}
              imageSrc={previewUrl ?? result.image_url}
              imageNote="Foto yang Anda kirim (sudah dikompres di perangkat)."
              actions={
                <>
                  <button
                    type="button"
                    onClick={resetAll}
                    className={primaryButtonClass}
                  >
                    <ScanLine aria-hidden="true" size={14} />
                    Scan tanaman lain
                  </button>
                  <Link href="/riwayat" className={secondaryButtonClass}>
                    Buka riwayat
                    <ArrowRight aria-hidden="true" size={14} />
                  </Link>
                </>
              }
            />
          ) : compressed && previewUrl ? (
            <PreviewPanel
              compressed={compressed}
              previewUrl={previewUrl}
              busy={busy}
              error={error}
              onScan={runScan}
              onReset={resetAll}
            />
          ) : (
            <InputPanel
              busy={busy}
              error={error}
              cameraStarting={cameraStarting}
              onOpenCamera={openCamera}
              onInputChange={handleInputChange}
              onLibraryPick={(photo) => void handleLibraryPhoto(photo)}
              onFileDrop={(file) => {
                if (busy) return;
                void handleFile(file);
              }}
            />
          )}
        </div>
      </div>

      <AppFooter
        label="© 2026 AkuTani · Pemindaian Hama Tanaman"
        tagline="Deteksi · Saran · Verifikasi"
      />

      {cameraOpen ? (
        <CameraDialog
          videoRef={videoRef}
          error={cameraError}
          onCapture={() => void captureFrame()}
          onClose={closeCamera}
        />
      ) : null}
    </main>
  );
}

function InputPanel({
  busy,
  error,
  cameraStarting,
  onOpenCamera,
  onInputChange,
  onLibraryPick,
  onFileDrop,
}: {
  busy: ScanBusy;
  error: string | null;
  cameraStarting: boolean;
  onOpenCamera: () => void;
  onInputChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onLibraryPick: (photo: PindaiLibraryPhoto) => void;
  onFileDrop: (file: File) => void;
}) {
  const disabled = busy !== null;
  const [uploadDragOver, setUploadDragOver] = useState(false);
  const [draggingLibraryId, setDraggingLibraryId] = useState<string | null>(
    null,
  );

  function hasDroppablePayload(event: React.DragEvent<HTMLElement>) {
    const types = Array.from(event.dataTransfer.types);
    return (
      types.includes(PINDAI_LIBRARY_DRAG_TYPE) ||
      types.includes("Files") ||
      types.includes("text/plain")
    );
  }

  function handleUploadDragEnter(event: React.DragEvent<HTMLElement>) {
    if (disabled || !hasDroppablePayload(event)) return;
    event.preventDefault();
    setUploadDragOver(true);
  }

  function handleUploadDragOver(event: React.DragEvent<HTMLElement>) {
    if (disabled || !hasDroppablePayload(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    setUploadDragOver(true);
  }

  function handleUploadDragLeave(event: React.DragEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const { clientX, clientY } = event;
    if (
      clientX > rect.left &&
      clientX < rect.right &&
      clientY > rect.top &&
      clientY < rect.bottom
    ) {
      return;
    }
    setUploadDragOver(false);
  }

  function handleUploadDrop(event: React.DragEvent<HTMLElement>) {
    if (disabled || !hasDroppablePayload(event)) return;
    event.preventDefault();
    setUploadDragOver(false);
    setDraggingLibraryId(null);

    const droppedSrc =
      event.dataTransfer.getData(PINDAI_LIBRARY_DRAG_TYPE) ||
      event.dataTransfer.getData("text/plain");
    const photo = findPindaiLibraryPhoto(droppedSrc);
    if (photo) {
      onLibraryPick(photo);
      return;
    }

    const file = event.dataTransfer.files?.[0];
    if (file) onFileDrop(file);
  }

  const uploadIsTarget = uploadDragOver || draggingLibraryId !== null;

  return (
    <div>
      {error ? (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-[18px] border border-[#F0D9D2] bg-[#FDF7F5] px-4 py-3 text-xs leading-relaxed text-[#8A3B2E]"
        >
          <CircleAlert aria-hidden="true" size={16} className="mt-0.5 shrink-0" />
          <p className="flex-1">{error}</p>
        </div>
      ) : null}

      {busy === "fetch" || busy === "compress" ? (
        <div
          role="status"
          className="mb-4 flex items-center gap-2.5 rounded-[18px] border border-[#E7E8E0] bg-white px-4 py-3 text-xs text-[#5E5E5E]"
        >
          <Loader2 aria-hidden="true" size={14} className="animate-spin" />
          {busy === "fetch"
            ? "Memuat foto contoh dari library..."
            : "Mengompres gambar di perangkat..."}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <article className="app-card flex flex-col p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EAF3DC] text-[#4B6B00]">
              <Camera aria-hidden="true" size={18} strokeWidth={1.9} />
            </span>
            <div className="min-w-0">
              <h2 className="font-serif text-[21px] font-medium tracking-[-0.01em] text-[#171717]">
                Kamera langsung
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#6B6B6B]">
                Ambil foto langsung dari browser dengan kamera belakang.
              </p>
            </div>
          </div>
          <div className="mt-auto pt-4">
            <button
              type="button"
              onClick={onOpenCamera}
              disabled={disabled || cameraStarting}
              className={`app-btn-secondary h-11 w-full disabled:cursor-not-allowed disabled:opacity-40 ${focusRingClass}`}
            >
              {cameraStarting ? (
                <Loader2
                  aria-hidden="true"
                  size={14}
                  className="animate-spin"
                />
              ) : (
                <Camera aria-hidden="true" size={14} />
              )}
              {cameraStarting ? "Membuka kamera..." : "Buka kamera"}
            </button>
          </div>
        </article>

        <article
          className={`app-card flex flex-col p-5 transition-colors duration-200 sm:p-6 ${
            uploadIsTarget ? "border-[#CFE3AE] bg-[#F7FBF0]" : ""
          }`}
          onDragEnter={handleUploadDragEnter}
          onDragOver={handleUploadDragOver}
          onDragLeave={handleUploadDragLeave}
          onDrop={handleUploadDrop}
        >
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EAF3DC] text-[#4B6B00]">
              <Upload aria-hidden="true" size={18} strokeWidth={1.9} />
            </span>
            <div className="min-w-0">
              <h2 className="font-serif text-[21px] font-medium tracking-[-0.01em] text-[#171717]">
                Unggah file
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#6B6B6B]">
                Pilih atau seret foto ke kartu ini, termasuk dari Library di
                bawah. Format JPG, PNG, atau WebP; maksimal 5 MB setelah
                kompresi.
              </p>
            </div>
          </div>
          <div className="mt-auto pt-4">
            <label
              className={`app-btn-primary h-11 w-full cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#3F7D26] ${
                disabled ? "pointer-events-none opacity-40" : ""
              }`}
            >
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={onInputChange}
                disabled={disabled}
              />
              <Upload aria-hidden="true" size={14} />
              {uploadDragOver ? "Lepaskan foto di sini" : "Pilih file"}
            </label>
          </div>
        </article>
      </div>

      <section
        aria-labelledby="pindai-library-heading"
        className="app-card mt-4 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-xl">
            <h2
              id="pindai-library-heading"
              className="font-serif text-[25px] font-medium leading-tight tracking-[-0.01em] text-[#171717]"
            >
              Library (Data photo)
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6B6B6B]">
              Foto contoh siap pakai. Seret gambar ke kartu &ldquo;Unggah
              file&rdquo; di atas, atau klik gambar untuk memuatnya ke
              pratinjau.
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-[#E7E8E0] bg-[#F7F7F2] px-3 py-1 font-mono text-[10px] font-medium tracking-[0.08em] text-[#6B6B6B]">
            {PINDAI_LIBRARY_PHOTOS.length} foto
          </span>
        </div>

        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {PINDAI_LIBRARY_PHOTOS.map((photo) => (
            <li key={photo.id}>
              <button
                type="button"
                draggable={!disabled}
                disabled={disabled}
                onClick={() => onLibraryPick(photo)}
                onDragStart={(event) => {
                  event.dataTransfer.setData(
                    PINDAI_LIBRARY_DRAG_TYPE,
                    photo.src,
                  );
                  event.dataTransfer.setData("text/plain", photo.src);
                  event.dataTransfer.effectAllowed = "copy";
                  setDraggingLibraryId(photo.id);
                }}
                onDragEnd={() => {
                  setDraggingLibraryId(null);
                  setUploadDragOver(false);
                }}
                title={`Seret atau klik untuk memuat foto ${photo.label}`}
                className={`group flex w-full cursor-grab flex-col overflow-hidden rounded-2xl border border-[#E7E8E0] bg-white text-left transition duration-200 hover:-translate-y-0.5 hover:border-[#CFE3AE] hover:shadow-[0_8px_20px_rgba(20,40,25,0.06)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F7D26] active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-50 ${
                  draggingLibraryId === photo.id ? "opacity-60" : ""
                }`}
              >
                <span className="relative block aspect-[4/3] w-full overflow-hidden bg-[#EBF4D3]">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    draggable={false}
                    sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 220px"
                    className="object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                </span>
                <span className="flex items-center justify-between gap-2 px-3 py-2.5">
                  <span className="truncate text-[12px] font-semibold text-[#171717]">
                    {photo.label}
                  </span>
                  <GripVertical
                    aria-hidden="true"
                    size={14}
                    className="shrink-0 text-[#8A928B] transition group-hover:text-[#3F7D26]"
                  />
                </span>
              </button>
            </li>
          ))}
        </ul>

        <p className="mt-3 text-[11px] leading-relaxed text-[#8A928B]">
          Foto contoh diproses di perangkat sama seperti unggahan biasa sebelum
          dikirim ke model.
        </p>
      </section>

      <p className="mt-4 text-xs leading-relaxed text-[#8A928B]">
        Tips: ambil foto dari jarak dekat dengan pencahayaan cukup agar hama
        terlihat jelas dan mudah dikenali model.
      </p>
    </div>
  );
}

function PreviewPanel({
  compressed,
  previewUrl,
  busy,
  error,
  onScan,
  onReset,
}: {
  compressed: CompressedImage;
  previewUrl: string;
  busy: ScanBusy;
  error: string | null;
  onScan: () => void;
  onReset: () => void;
}) {
  const scanning = busy === "scan";
  return (
    <section className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:items-start">
      <div className="instrument-panel rounded-[26px] p-3 sm:p-4">
        <div className="flex min-h-[220px] items-center justify-center overflow-hidden rounded-[20px] border border-white/10 bg-[#0b120e] sm:min-h-[300px]">
          <img
            src={previewUrl}
            alt="Pratinjau foto yang akan dipindai"
            className="mx-auto block max-h-[60vh] w-auto max-w-full object-contain"
          />
        </div>
        <p className="mt-2.5 text-center font-mono text-[10px] text-white/55">
          {compressed.width}×{compressed.height} px ·{" "}
          {formatFileSize(compressed.size)} (asli{" "}
          {formatFileSize(compressed.originalSize)})
        </p>
      </div>

      <div className="app-card p-5 sm:p-6">
        <h2 className="font-serif text-[25px] font-medium leading-tight tracking-[-0.01em] text-[#171717]">
          Gambar siap dipindai
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#6B6B6B]">
          Ukuran dan dimensi sudah disesuaikan di perangkat Anda (maksimal 1600
          px, format JPEG). Periksa apakah hama terlihat jelas sebelum
          mengirim.
        </p>

        <dl className="mt-5 grid grid-cols-3 divide-x divide-[#E7E8E0] rounded-2xl bg-[#F7F7F2] py-3 text-center">
          <Stat
            label="Dimensi"
            value={`${compressed.width}×${compressed.height}`}
          />
          <Stat label="Ukuran" value={formatFileSize(compressed.size)} />
          <Stat label="Format" value="JPEG" />
        </dl>

        {error ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-[18px] border border-[#F0D9D2] bg-[#FDF7F5] px-4 py-3 text-xs leading-relaxed text-[#8A3B2E]"
          >
            <CircleAlert
              aria-hidden="true"
              size={16}
              className="mt-0.5 shrink-0"
            />
            <p className="flex-1">{error}</p>
          </div>
        ) : null}

        {scanning ? (
          <div
            role="status"
            className="mt-4 rounded-[18px] border border-[#DCEAC0] bg-[#F3F8E8] p-4"
          >
            <p className="flex items-center gap-2 text-xs font-semibold text-[#2B2B2B]">
              <Loader2 aria-hidden="true" size={14} className="animate-spin" />
              Memindai gambar...
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#6B6B6B]">
              Gambar diunggah ke server, model mendeteksi hama, lalu menyusun
              saran. Ini bisa memakan waktu hingga beberapa puluh detik.
            </p>
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onScan}
            disabled={scanning}
            className={primaryButtonClass}
          >
            {error ? (
              <RefreshCw aria-hidden="true" size={14} />
            ) : scanning ? (
              <Loader2
                aria-hidden="true"
                size={14}
                className="animate-spin"
              />
            ) : (
              <ScanLine aria-hidden="true" size={14} />
            )}
            {scanning
              ? "Memindai gambar..."
              : error
                ? "Coba lagi"
                : "Mulai pindai"}
          </button>
          <button
            type="button"
            onClick={onReset}
            disabled={scanning}
            className={secondaryButtonClass}
          >
            Ganti foto
          </button>
        </div>

        <p className="mt-4 text-[11px] leading-relaxed text-[#8A928B]">
          Gambar digambar ulang di perangkat, sehingga metadata EXIF seperti
          lokasi tidak ikut terkirim.
        </p>
      </div>
    </section>
  );
}

function CameraDialog({
  videoRef,
  error,
  onCapture,
  onClose,
}: {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  error: string | null;
  onCapture: () => void;
  onClose: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ambil foto dengan kamera"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-[26px] border border-[#E7E8E0] bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-[#E7E8E0] px-5 py-4">
          <h2 className="font-serif text-[21px] font-medium tracking-[-0.01em] text-[#171717]">
            Arahkan kamera ke bagian tanaman
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kamera"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5E7E1] text-[#5E5E5E] transition hover:bg-[#F4F4F2] ${focusRingClass}`}
          >
            <X aria-hidden="true" size={16} />
          </button>
        </div>
        <div className="relative bg-black">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="aspect-[4/3] w-full object-cover"
          />
        </div>
        {error ? (
          <p role="alert" className="px-5 pt-3 text-xs text-[#B3261E]">
            {error}
          </p>
        ) : null}
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <p className="text-xs leading-relaxed text-[#6B6B6B]">
            Pastikan hama terlihat jelas dan foto tidak buram.
          </p>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <button
              type="button"
              onClick={onClose}
              className="app-btn-secondary h-11 w-full sm:w-auto"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onCapture}
              className={`app-btn-primary h-11 w-full sm:w-auto ${focusRingClass}`}
            >
              <Camera aria-hidden="true" size={14} />
              Ambil foto
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 px-2">
      <dt className="text-[10px] text-[#8A928B]">{label}</dt>
      <dd className="mt-0.5 truncate text-xs font-semibold text-[#171717]">
        {value}
      </dd>
    </div>
  );
}
