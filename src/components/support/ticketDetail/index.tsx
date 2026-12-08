"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import type { UseFormReturn } from "react-hook-form";
import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Clock3,
  ExternalLink,
  FileText,
  ImageOff,
  Loader2,
  Mail,
  MessageSquareText,
  Phone,
  RefreshCcw,
  UserRound,
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import type {
  SupportMessage,
  SupportReplyValues,
  SupportTicketDetail,
} from "@/src/container/support/Hooks";
import { PriorityBadge, StatusBadge, fmtDate } from "../SupportTicketTable";
import TicketThread from "./TicketThread";
import ReplyComposer from "./ReplyComposer";

type Props = {
  ticketNo: string;
  ticket: SupportTicketDetail | null;
  ticketLoading: boolean;
  ticketError: string;
  onRetryTicket: () => void;
  messages: SupportMessage[];
  messagesLoading: boolean;
  messagesError: string;
  onRetryMessages: () => void;
  onRefresh: () => void;
  refreshing: boolean;
  replyForm: UseFormReturn<SupportReplyValues>;
  replySending: boolean;
  onReplySubmit: (data: SupportReplyValues) => Promise<void>;
};

const fmtDateTime = (value?: string | null) => {
  if (!value) return "—";
  const time = String(value).trim().split(/[ T]/)[1]?.slice(0, 5);
  return time ? `${fmtDate(value)} ${time}` : fmtDate(value);
};

const STEPS = ["Open", "In Progress", "Closed"];

const stepIndex = (status: string) => {
  const s = status.toLowerCase();
  if (s.includes("clos")) return 2;
  if (s.includes("progress")) return 1;
  return 0;
};

