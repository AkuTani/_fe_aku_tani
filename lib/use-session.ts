"use client";

import { useSyncExternalStore } from "react";
import { ApiError, getProfile, UNAUTHORIZED_EVENT, type User } from "@/lib/api";

const CHECK_INTERVAL_MS = 1000;
const CHANNEL_NAME = "akutani-auth";
const LOGOUT_MESSAGE = "logout";

export type SessionStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated"
  | "error";

type SessionState = {
  user: User | null;
  loading: boolean;
  status: SessionStatus;
};

const INITIAL_STATE: SessionState = {
  user: null,
  loading: true,
  status: "loading",
};

let state = INITIAL_STATE;
const listeners = new Set<() => void>();

let running = false;
let pollId: ReturnType<typeof setInterval> | null = null;
let profileRequest: Promise<void> | null = null;
let lastProfileAttempt = 0;
let checking = false;
let channel: BroadcastChannel | null = null;
let lastInteractionCheck = 0;

const PROFILE_RETRY_MS = 5000;
const INTERACTION_THROTTLE_MS = 500;

function emit() {
  for (const listener of listeners) listener();
}

function setState(next: SessionState) {
  if (
    next.user === state.user &&
    next.loading === state.loading &&
    next.status === state.status
  ) {
    return;
  }
  state = next;
  emit();
}

function clearSession() {
  setState({ user: null, loading: false, status: "unauthenticated" });
}

function authChannel(): BroadcastChannel | null {
  if (
    typeof window === "undefined" ||
    typeof BroadcastChannel === "undefined"
  ) {
    return null;
  }
  channel ??= new BroadcastChannel(CHANNEL_NAME);
  return channel;
}

function loadProfile(): Promise<void> {
  if (profileRequest) return profileRequest;

  lastProfileAttempt = Date.now();

  profileRequest = (async () => {
    try {
      const user = await getProfile();
      setState({ user, loading: false, status: "authenticated" });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        clearSession();
      } else if (state.user) {
        // Profil lama tetap dipakai: gangguan jaringan bukan berarti logout.
        setState({
          user: state.user,
          loading: false,
          status: "authenticated",
        });
      } else {
        setState({ user: null, loading: false, status: "error" });
      }
    } finally {
      profileRequest = null;
    }
  })();

  return profileRequest;
}

async function checkCookie() {
  if (checking) return;
  checking = true;

  try {
    const response = await fetch("/api/auth/session", {
      cache: "no-store",
      credentials: "same-origin",
    });
    if (response.status === 401) {
      clearSession();
    } else if (
      response.ok &&
      state.user === null &&
      Date.now() - lastProfileAttempt > PROFILE_RETRY_MS
    ) {
      void loadProfile();
    }
  } catch {
  } finally {
    checking = false;
  }
}

function handleUnauthorized() {
  clearSession();
}

function handleFocus() {
  void checkCookie();
}

function handlePageShow() {
  void checkCookie();
}

function handleVisibilityChange() {
  if (document.visibilityState === "visible") void checkCookie();
}

function handleInteraction() {
  const now = Date.now();
  if (now - lastInteractionCheck < INTERACTION_THROTTLE_MS) return;
  lastInteractionCheck = now;
  void checkCookie();
}

function handleChannelMessage(event: MessageEvent) {
  if (event.data === LOGOUT_MESSAGE) clearSession();
}

function start() {
  if (running || typeof window === "undefined") return;
  running = true;

  void loadProfile();
  pollId = setInterval(() => void checkCookie(), CHECK_INTERVAL_MS);
  window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  window.addEventListener("focus", handleFocus);
  window.addEventListener("pageshow", handlePageShow);
  window.addEventListener("pointerdown", handleInteraction, { passive: true });
  window.addEventListener("keydown", handleInteraction, { passive: true });
  document.addEventListener("visibilitychange", handleVisibilityChange);
  authChannel()?.addEventListener("message", handleChannelMessage);
}

function stop() {
  running = false;

  if (pollId) clearInterval(pollId);
  pollId = null;

  window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  window.removeEventListener("focus", handleFocus);
  window.removeEventListener("pageshow", handlePageShow);
  window.removeEventListener("pointerdown", handleInteraction);
  window.removeEventListener("keydown", handleInteraction);
  document.removeEventListener("visibilitychange", handleVisibilityChange);
  channel?.removeEventListener("message", handleChannelMessage);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  start();

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) stop();
  };
}

const getSnapshot = () => state;
const getServerSnapshot = () => INITIAL_STATE;

async function refreshProfile(): Promise<User | null> {
  lastProfileAttempt = Date.now();

  try {
    const user = await getProfile();
    setState({ user, loading: false, status: "authenticated" });
    return user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      clearSession();
    }

    return null;
  }
}

export function useSession(): SessionState & {
  refresh: () => Promise<User | null>;
} {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return { ...snapshot, refresh: refreshProfile };
}

export async function logoutSession() {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch {}

  clearSession();
  authChannel()?.postMessage(LOGOUT_MESSAGE);
}
