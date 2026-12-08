"use client";

import { useState } from "react";
import { format } from "date-fns";
import { MdNotifications } from "react-icons/md";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/src/components/ui/tooltip";
import { cn } from "@/src/lib/utils";
import type { SupportNotice } from "@/src/container/support/SupportReducer";

export const CountBadge = ({ count }: { count: number }) =>
  count > 0 ? (
    <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full border border-[#00264D] bg-red-500 px-1 text-[9px] font-bold leading-none text-white">
      {count > 9 ? "9+" : count}
    </span>
  ) : null;

type Props = {
  count: number;
  notices: SupportNotice[];
  notification?: string;
  onOpenNotice: (number: string) => void;
  onMarkAllRead: () => void;
};

const SupportBell = ({
  count,
  notices,
  notification,
  onOpenNotice,
  onMarkAllRead,
}: Props) => {
  const [open, setOpen] = useState(false);

  const trigger = (
    <PopoverTrigger asChild>
      <button
        type="button"
        data-support-bell
        data-count={count}
        className={cn(
          "relative rounded-lg p-2 text-white/75 transition-colors hover:bg-white/10 hover:text-white",
          count > 0 && "has-news",
        )}
        aria-label={count > 0 ? `Notifications, ${count} new` : "Notifications"}
      >
        <MdNotifications className="text-xl" />
        {count > 0 ? (
          <CountBadge count={count} />
        ) : (
          !!notification && (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full border border-[#00264D] bg-red-400" />
          )
        )}
      </button>
    </PopoverTrigger>
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {notification ? (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>{trigger}</TooltipTrigger>
            <TooltipContent
              side="bottom"
              className="w-55 p-2 text-sm font-medium sm:w-75"
              sideOffset={5}
            >
              {notification}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ) : (
        trigger
      )}

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-80 max-w-[calc(100vw-24px)] gap-0 p-0"
      >
        <div className="flex items-center justify-between border-b px-3 py-2.5">
          <p className="text-sm font-semibold text-slate-800">Notifications</p>
          <button
            type="button"
            onClick={onMarkAllRead}
            disabled={count === 0}
            className="text-xs font-semibold text-[#1560bd] hover:underline disabled:cursor-not-allowed disabled:text-slate-300 disabled:no-underline"
          >
            Mark all read
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto overscroll-contain">
          {notification && (
            <div className="border-b bg-amber-50/60 px-3 py-2 text-xs text-amber-800">
              {notification}
            </div>
          )}
          {notices.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-slate-400">
              No notifications yet.
            </p>
          ) : (
            notices.map((notice) => (
              <button
                key={notice.id}
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenNotice(notice.number);
                }}
                className="flex w-full items-start gap-2.5 border-b px-3 py-2.5 text-left last:border-b-0 hover:bg-slate-50"
              >
                <span
                  className={cn(
                    "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                    notice.unread ? "bg-red-500" : "bg-transparent",
                  )}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-800">
                    {notice.title || "Support update"}
                  </span>
                  <span className="block text-[11px] font-medium text-slate-400">
                    {notice.number}
                  </span>
                  {notice.body && (
                    <span className="mt-0.5 line-clamp-2 block text-xs text-slate-600">
                      {notice.body}
                    </span>
                  )}
                  <span className="mt-0.5 block text-[10px] text-slate-400">
                    {format(new Date(notice.at), "dd-MM-yyyy HH:mm")}
                  </span>
                </span>
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default SupportBell;
