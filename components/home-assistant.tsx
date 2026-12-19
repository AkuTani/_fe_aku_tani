"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AlertCircle, Bot, Send } from "lucide-react";
import {
  ApiError,
  getErrorMessage,
  isRateLimitError,
  retryAfterSeconds,
  sendChat,
  type ChatTurn,
} from "@/lib/api";

type Message = {
  role: "user" | "assistant";
  text: string;
};

type HomeAssistantProps = {
  regionLabel: string;
  weather: { temp: number; humidity: number } | null;
};

const DEFAULT_SUGGESTIONS = ["Fitur utama", "Sumber BMKG", "Ubah lokasi"];

export function HomeAssistant({ regionLabel, weather }: HomeAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>(DEFAULT_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryAfter, setRetryAfter] = useState(0);
  const [needsLogin, setNeedsLogin] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const isRateLimited = retryAfter > 0;

  const welcome = weather
    ? `Halo! Saya Asisten AkuTani. Cuaca di ${regionLabel} saat ini ${Math.round(
        weather.temp,
      )}°C dengan kelembapan ${Math.round(
        weather.humidity,
      )}%. Tanya apa saja soal tanaman atau cara pakai AkuTani.`
    : `Halo! Saya Asisten AkuTani. Tanya apa saja soal tanaman, cuaca, atau cara pakai AkuTani di ${regionLabel}.`;

  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [messages, pending, error, needsLogin, welcome]);

  useEffect(() => {
    if (!isRateLimited) {
      return;
    }

    const timer = setInterval(() => {
      setRetryAfter((value) => (value > 1 ? value - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [isRateLimited]);

  const showError =
    Boolean(error) &&
    !(error === "Kamu mengirim pesan terlalu cepat." && retryAfter === 0);

  async function send(value: string) {
    const text = value.trim();
    if (!text || pending || isRateLimited) return;

    const history: ChatTurn[] = messages.slice(-10).map((message) => ({
      role: message.role,
      content: message.text,
    }));

    setMessages((current) => [...current, { role: "user", text }]);
    setInput("");
    setPending(true);
    setError(null);
    setNeedsLogin(false);

    try {
      const reply = await sendChat(text, history);
      setMessages((current) => [
        ...current,
        { role: "assistant", text: reply.answer },
      ]);
      if (reply.suggestions?.length) {
        setSuggestions(reply.suggestions.slice(0, 3));
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setNeedsLogin(true);
      } else if (isRateLimitError(err)) {
        setRetryAfter(retryAfterSeconds(err));
        setError("Kamu mengirim pesan terlalu cepat.");
      } else {
        setError(getErrorMessage(err));
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <aside
      aria-label="Asisten AkuTani"
      data-app-reveal="section"
      className="app-card flex h-[min(620px,calc(100vh-6rem))] min-h-[420px] flex-col overflow-hidden md:sticky md:top-24 md:self-start lg:top-6"
    >
      <div className="flex items-start justify-between gap-3 p-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#0E1511] text-[#8BD267]">
            <Bot aria-hidden="true" size={19} strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <h2 className="truncate font-serif text-[18px] font-medium tracking-[-0.01em] text-[#171717]">
              Asisten AkuTani
            </h2>
            <p className="mt-0.5 truncate text-[11px] text-[#6B746D]">
              Tanya fitur &amp; alur sistem
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#DCEAC0] bg-[#F3F8E8] px-2.5 py-1 text-[10px] font-semibold text-[#4B6B00]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#6FA43A]" />
          Aktif
        </span>
      </div>

      <div
        ref={scrollRef}
        className="min-h-0 flex-1 space-y-5 overflow-y-auto border-y border-[#E7E8E0] bg-[#FAFAF8] px-4 py-5 sm:px-5"
      >
        <div className="flex flex-col items-start">
          <span className="mb-1.5 pl-1 font-mono text-[9px] uppercase tracking-[0.12em] text-[#4B6B00]">
            AkuTani Bot
          </span>
          <p className="max-w-[92%] rounded-2xl border border-[#E7E8E0] bg-white px-3.5 py-3 text-[12px] leading-relaxed text-[#2B2B2B]">
            {welcome}
          </p>
        </div>

        {messages.map((message, index) => (
          <div
            key={`${message.role}-${index}`}
            className={
              message.role === "user"
                ? "flex flex-col items-end"
                : "flex flex-col items-start"
            }
          >
            <span
              className={`mb-1.5 text-[10px] ${
                message.role === "user"
                  ? "pr-1 text-[#8A928B]"
                  : "pl-1 font-mono uppercase tracking-[0.1em] text-[#4B6B00]"
              }`}
            >
              {message.role === "user" ? "Anda" : "AkuTani Bot"}
            </span>
            <p
              className={`max-w-[92%] rounded-2xl px-3.5 py-3 text-[12px] leading-relaxed ${
                message.role === "user"
                  ? "bg-[#0A0A0A] text-white"
                  : "border border-[#E7E8E0] bg-white text-[#2B2B2B]"
              }`}
            >
              {message.text}
            </p>
          </div>
        ))}

        {pending ? (
          <div className="flex flex-col items-start">
            <span className="mb-1.5 pl-1 font-mono text-[9px] uppercase tracking-[0.1em] text-[#4B6B00]">
              AkuTani Bot
            </span>
            <span className="inline-flex items-center gap-1 rounded-2xl border border-[#E7E8E0] bg-white px-3.5 py-3">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8A928B] [animation-delay:-0.2s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8A928B] [animation-delay:-0.1s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8A928B]" />
            </span>
          </div>
        ) : null}

        {showError || isRateLimited ? (
          <p className="flex items-start gap-2 rounded-2xl border border-[#F0E4C8] bg-[#FDF8EC] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#8A5B00]">
            <AlertCircle
              aria-hidden="true"
              size={13}
              className="mt-0.5 shrink-0"
            />
            {isRateLimited
              ? `${error} Coba lagi dalam ${retryAfter} detik.`
              : error}
          </p>
        ) : null}

        {needsLogin ? (
          <p className="rounded-2xl border border-[#F0D9D2] bg-[#FDF7F5] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#8A3B2E]">
            Sesi kamu sudah berakhir.{" "}
            <Link href="/login" className="font-semibold underline">
              Masuk ulang
            </Link>{" "}
            untuk memakai asisten.
          </p>
        ) : null}
      </div>

      <div className="px-4 pt-3 sm:px-5">
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => {
                setInput(suggestion);
                inputRef.current?.focus();
              }}
              className="rounded-full border border-[#E7E8E0] bg-white px-2.5 py-1 text-[10px] font-medium text-[#5B665F] transition hover:border-[#CFE3AE] hover:bg-[#F3F8E8] hover:text-[#2E4A32]"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          send(input);
        }}
        className="flex items-center gap-2 p-4 sm:p-5"
      >
        <input
          ref={inputRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          disabled={isRateLimited}
          placeholder={
            isRateLimited
              ? `Tunggu ${retryAfter} detik...`
              : "Tanya asisten AkuTani..."
          }
          aria-label="Tanya asisten AkuTani"
          className="h-10 min-w-0 flex-1 rounded-full border border-[#E7E8E0] bg-[#FAFAF8] px-4 text-[12px] text-[#1B1B1B] outline-none transition placeholder:text-[#9A9A9A] focus:border-[#3F7D26] focus:bg-white focus:ring-2 focus:ring-[#3F7D26]/10 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <button
          type="submit"
          aria-label="Kirim pertanyaan"
          disabled={!input.trim() || pending || isRateLimited}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0A0A0A] text-white transition hover:bg-[#1B2A10] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send aria-hidden="true" size={15} />
        </button>
      </form>
    </aside>
  );
}
