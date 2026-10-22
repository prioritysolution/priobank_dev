"use client";

import DropdownField from "@/src/common/formFields/DropdownField";
import TextareaField from "@/src/common/formFields/TextareaField";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import { Form } from "@/src/components/ui/form";
import { Checkbox } from "@/src/components/ui/checkbox";
import { Input } from "@/src/components/ui/input";
import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { cn } from "@/src/lib/utils";
import { CheckCircle2, Layers, Loader2, User, XCircle } from "lucide-react";
import type { GroupMemberRow } from "@/src/components/loanServices/newApplication/GroupMembersTable";
import type { DisburseMode } from "@/src/container/loanServices/loanDisbursement/Hooks";
import {
  isBulkEligibleMember,
  type BulkDisbursementState,
} from "@/src/container/loanServices/loanDisbursement/BulkHooks";

const fmtRupees = (val: number) =>
  `₹${val.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const fmtMoney = (val: any) => {
  if (val === null || val === undefined || val === "") return "—";
  const num = Number(val);
  if (Number.isNaN(num)) return String(val);
  return `₹ ${num.toLocaleString("en-IN")}`;
};

const MODE_OPTIONS: {
  value: DisburseMode;
  label: string;
  hint: string;
  icon: React.ReactNode;
}[] = [
  {
    value: "single",
    label: "Single",
    hint: "Disburse one member at a time",
    icon: <User size={15} />,
  },
  {
    value: "bulk",
    label: "Bulk",
    hint: "Disburse several members together",
    icon: <Layers size={15} />,
  },
];

export const DisburseModeToggle = ({
  value,
  onChange,
  disabled,
}: {
  value: DisburseMode;
  onChange: (mode: DisburseMode) => void;
  disabled?: boolean;
}) => (
  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
    {MODE_OPTIONS.map((option) => {
      const active = value === option.value;
      return (
        <button
          key={option.value}
          type="button"
          disabled={disabled}
          onClick={() => onChange(option.value)}
          className={cn(
            "flex items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all disabled:cursor-not-allowed disabled:opacity-60",
            active
              ? "border-[#1560bd] bg-[#eaf3ff] shadow-[0_0_0_1px_#1560bd]"
              : "border-slate-200 bg-white hover:border-[#9cc3ea] hover:bg-slate-50",
          )}
        >
          <span
            className={cn(
              "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
              active ? "bg-[#1560bd] text-white" : "bg-slate-100 text-slate-500",
            )}
          >
            {option.icon}
          </span>
          <span>
            <span
              className={cn(
                "block text-[13px] font-bold",
                active ? "text-[#00264D]" : "text-slate-700",
              )}
            >
              {option.label}
            </span>
            <span className="block text-[11.5px] text-slate-500">
              {option.hint}
            </span>
          </span>
        </button>
      );
    })}
  </div>
);

const RowStatus = ({
  status,
  message,
}: {
  status?: string;
  message?: string;
}) => {
  if (status === "loading") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
        <Loader2 size={12} className="animate-spin" /> Loading
      </span>
    );
  }
  if (status === "success") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
        <CheckCircle2 size={12} /> Disbursed
      </span>
    );
  }
  if (status === "failed" || status === "error") {
    return (
      <span
        title={message}
        className="inline-flex max-w-[180px] items-center gap-1 truncate rounded-md bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-600"
      >
        <XCircle size={12} className="shrink-0" />
        <span className="truncate">{message || "Failed"}</span>
      </span>
    );
  }
  if (status === "ready") {
    return (
      <span className="rounded-md bg-[#eaf3ff] px-2 py-0.5 text-[11px] font-bold text-[#1560bd]">
        Ready
      </span>
    );
  }
  return <span className="text-[11px] text-slate-400">—</span>;
};

export const BulkApplicationsTable = ({
  members,
  bulk,
}: {
  members: GroupMemberRow[];
  bulk: BulkDisbursementState;
}) => {
  const apps = members.filter(isBulkEligibleMember);
  const allSelected =
    bulk.selectableCount > 0 && bulk.selected.length === bulk.selectableCount;
  const someSelected = bulk.selected.length > 0 && !allSelected;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
        <span className="font-semibold text-slate-600">
          {bulk.selected.length} of {bulk.selectableCount} eligible selected
        </span>
        <span className="text-slate-400">
          Amount defaults to the remaining sanction — edit it to disburse in part.
        </span>
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-100">
        <table className="w-full min-w-[960px] text-left text-sm">
          <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="w-10 px-3 py-2.5">
                <Checkbox
                  checked={
                    allSelected ? true : someSelected ? "indeterminate" : false
                  }
                  disabled={bulk.selectableCount === 0 || bulk.submitting}
                  onCheckedChange={(checked) => bulk.toggleAll(checked === true)}
                  aria-label="Select all"
                />
              </th>
              <th className="px-3 py-2.5">Appl No</th>
              <th className="px-3 py-2.5">Member</th>
              <th className="px-3 py-2.5 text-right">Sanc Amt</th>
              <th className="px-3 py-2.5 text-right">Remaining</th>
              <th className="px-3 py-2.5 text-right">Disburse Amt</th>
              <th className="px-3 py-2.5 text-right">Charges</th>
              <th className="px-3 py-2.5 text-right">Net Payable</th>
              <th className="px-3 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody>
            {apps.map((member, index) => {
              const applNo = String(member.Appl_No || "").trim();
              const row = bulk.rows[applNo];
              const info = bulk.rowInfo[applNo];
              const isSelected = bulk.selected.includes(applNo);
              const disabled = row?.status === "success" || bulk.submitting;

              return (
                <tr
                  key={`${applNo}-${member.Member_Code || index}`}
                  className={cn(
                    "border-t border-slate-100 align-top",
                    isSelected
                      ? "bg-[#f3f8fd] text-[#00264D]"
                      : "text-slate-700",
                    disabled && !isSelected && "opacity-60",
                  )}
                >
                  <td className="px-3 py-3">
                    <Checkbox
                      checked={isSelected}
                      disabled={disabled}
                      onCheckedChange={(checked) =>
                        bulk.toggleRow(member, checked === true)
                      }
                      aria-label={`Select application ${applNo}`}
                    />
                  </td>
                  <td className="px-3 py-3 font-semibold">{applNo}</td>
                  <td className="px-3 py-3">
                    <p className="font-medium">{member.Member_Name || "—"}</p>
                    <p className="text-xs text-slate-400">
                      {member.Member_Code || ""}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-right">
                    {fmtMoney(member.Sanc_Amount)}
                  </td>
                  <td className="px-3 py-3 text-right">
                    {info ? fmtRupees(info.remain) : "—"}
                  </td>
                  <td className="px-3 py-2 text-right">
                    {isSelected && row?.details ? (
                      <div className="ml-auto w-[130px]">
                        <div className="relative">
                          <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                            ₹
                          </span>
                          <Input
                            type="text"
                            inputMode="decimal"
                            value={row.amount}
                            disabled={bulk.submitting}
                            onChange={(e) =>
                              bulk.setRowAmount(applNo, e.target.value)
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") e.preventDefault();
                            }}
                            aria-invalid={Boolean(info?.error)}
                            className={cn(
                              "h-9 bg-white pl-6 text-right font-medium",
                              info?.error &&
                                "border-destructive focus-visible:ring-destructive/30",
                            )}
                          />
                        </div>
                        {info?.error && (
                          <p className="mt-1 text-left text-[11px] font-medium text-destructive">
                            {info.error}
                          </p>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-[12.5px]">
                    {info
                      ? fmtRupees(
                          info.charges.loanCharge + info.charges.insuranceCharge,
                        )
                      : "—"}
                  </td>
                  <td
                    className={cn(
                      "px-3 py-3 text-right font-mono text-[12.5px] font-semibold",
                      info && info.charges.netPayable < 0 && "text-red-600",
                    )}
                  >
                    {info ? fmtRupees(info.charges.netPayable) : "—"}
                  </td>
                  <td className="px-3 py-3">
                    <RowStatus
                      status={row?.status}
                      message={row?.message}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const TotalTile = ({
  label,
  value,
  emphasis = false,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
}) => (
  <div
    className={cn(
      "rounded-xl border px-3 py-2.5",
      emphasis
        ? "border-[#cfe2f6] bg-[#eaf3ff]"
        : "border-slate-100 bg-slate-50",
    )}
  >
    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
      {label}
    </p>
    <p
      className={cn(
        "mt-0.5 font-mono text-[14px] font-bold",
        emphasis ? "text-[#00264D]" : "text-slate-800",
      )}
    >
      {value}
    </p>
  </div>
);

export const BulkDisbursementEntry = ({
  bulk,
  paymentModes,
}: {
  bulk: BulkDisbursementState;
  paymentModes: any[];
}) => (
  <Form {...bulk.bulkForm}>
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DatePicker
          control={bulk.bulkForm.control}
          name="disb_date"
          label="Disbursement Date"
          placeholder="Select date"
          isRequired
          disableFuture
          showCurrentDate
        />
        <DropdownField
          control={bulk.bulkForm.control}
          name="payment_mode"
          label="Payment Mode"
          options={paymentModes}
          optionLabelKey="Option_Value"
          optionValueKey="Opt_Code"
          sortValue="Opt_Code"
          isSearch
          isRequired={bulk.needsFallbackPaymentMode}
          hint="Used only for members without a mode on their loan account"
        />
        <div className="sm:col-span-2">
          <TextareaField
            control={bulk.bulkForm.control}
            name="remarks"
            label="Remarks"
            placeholder="Common remarks for all selected members"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <TotalTile
          label={`Disbursement (${bulk.selected.length})`}
          value={fmtRupees(bulk.totals.amount)}
        />
        <TotalTile
          label="Processing charge"
          value={fmtRupees(bulk.totals.loanCharge)}
        />
        <TotalTile
          label="Insurance"
          value={fmtRupees(bulk.totals.insuranceCharge)}
        />
        <TotalTile
          label="Net payable"
          value={fmtRupees(bulk.totals.netPayable)}
          emphasis
        />
      </div>
    </div>
  </Form>
);

export const BulkConfirmDialog = ({
  bulk,
}: {
  bulk: BulkDisbursementState;
}) => {
  const handleOpenChange = (next: boolean) => {
    if (bulk.submitting && !next) return;
    bulk.setConfirmOpen(next);
  };

  return (
    <Dialog open={bulk.confirmOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        onEscapeKeyDown={(e) => bulk.submitting && e.preventDefault()}
        onInteractOutside={(e) => bulk.submitting && e.preventDefault()}
        className="w-[calc(100%-1.5rem)] max-w-md gap-0 overflow-hidden rounded-2xl p-0"
      >
        <div className="h-1.5 w-full bg-[#1560bd]" />
        <DialogHeader className="px-5 pt-6">
          <DialogTitle className="text-lg font-semibold text-[#00264D]">
            Disburse {bulk.selected.length} loan(s)?
          </DialogTitle>
          <DialogDescription className="text-[13px] text-slate-500">
            Each member is disbursed one by one. If any fail, the others still
            go through and the failed ones stay selected for retry.
          </DialogDescription>
        </DialogHeader>

        <dl className="mx-5 mt-4 grid grid-cols-1 gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-[13px]">
          {[
            ["Members", String(bulk.selected.length)],
            ["Total disbursement", fmtRupees(bulk.totals.amount)],
            [
              "Total charges",
              fmtRupees(bulk.totals.loanCharge + bulk.totals.insuranceCharge),
            ],
            ["Net payable", fmtRupees(bulk.totals.netPayable)],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3">
              <dt className="text-slate-500">{label}</dt>
              <dd className="font-mono font-semibold text-slate-800">{value}</dd>
            </div>
          ))}
        </dl>

        <DialogFooter className="flex flex-col-reverse gap-2.5 px-5 pb-5 pt-5 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            disabled={bulk.submitting}
            onClick={() => bulk.setConfirmOpen(false)}
            className="h-10 w-full rounded-xl sm:flex-1"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={bulk.submitting}
            onClick={bulk.confirmSubmit}
            className="h-10 w-full rounded-xl bg-[#00264D] text-white hover:brightness-110 sm:flex-1"
          >
            {bulk.submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Disbursing...
              </>
            ) : (
              "Yes, Disburse"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