const Card = ({
  title,
  icon,
  children,
  className,
}: {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) => (
  <section
    className={cn("rounded-2xl border border-slate-100 bg-white", className)}
    style={{ boxShadow: "0 2px 16px #0000000d" }}
  >
    <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-2.5">
      {icon}
      <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
        {title}
      </h2>
    </div>
    <div className="p-4">{children}</div>
  </section>
);

const DetailRow = ({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
}) => (
  <div className="flex items-start gap-2.5">
    <span className="mt-0.5 text-slate-400">{icon}</span>
    <div className="min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
        {label}
      </p>
      <div className="break-words text-sm font-medium text-slate-700">
        {value || "—"}
      </div>
    </div>
  </div>
);

const StatusTracker = ({ status }: { status: string }) => {
  const current = stepIndex(status);
  return (
    <ol className="flex items-center">
      {STEPS.map((step, index) => {
        const done = index <= current;
        return (
          <li
            key={step}
            className={cn(
              "flex items-center",
              index < STEPS.length - 1 && "flex-1",
            )}
          >
            <div className="flex flex-col items-center gap-1">
              <span
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-full border-2 text-[10px] font-bold",
                  done
                    ? "border-[#00264D] bg-[#00264D] text-white"
                    : "border-slate-200 bg-white text-slate-400",
                )}
              >
                {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <span
                className={cn(
                  "whitespace-nowrap text-[10px] font-semibold",
                  done ? "text-[#00264D]" : "text-slate-400",
                )}
              >
                {step}
              </span>
            </div>
            {index < STEPS.length - 1 && (
              <span
                className={cn(
                  "mx-1 mb-4 h-0.5 flex-1 rounded",
                  index < current ? "bg-[#00264D]" : "bg-slate-200",
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
};

const Sidebar = ({ ticket }: { ticket: SupportTicketDetail }) => (
  <div className="space-y-3">
    <Card
      title="Status"
      icon={<Clock3 className="h-3.5 w-3.5 text-slate-400" />}
    >
      <StatusTracker status={ticket.status || "Open"} />
    </Card>

    <Card
      title="Ticket Details"
      icon={<UserRound className="h-3.5 w-3.5 text-slate-400" />}
    >
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
        <DetailRow
          icon={<UserRound className="h-4 w-4" />}
          label="Raised By"
          value={ticket.customerName}
        />
        <DetailRow
          icon={<Phone className="h-4 w-4" />}
          label="Phone"
          value={ticket.customerPhone}
        />
        {ticket.customerEmail && (
          <DetailRow
            icon={<Mail className="h-4 w-4" />}
            label="Email"
            value={ticket.customerEmail}
          />
        )}
        <DetailRow
          icon={<CalendarClock className="h-4 w-4" />}
          label="Raised On"
          value={fmtDateTime(ticket.createdAt)}
        />
        <DetailRow
          icon={<RefreshCcw className="h-4 w-4" />}
          label="Last Updated"
          value={fmtDateTime(ticket.updatedAt)}
        />
      </div>
    </Card>

    <Card
      title="Support Remark"
      icon={<MessageSquareText className="h-3.5 w-3.5 text-slate-400" />}
    >
      {ticket.remark ? (
        <p className="whitespace-pre-wrap break-words rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          {ticket.remark}
        </p>
      ) : (
        <p className="text-sm text-slate-400">
          No remark from the support team yet.
        </p>
      )}
    </Card>

    <Card title={`Attachments (${ticket.screenshots.length})`}>
      {ticket.screenshots.length > 0 ? (
        <div className="grid grid-cols-2 gap-2.5">
          {ticket.screenshots.map((shot, index) => (
            <a
              key={`${shot.url}-${index}`}
              href={shot.url}
              target="_blank"
              rel="noopener noreferrer"
              title={shot.name}
              className="group block overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
            >
              <img
                src={shot.url}
                alt={shot.name || `Screenshot ${index + 1}`}
                loading="lazy"
                className="aspect-video w-full object-cover transition-transform group-hover:scale-105"
              />
              <span className="flex items-center gap-1 border-t border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600">
                <ExternalLink className="h-3 w-3 shrink-0" />
                <span className="truncate">
                  {shot.name || `Screenshot ${index + 1}`}
                </span>
              </span>
            </a>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <ImageOff className="h-4 w-4" />
          No attachments.
        </div>
      )}
    </Card>
  </div>
);

const LONG_DESCRIPTION = 320;

const IssueDescription = ({ ticket }: { ticket: SupportTicketDetail }) => {
  const [expanded, setExpanded] = useState(false);
  const description = ticket.description.trim();
  const isLong =
    description.length > LONG_DESCRIPTION || description.split("\n").length > 4;

  return (
    <section
      className="shrink-0 overflow-hidden rounded-2xl border border-slate-100 bg-white"
      style={{ boxShadow: "0 2px 16px #0000000d" }}
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <FileText className="h-3.5 w-3.5 text-slate-400" />
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
            Issue Description
          </h2>
        </div>
        <span className="text-[11px] font-medium text-slate-400">
          Raised on {fmtDateTime(ticket.createdAt)}
        </span>
      </div>

      <div className="space-y-2 px-4 py-3">
        <p className="text-sm font-semibold text-slate-800 sm:text-base">
          {ticket.subject || "—"}
        </p>
        <div className="rounded-xl border-l-4 border-[#00264D] bg-slate-50 px-3.5 py-2.5">
          <p
            className={cn(
              "whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700",
              isLong && !expanded && "line-clamp-4",
            )}
          >
            {description || "No description provided."}
          </p>
          {isLong && (
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#1560bd] hover:underline"
            >
              {expanded ? "Show less" : "Show more"}
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform",
                  expanded && "rotate-180",
                )}
              />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

const BackLink = () => (
  <Link
    href="/support"
    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-[#00264D]/30 hover:bg-[#f3f8fd] hover:text-[#00264D]"
  >
    <ArrowLeft className="h-4 w-4" />
    <span className="hidden sm:inline">All tickets</span>
  </Link>
);

const SupportTicketDetailComponent = ({
  ticketNo,
  ticket,
  ticketLoading,
  ticketError,
  onRetryTicket,
  messages,
  messagesLoading,
  messagesError,
  onRetryMessages,
  onRefresh,
  refreshing,
  replyForm,
  replySending,
  onReplySubmit,
}: Props) => {
  if (ticketLoading && !ticket) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-lg border-2 bg-[#fefefe] text-sm text-slate-400">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading ticket {ticketNo}...
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-lg border-2 bg-[#fefefe] p-6 text-center text-slate-500">
        <AlertCircle className="h-10 w-10 text-red-300" />
        <p className="text-sm">{ticketError || "Ticket not found."}</p>
        <div className="flex items-center gap-2">
          <BackLink />
          <button
            type="button"
            onClick={onRetryTicket}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00264D] px-3 py-1.5 text-xs font-semibold text-white hover:brightness-110"
          >
            <RefreshCcw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  // The original request (id "0") is shown in the description card, not repeated in the thread.
  const thread = messages.filter((message) => message.id !== "0");
  const closed = ticket.status.toLowerCase() === "closed";

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto rounded-lg border-2 bg-[#fefefe] lg:overflow-hidden">
      <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-slate-200 bg-white px-3 py-2.5 sm:px-4">
        <BackLink />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-bold leading-none text-slate-800 sm:text-xl">
              {ticket.ticketNo || ticketNo}
            </h1>
            <StatusBadge value={ticket.status || "Open"} />
            <PriorityBadge value={ticket.priority || "—"} />
          </div>
          <p
            className="mt-1 truncate text-xs text-slate-500 sm:text-sm"
            title={ticket.subject}
          >
            {ticket.subject || "—"}
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCcw
            className={cn("h-3.5 w-3.5", refreshing && "animate-spin")}
          />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 p-2 sm:p-3 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-h-0 flex-col gap-3">
          <IssueDescription ticket={ticket} />

          <section
            className="flex min-h-[420px] flex-1 flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white lg:min-h-0"
            style={{ boxShadow: "0 2px 16px #0000000d" }}
          >
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-100 px-4 py-2.5">
              <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
                Conversation
              </h2>
              <span className="text-[11px] font-medium text-slate-400">
                {thread.length} {thread.length === 1 ? "reply" : "replies"}
              </span>
            </div>

            <TicketThread
              messages={thread}
              loading={messagesLoading && messages.length === 0}
              error={messagesError}
              onRetry={onRetryMessages}
            />

            <ReplyComposer
              form={replyForm}
              sending={replySending}
              closed={closed}
              onSubmit={onReplySubmit}
            />
          </section>
        </div>

        <aside className="min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:pr-0.5">
          <Sidebar ticket={ticket} />
        </aside>
      </div>
    </div>
  );
};

export default SupportTicketDetailComponent;
