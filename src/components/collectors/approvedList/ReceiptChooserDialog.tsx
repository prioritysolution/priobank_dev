"use client";

import { useState } from "react";
import { BadgeCheck, Check, Printer, UserRound, X } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Button } from "@/src/components/ui/button";
import { cn } from "@/src/lib/utils";
import { ReceiptChoice } from "@/src/container/collectors/approvedList/approvedListTypes";

interface ReceiptChooserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  options: ReceiptChoice[];
  onPrint: (recIds: number[]) => void;
}

const formatAmount = (amount: number) =>
  `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const StatusBadge = ({ status }: { status: ReceiptChoice["status"] }) => {
  if (!status) return null;
  const approved = status === "Approved";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide",
        approved
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-amber-200 bg-amber-50 text-amber-700",
      )}
    >
      {status}
    </span>
  );
};

const ReceiptChooserDialog = ({
  open,
  onOpenChange,
  options,
  onPrint,
}: ReceiptChooserDialogProps) => {
  const [selectedId, setSelectedId] = useState<number | null>(
    () =>
      [...options].reverse().find((o) => o.status !== "Pending")?.id ?? null,
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="!flex !flex-col !gap-0 !p-0 w-full max-w-[calc(100vw-1rem)] sm:max-w-md rounded-2xl overflow-hidden border-0"
      >
        <DialogHeader className="px-5 pt-4 pb-3 border-b border-slate-100 bg-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <DialogTitle className="text-[15px] font-bold text-slate-800">
                Choose receipt to print
              </DialogTitle>
              <DialogDescription className="mt-1 text-xs text-slate-500">
                This collector has more than one receipt.
              </DialogDescription>
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="h-8 w-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </DialogHeader>

        <div
          role="radiogroup"
          className="flex flex-col gap-2 px-5 py-4 bg-slate-50/60 max-h-[60dvh] overflow-y-auto"
        >
          {options.map((opt) => {
            const selected = opt.id === selectedId;
            const disabled = opt.status === "Pending";
            const Icon = opt.kind === "collector" ? BadgeCheck : UserRound;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-disabled={disabled}
                disabled={disabled}
                title={disabled ? "Pending receipts can't be printed" : undefined}
                onClick={() => setSelectedId(opt.id)}
                className={cn(
                  "flex items-center gap-3 rounded-xl border bg-white px-3.5 py-3 text-left transition-all",
                  disabled
                    ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-60"
                    : selected
                      ? "border-blue-500 ring-2 ring-blue-500/20"
                      : "border-slate-200 hover:border-slate-300",
                )}
              >
                <div
                  className={cn(
                    "h-9 w-9 flex-shrink-0 rounded-xl flex items-center justify-center",
                    opt.kind === "collector"
                      ? "bg-violet-100 text-violet-600"
                      : "bg-sky-100 text-sky-600",
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[13px] font-semibold text-slate-800">
                      {opt.label}
                    </span>
                    <StatusBadge status={opt.status} />
                  </div>
                  <p className="mt-0.5 truncate text-[11.5px] text-slate-500 font-mono">
                    {[opt.recNo, opt.date, formatAmount(opt.amount)]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <div
                  className={cn(
                    "h-5 w-5 flex-shrink-0 rounded-full border flex items-center justify-center",
                    selected
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-300",
                  )}
                >
                  {selected && <Check className="h-3 w-3" />}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-slate-100 bg-white">
          <div className="flex gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={selectedId == null}
              onClick={() => selectedId != null && onPrint([selectedId])}
              className="gap-1.5 bg-blue-700 hover:bg-blue-800 text-white"
            >
              <Printer className="h-4 w-4" />
              Print
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReceiptChooserDialog;
