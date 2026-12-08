"use client";

import { AlertCircle, Eye, LifeBuoy, Paperclip, RefreshCcw } from "lucide-react";
import { cn } from "@/src/lib/utils";
import type { SupportTicket } from "@/src/container/support/Hooks";

type Props = {
  rows?: SupportTicket[];
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  onView?: (ticketNo: string) => void;
  isFiltered?: boolean;
  startIndex?: number;
  unreadTickets?: string[];
};

const NewReplyLabel = () => (
  <span className="ml-2 inline-flex items-center rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-semibold text-white">
    New reply
  </span>
);

export const fmtDate = (value?: string | null) => {
  if (!value) return "—";
  const datePart = String(value).trim().split(/[ T]/)[0];
  const [y, m, d] = datePart.split("-");
  if (y?.length === 4 && m && d) return `${d.padStart(2, "0")}-${m.padStart(2, "0")}-${y}`;
  return String(value);
};

const priorityStyles: Record<string, string> = {
  low: "border-slate-200 bg-slate-50 text-slate-600",
  medium: "border-blue-200 bg-blue-50 text-blue-700",
  high: "border-amber-200 bg-amber-50 text-amber-700",
  urgent: "border-red-200 bg-red-50 text-red-700",
};

const statusStyles = (status: string) => {
  const s = status.toLowerCase();
  if (s.includes("resolv") || s.includes("clos")) {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  if (s.includes("progress") || s.includes("pending")) {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }
  return "border-blue-200 bg-blue-50 text-blue-700";
};

const Badge = ({ text, className }: { text: string; className: string }) => (
  <span
    className={cn(
      "inline-flex whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
      className,
    )}
  >
    {text}
  </span>
);

export const PriorityBadge = ({ value }: { value: string }) => (
  <Badge
    text={value}
    className={
      priorityStyles[value.toLowerCase()] ||
      "border-slate-200 bg-slate-50 text-slate-600"
    }
  />
);

export const StatusBadge = ({ value }: { value: string }) => (
  <Badge text={value} className={statusStyles(value)} />
);

const ViewButton = ({ onClick }: { onClick: () => void }) => (
  <button
    type="button"
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-[#00264D] transition-colors hover:border-[#00264D]/30 hover:bg-[#f3f8fd]"
  >
    <Eye className="h-3.5 w-3.5" />
    View
  </button>
);

const EmptyState = ({ isFiltered = false }: { isFiltered?: boolean }) => (
  <div className="flex flex-col items-center justify-center gap-2 py-16 text-center text-slate-400">
    <LifeBuoy className="h-10 w-10 opacity-40" />
    {isFiltered ? (
      <>
        <p className="text-sm">No tickets match the selected filters.</p>
        <p className="text-xs">Change the filters or click Reset.</p>
      </>
    ) : (
      <>
        <p className="text-sm">No support tickets yet.</p>
        <p className="text-xs">Click Add Support to raise a new ticket.</p>
      </>
    )}
  </div>
);

const ErrorState = ({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) => (
  <div className="flex flex-col items-center justify-center gap-2 py-16 text-center text-slate-500">
    <AlertCircle className="h-9 w-9 text-red-300" />
    <p className="text-sm">{message}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
      >
        <RefreshCcw className="h-3.5 w-3.5" />
        Retry
      </button>
    )}
  </div>
);

const SupportTicketTable = ({
  rows = [],
  loading = false,
  error = "",
  onRetry,
  onView,
  isFiltered = false,
  startIndex = 0,
  unreadTickets = [],
}: Props) => {
  const isUpdated = (ticketNo: string) => unreadTickets.includes(ticketNo);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-slate-400">
        Loading tickets...
      </div>
    );
  }

  if (error) return <ErrorState message={error} onRetry={onRetry} />;

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[840px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              <th className="w-12 px-3 py-2.5 pl-5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Sl
              </th>
              <th className="px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Ticket No
              </th>
              <th className="px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Subject
              </th>
              <th className="px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Priority
              </th>
              <th className="px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Status
              </th>
              <th className="px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Raised On
              </th>
              <th className="px-3 py-2.5 text-center text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Files
              </th>
              <th className="px-3 py-2.5 pr-5 text-center text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8}>
                  <EmptyState isFiltered={isFiltered} />
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr
                  key={row.id}
                  onClick={onView ? () => onView(row.ticketNo) : undefined}
                  className={cn(
                    "transition-colors hover:bg-amber-50/50",
                    onView && "cursor-pointer",
                    isUpdated(row.ticketNo) &&
                      "support-row-updated bg-amber-50/80 shadow-[inset_3px_0_0_#ef4444]",
                  )}
                >
                  <td className="px-3 py-3.5 pl-5 font-mono text-xs text-slate-400">
                    {startIndex + index + 1}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 font-medium text-slate-800">
                    {row.ticketNo}
                    {isUpdated(row.ticketNo) && <NewReplyLabel />}
                  </td>
                  <td className="max-w-[320px] px-3 py-3.5">
                    <p className="truncate font-medium text-slate-700">
                      {row.subject}
                    </p>
                    {row.issue && (
                      <p
                        className="truncate text-xs text-slate-400"
                        title={row.issue}
                      >
                        {row.issue}
                      </p>
                    )}
                  </td>
                  <td className="px-3 py-3.5">
                    <PriorityBadge value={row.priority} />
                  </td>
                  <td className="px-3 py-3.5">
                    <StatusBadge value={row.status} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">
                    {fmtDate(row.createdOn)}
                  </td>
                  <td className="px-3 py-3.5 text-center text-slate-600">
                    {row.attachmentCount > 0 ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold">
                        <Paperclip className="h-3.5 w-3.5" />
                        {row.attachmentCount}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-3 py-3.5 pr-5 text-center">
                    {onView && <ViewButton onClick={() => onView(row.ticketNo)} />}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 md:hidden">
        {rows.length === 0 ? (
          <div className="col-span-full">
            <EmptyState isFiltered={isFiltered} />
          </div>
        ) : (
          rows.map((row) => (
            <div
              key={row.id}
              className={cn(
                "rounded-2xl border border-slate-100 bg-white p-4 shadow-sm",
                isUpdated(row.ticketNo) &&
                  "support-row-updated border-red-200 bg-amber-50/80",
              )}
            >
              <div className="mb-2 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-800">
                    {row.subject}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    #{row.ticketNo} · {fmtDate(row.createdOn)}
                    {isUpdated(row.ticketNo) && <NewReplyLabel />}
                  </p>
                </div>
                <StatusBadge value={row.status} />
              </div>
              {row.issue && (
                <p className="line-clamp-2 text-xs text-slate-500">
                  {row.issue}
                </p>
              )}
              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <PriorityBadge value={row.priority} />
                  {row.attachmentCount > 0 && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                      <Paperclip className="h-3.5 w-3.5" />
                      {row.attachmentCount}
                    </span>
                  )}
                </div>
                {onView && <ViewButton onClick={() => onView(row.ticketNo)} />}
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
};

export default SupportTicketTable;
