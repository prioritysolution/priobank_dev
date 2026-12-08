"use client";

import { Fragment, useEffect, useRef } from "react";
import { AlertCircle, Loader2, MessagesSquare, RefreshCcw } from "lucide-react";
import { cn } from "@/src/lib/utils";
import type { SupportMessage } from "@/src/container/support/Hooks";
import { fmtDate } from "../SupportTicketTable";

type Props = {
  messages: SupportMessage[];
  loading: boolean;
  error: string;
  onRetry: () => void;
};

const timeOf = (value: string) =>
  String(value).trim().split(/[ T]/)[1]?.slice(0, 5) ?? "";

const dayOf = (value: string) => String(value).trim().split(/[ T]/)[0] ?? "";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";

const Bubble = ({ message }: { message: SupportMessage }) => {
  const isStaff = message.side === "staff";
  const isOriginal = message.id === "0";
  const author = isOriginal
    ? "Original request"
    : message.author || (isStaff ? "Support team" : "You");

  return (
    <div
      className={cn(
        "flex items-end gap-2",
        isStaff ? "justify-start" : "flex-row-reverse",
      )}
    >
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
          isStaff ? "bg-emerald-100 text-emerald-700" : "bg-[#00264D] text-white",
        )}
        aria-hidden
      >
        {isStaff ? initials(message.author || "Support") : "Y"}
      </div>

      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-sm sm:max-w-[75%]",
          isStaff
            ? "rounded-bl-sm border border-slate-200 bg-white"
            : "rounded-br-sm bg-[#00264D] text-white",
          isOriginal && !isStaff && "bg-[#0b3a6b]",
        )}
      >
        <div
          className={cn(
            "flex items-center gap-2 text-[11px] font-semibold",
            isStaff ? "text-slate-500" : "text-white/70",
          )}
        >
          <span className="truncate">{author}</span>
          {timeOf(message.createdAt) && (
            <span className="font-normal opacity-80">
              {timeOf(message.createdAt)}
            </span>
          )}
        </div>

        {message.text && (
          <p
            className={cn(
              "mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed",
              isStaff ? "text-slate-700" : "text-white",
            )}
          >
            {message.text}
          </p>
        )}

        {message.screenshots.length > 0 && (
          <div className="mt-2 grid grid-cols-2 gap-2">
            {message.screenshots.map((shot, index) => (
              <a
                key={`${shot.url}-${index}`}
                href={shot.url}
                target="_blank"
                rel="noopener noreferrer"
                title={shot.name}
                className="block overflow-hidden rounded-lg border border-black/10 bg-white"
              >
                <img
                  src={shot.url}
                  alt={shot.name || `Image ${index + 1}`}
                  loading="lazy"
                  className="aspect-video w-full object-cover transition-transform hover:scale-105"
                />
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const TicketThread = ({ messages, loading, error, onRetry }: Props) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, loading]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center gap-2 py-16 text-sm text-slate-400">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading conversation...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 py-16 text-center text-slate-500">
        <AlertCircle className="h-8 w-8 text-red-300" />
        <p className="text-sm">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <RefreshCcw className="h-3.5 w-3.5" />
          Retry
        </button>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 py-16 text-center text-slate-400">
        <MessagesSquare className="h-9 w-9 opacity-40" />
        <p className="text-sm">No replies yet.</p>
        <p className="text-xs">The support team&apos;s replies will appear here.</p>
      </div>
    );
  }

  return (
    <div
      ref={scrollRef}
      className="min-h-[280px] flex-1 space-y-4 overflow-y-auto overscroll-contain bg-slate-50/70 px-3 py-4 sm:px-5"
    >
      {messages.map((message, index) => {
        const day = dayOf(message.createdAt);
        const showDay = !!day && day !== dayOf(messages[index - 1]?.createdAt ?? "");
        return (
          <Fragment key={message.id}>
            {showDay && (
              <div className="flex items-center gap-3 py-1">
                <span className="h-px flex-1 bg-slate-200" />
                <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[10px] font-semibold text-slate-500">
                  {fmtDate(day)}
                </span>
                <span className="h-px flex-1 bg-slate-200" />
              </div>
            )}
            <Bubble message={message} />
          </Fragment>
        );
      })}
    </div>
  );
};

export default TicketThread;
