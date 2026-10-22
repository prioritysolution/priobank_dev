"use client";

import type { ReactNode } from "react";
import {
  AlertCircle,
  ExternalLink,
  ImageOff,
  Loader2,
  MessageSquareText,
  RefreshCcw,
} from "lucide-react";
import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import type { SupportTicketDetail } from "@/src/container/support/Hooks";
import { PriorityBadge, StatusBadge, fmtDate } from "./SupportTicketTable";

type Props = {
  open: boolean;
  ticketNo: string;
  ticket: SupportTicketDetail | null;
  loading: boolean;
  error: string;
  onClose: () => void;
  onRetry: () => void;
};

const fmtDateTime = (value?: string | null) => {
  if (!value) return "—";
  const time = String(value).trim().split(/[ T]/)[1]?.slice(0, 5);
  return time ? `${fmtDate(value)} ${time}` : fmtDate(value);
};

const InfoItem = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="min-w-0">
    <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
      {label}
    </p>
    <div className="mt-1 break-words text-sm font-medium text-slate-700">
      {value || "—"}
    </div>
  </div>
);

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="space-y-1.5">
    <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
      {title}
    </p>
    {children}
  </div>
);

const TicketBody = ({ ticket }: { ticket: SupportTicketDetail }) => (
  <div className="space-y-5">
    <div className="flex flex-wrap items-center gap-2">
      <StatusBadge value={ticket.status || "Open"} />
      <PriorityBadge value={ticket.priority || "—"} />
    </div>

    <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-100 bg-slate-50/60 p-4 sm:grid-cols-2">
      <InfoItem label="Raised By" value={ticket.customerName} />
      <InfoItem label="Phone" value={ticket.customerPhone} />
      <InfoItem label="Raised On" value={fmtDateTime(ticket.createdAt)} />
      <InfoItem label="Last Updated" value={fmtDateTime(ticket.updatedAt)} />
      {ticket.customerEmail && (
        <InfoItem label="Email" value={ticket.customerEmail} />
      )}
    </div>

    <Section title="Subject">
      <p className="text-sm font-semibold text-slate-800">{ticket.subject || "—"}</p>
    </Section>

    <Section title="Description">
      <p className="whitespace-pre-wrap break-words rounded-xl border border-slate-100 bg-white p-3 text-sm leading-relaxed text-slate-600">
        {ticket.description || "—"}
      </p>
    </Section>

    <Section title="Support Remark">
      {ticket.remark ? (
        <div className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3">
          <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p className="whitespace-pre-wrap break-words text-sm text-amber-800">
            {ticket.remark}
          </p>
        </div>
      ) : (
        <p className="text-sm text-slate-400">No remark from the support team yet.</p>
      )}
    </Section>

    <Section title={`Screenshots (${ticket.screenshots.length})`}>
      {ticket.screenshots.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {ticket.screenshots.map((shot, index) => (
            <a
              key={`${shot.url}-${index}`}
              href={shot.url}
              target="_blank"
              rel="noopener noreferrer"
              title={shot.name}
              className="group relative block overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
            >
              <img
                src={shot.url}
                alt={shot.name || `Screenshot ${index + 1}`}
                loading="lazy"
                className="aspect-video w-full object-cover transition-transform group-hover:scale-105"
              />
              <span className="flex items-center gap-1 truncate border-t border-slate-200 bg-white px-2 py-1.5 text-[11px] font-medium text-slate-600">
                <ExternalLink className="h-3 w-3 shrink-0" />
                <span className="truncate">{shot.name || `Screenshot ${index + 1}`}</span>
              </span>
            </a>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <ImageOff className="h-4 w-4" />
          No screenshots attached.
        </div>
      )}
    </Section>
  </div>
);

const ViewSupportDialog = ({
  open,
  ticketNo,
  ticket,
  loading,
  error,
  onClose,
  onRetry,
}: Props) => {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[92vh] w-[calc(100vw-24px)] max-w-lg flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
      >
        <DialogHeader className="shrink-0 border-b px-4 py-4 sm:px-6">
          <DialogTitle className="text-base font-bold text-[#00264D] sm:text-lg">
            Ticket {ticket?.ticketNo || ticketNo}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Full details of your support ticket.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading ticket...
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center gap-2 py-16 text-center text-slate-500">
              <AlertCircle className="h-9 w-9 text-red-300" />
              <p className="text-sm">{error}</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <RefreshCcw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          ) : ticket ? (
            <TicketBody ticket={ticket} />
          ) : null}
        </div>

        <DialogFooter className="mx-0 mb-0 shrink-0 border-t bg-transparent px-4 py-3 sm:px-6">
          <Button
            type="button"
            variant="outline"
            className="w-full sm:w-auto"
            onClick={onClose}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ViewSupportDialog;
