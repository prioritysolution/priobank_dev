"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import type Echo from "laravel-echo";
import SupportNoticeToast from "@/src/components/support/SupportNoticeToast";
import type { RootState } from "@/src/app/redux/configureStore";
import { getTicketClient } from "./Hooks";
import {
  authSupportRealtimeApi,
  clearSupportSessionApi,
  getSupportRealtimeApi,
} from "./SupportApi";
import {
  addSupportNotice,
  clearSupportTicket,
  hydrateSupportNotices,
  markAllSupportRead,
  type SupportNotice,
} from "./SupportReducer";
import { emitSupportSignal, type SupportSignal } from "./supportSignal";

const UNREAD_KEY = "supportUnread";
const NOTICES_KEY = "supportNotices";

type RealtimeConfig = {
  broadcaster?: string;
  key?: string;
  host?: string;
  port?: number | string;
  scheme?: string;
  soundUrl?: string;
  customerChannel?: string;
  ticketChannel?: string | null;
};

type Envelope = { success?: boolean; data?: unknown };

type AuthCallback = (error: Error | null, data: { auth: string } | null) => void;

const readJson = <T,>(key: string, fallback: T): T => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "");
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

const readStoredNotices = () => {
  const unread = readJson<unknown>(UNREAD_KEY, []);
  const notices = readJson<unknown>(NOTICES_KEY, []);
  return {
    unread: Array.isArray(unread)
      ? unread.filter((item): item is string => typeof item === "string")
      : [],
    notices: Array.isArray(notices)
      ? (notices as SupportNotice[]).filter(
          (item) => item && typeof item.number === "string",
        )
      : [],
  };
};

const noticeText = (value: unknown, max: number) => {
  if (typeof value !== "string") return "";
  const text = value
    .replace(/[\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!text || /data:image|\/storage\//i.test(text)) return "";
  return text.slice(0, max);
};

const realtimeConfig = (payload: unknown): RealtimeConfig | null => {
  const envelope = payload as Envelope | undefined;
  if (!envelope?.success || !envelope.data || typeof envelope.data !== "object") {
    return null;
  }
  return envelope.data as RealtimeConfig;
};

const sameOriginIcon = () => {
  const link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
  if (!link?.href) return undefined;
  try {
    return new URL(link.href).origin === window.location.origin
      ? link.href
      : undefined;
  } catch {
    return undefined;
  }
};

const playChime = () => {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [880, 660].forEach((frequency, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + index * 0.18;
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.15, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.16);
    });
    setTimeout(() => ctx.close().catch(() => {}), 600);
  } catch {
    // Sound is best effort.
  }
};

export const clearSupportSession = async () => {
  try {
    localStorage.removeItem(UNREAD_KEY);
    localStorage.removeItem(NOTICES_KEY);
  } catch {
    // Storage can be unavailable in private mode.
  }
  await clearSupportSessionApi().catch(() => {});
};

