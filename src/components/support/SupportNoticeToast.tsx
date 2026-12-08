"use client";

import { MdSupportAgent } from "react-icons/md";
import { X } from "lucide-react";
import { cn } from "@/src/lib/utils";

type Props = {
  visible: boolean;
  title: string;
  body: string;
  number: string;
  onOpen: () => void;
  onDismiss: () => void;
};

const SupportNoticeToast = ({
  visible,
  title,
  body,
  number,
  onOpen,
  onDismiss,
}: Props) => (
  <div
    role="status"
    className={cn(
      "pointer-events-auto flex w-80 max-w-[calc(100vw-24px)] gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-lg transition-all",
      visible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
    )}
  >
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#00264D] text-white">
      <MdSupportAgent className="text-lg" />
    </div>
    <div className="min-w-0 flex-1">
      <p className="truncate text-sm font-semibold text-slate-800">{title}</p>
      {number && (
        <p className="text-[11px] font-medium text-slate-400">{number}</p>
      )}
      {body && (
        <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{body}</p>
      )}
      {number && (
        <button
          type="button"
          onClick={onOpen}
          className="mt-2 rounded-md bg-[#00264D] px-2.5 py-1 text-xs font-semibold text-white hover:brightness-110"
        >
          Open ticket
        </button>
      )}
    </div>
    <button
      type="button"
      onClick={onDismiss}
      aria-label="Dismiss"
      className="h-6 w-6 shrink-0 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
    >
      <X className="h-4 w-4" />
    </button>
  </div>
);

export default SupportNoticeToast;