export const useSupportRealtime = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { hydrated, unread, notices, openNumber, sessionVersion } = useSelector(
    (state: RootState) => state.supportNotify,
  );

  const echoRef = useRef<Echo<"reverb"> | null>(null);
  const [echoVersion, setEchoVersion] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUnlockedRef = useRef(false);
  const openNumberRef = useRef(openNumber);

  useEffect(() => {
    openNumberRef.current = openNumber;
  }, [openNumber]);

  // Paint badges from storage before the socket connects.
  useEffect(() => {
    dispatch(hydrateSupportNotices(readStoredNotices()));
  }, [dispatch]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(UNREAD_KEY, JSON.stringify(unread));
      localStorage.setItem(NOTICES_KEY, JSON.stringify(notices));
    } catch {
      // Storage can be unavailable in private mode.
    }
  }, [hydrated, unread, notices]);

  // Browsers allow sound and notification prompts only after a user gesture.
  useEffect(() => {
    const unlock = () => {
      audioUnlockedRef.current = true;
      const audio = audioRef.current;
      if (audio) {
        audio.muted = true;
        audio
          .play()
          .then(() => {
            audio.pause();
            audio.currentTime = 0;
          })
          .catch(() => {})
          .finally(() => {
            audio.muted = false;
          });
      }
      if (
        typeof Notification !== "undefined" &&
        Notification.permission === "default"
      ) {
        Notification.requestPermission().catch(() => {});
      }
    };
    document.addEventListener("pointerdown", unlock, { once: true });
    return () => document.removeEventListener("pointerdown", unlock);
  }, []);

  const openNotice = useCallback(
    (number: string) => {
      if (!number) return;
      dispatch(clearSupportTicket(number));
      router.push(`/support/${encodeURIComponent(number)}`);
    },
    [dispatch, router],
  );

  const markAllRead = useCallback(() => {
    dispatch(markAllSupportRead());
  }, [dispatch]);

  const playSound = useCallback(() => {
    if (!audioUnlockedRef.current) return;
    const audio = audioRef.current;
    if (!audio) {
      playChime();
      return;
    }
    audio.currentTime = 0;
    audio.play().catch(playChime);
  }, []);

  const presentNotice = useCallback(
    (event: SupportSignal) => {
      const number = event.number || "";
      const title = noticeText(event.title, 120) || "Support update";
      const body = noticeText(event.body, 240);
      const canNotify =
        document.visibilityState === "hidden" &&
        typeof Notification !== "undefined" &&
        Notification.permission === "granted";

      if (canNotify) {
        try {
          const popup = new Notification(title, {
            body: body || undefined,
            tag: number || "support",
            renotify: true,
            silent: false,
            icon: sameOriginIcon(),
          } as NotificationOptions);
          popup.onclick = () => {
            window.focus();
            popup.close();
            openNotice(number);
          };
          return;
        } catch {
          // Fall through to the in-app toast.
        }
      }

      playSound();
      toast.custom(
        (t) => (
          <SupportNoticeToast
            visible={t.visible}
            title={title}
            body={body}
            number={number}
            onOpen={() => {
              toast.dismiss(t.id);
              openNotice(number);
            }}
            onDismiss={() => toast.dismiss(t.id)}
          />
        ),
        { id: `support-${number || "update"}`, duration: 8000 },
      );
    },
    [openNotice, playSound],
  );

  const handleSignal = useCallback(
    (event: SupportSignal) => {
      if (!event || typeof event !== "object") return;
      const number = typeof event.number === "string" ? event.number : "";
      const lookingAtIt = !!number && number === openNumberRef.current;

      if (event.sound === true && number && !lookingAtIt) {
        dispatch(
          addSupportNotice({
            id: number,
            number,
            title: noticeText(event.title, 120),
            body: noticeText(event.body, 240),
            at: Date.now(),
            unread: true,
          }),
        );
        presentNotice(event);
      }
      if (lookingAtIt) dispatch(clearSupportTicket(number));

      emitSupportSignal({ ...event, number });
    },
    [dispatch, presentNotice],
  );

  const handleSignalRef = useRef(handleSignal);
  useEffect(() => {
    handleSignalRef.current = handleSignal;
  }, [handleSignal]);

  // One customer socket for the whole visit; reconnects after the first ticket is raised.
  useEffect(() => {
    const { phone } = getTicketClient();
    if (!phone) return;

    let cancelled = false;
    let echo: Echo<"reverb"> | null = null;

    (async () => {
      try {
        const res = await getSupportRealtimeApi(phone);
        const config = realtimeConfig(res?.data);
        if (cancelled || !config?.key || !config.customerChannel) return;

        const [{ default: EchoClient }, { default: Pusher }] = await Promise.all([
          import("laravel-echo"),
          import("pusher-js"),
        ]);
        if (cancelled) return;

        if (config.soundUrl) {
          const audio = new Audio(config.soundUrl);
          audio.preload = "auto";
          audioRef.current = audio;
        }

        const port = Number(config.port) || undefined;
        echo = new EchoClient({
          broadcaster: "reverb",
          key: config.key,
          wsHost: config.host,
          wsPort: port,
          wssPort: port,
          forceTLS: config.scheme === "https",
          enabledTransports: ["ws", "wss"],
          Pusher,
          authorizer: (channel: { name: string }) => ({
            authorize: (socketId: string, callback: AuthCallback) => {
              authSupportRealtimeApi(socketId, channel.name)
                .then((authRes) => {
                  const auth = (authRes?.data as { auth?: unknown })?.auth;
                  if (typeof auth === "string") callback(null, { auth });
                  else callback(new Error("Channel authorization failed."), null);
                })
                .catch((error: Error) => callback(error, null));
            },
          }),
        });

        echo
          .private(config.customerChannel)
          .listen(".signal", (event: SupportSignal) =>
            handleSignalRef.current(event),
          );
        echoRef.current = echo;
        setEchoVersion((version) => version + 1);
      } catch {
        // Live updates are optional; the screens still work without them.
      }
    })();

    return () => {
      cancelled = true;
      if (echoRef.current === echo) echoRef.current = null;
      echo?.disconnect();
    };
  }, [sessionVersion]);

  // Join the ticket channel only while that ticket is open.
  useEffect(() => {
    const echo = echoRef.current;
    const { phone } = getTicketClient();
    if (!echo || !openNumber || !phone) return;

    let cancelled = false;
    let channel = "";

    getSupportRealtimeApi(phone, openNumber)
      .then((res) => {
        const ticketChannel = realtimeConfig(res?.data)?.ticketChannel;
        if (cancelled || !ticketChannel || echoRef.current !== echo) return;
        channel = ticketChannel;
        echo
          .private(ticketChannel)
          .listen(".signal", (event: SupportSignal) =>
            handleSignalRef.current(event),
          );
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (channel && echoRef.current === echo) echo.leave(channel);
    };
  }, [openNumber, echoVersion]);

  return {
    supportUnreadCount: unread.length,
    supportNotices: notices,
    openSupportNotice: openNotice,
    markAllSupportNoticesRead: markAllRead,
  };
};
