"use client";

import { Loader2, Users } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import type { LoanGroupRow } from "@/src/container/loanServices/groupFormation/GroupFormationReducer";
import { fmtDate } from "./GroupFormationTable";

type Props = {
  open: boolean;
  group: LoanGroupRow | null;
  members: any[];
  loading?: boolean;
  onClose: () => void;
};

const display = (value?: string | number | null) => {
  if (value === null || value === undefined || String(value).trim() === "") {
    return "—";
  }
  return String(value);
};

const fmtAmount = (value?: string | number | null) => {
  if (value === null || value === undefined || value === "") return "—";
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);
  return `₹ ${num.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
};

const memberCode = (m: any) => m?.Member_Code ?? m?.member_code ?? m?.Appl_No;
const memberName = (m: any) => m?.Member_Name ?? m?.Name ?? m?.member_name;

const InfoItem = ({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) => (
  <div className="rounded-lg bg-slate-50 px-3 py-2">
    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
      {label}
    </p>
    <p className="mt-1 break-words text-sm font-semibold text-slate-700">
      {value}
    </p>
  </div>
);

const GroupViewDialog = ({
  open,
  group,
  members,
  loading = false,
  onClose,
}: Props) => {
  const agent = [group?.Agent_Code, group?.Agent_Name]
    .filter(Boolean)
    .join(" - ");

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent className="flex max-h-[92vh] w-[calc(100vw-24px)] max-w-lg flex-col gap-0 overflow-hidden p-0 sm:max-w-4xl lg:max-w-5xl">
        <DialogHeader className="shrink-0 border-b px-4 py-4 sm:px-6">
          <DialogTitle className="text-base font-bold text-[#00264D] sm:text-lg">
            Group Details
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            {display(group?.Group_Name)} · {display(group?.Group_Code)}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <InfoItem label="Group Code" value={display(group?.Group_Code)} />
            <InfoItem label="Group Name" value={display(group?.Group_Name)} />
            <InfoItem
              label="Formation Date"
              value={fmtDate(group?.Formation_Date)}
            />
            <InfoItem label="No. of Members" value={display(group?.Member_No)} />
            <InfoItem label="Sanctioned On" value={fmtDate(group?.Sanc_On)} />
            <InfoItem
              label="Sanctioned By"
              value={display(group?.Sanc_By_Name)}
            />
            <InfoItem
              label="Total Loan Amount"
              value={fmtAmount(group?.Total_Loan_Amount)}
            />
            <InfoItem label="Agent" value={display(agent)} />
          </div>

          <div>
            <div className="mb-2 flex items-center gap-2">
              <Users className="h-4 w-4 text-[#1560bd]" />
              <h4 className="text-sm font-bold text-[#00264D]">
                Group Members
              </h4>
              {!loading && (
                <span className="ml-auto text-xs font-bold uppercase tracking-widest text-[#7a9bb5]">
                  {members.length} member{members.length === 1 ? "" : "s"}
                </span>
              )}
            </div>

            {loading ? (
              <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading members...
              </div>
            ) : members.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 py-10 text-slate-400">
                <Users className="h-8 w-8 opacity-40" />
                <p className="text-sm">No members found for this group</p>
              </div>
            ) : (
              <>
                <div className="space-y-3 md:hidden">
                  {members.map((m, idx) => (
                    <div
                      key={m.Group_Member_Id ?? `${memberCode(m)}-${idx}`}
                      className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
                    >
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        Sl {idx + 1} · {display(memberCode(m))}
                      </p>
                      <p className="text-sm font-bold text-slate-800">
                        {display(memberName(m))}
                      </p>
                      <p className="mt-2 text-xs text-slate-500">
                        Mobile {display(m.Mobile)}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Ref {display(m.Ref_Code)}
                        {m.Ref_Name ? ` · ${m.Ref_Name}` : ""}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Sanc. Amount {fmtAmount(m.Sanc_Amount)}
                      </p>
                      <p
                        className="mt-1 truncate text-xs text-slate-400"
                        title={m.Address || ""}
                      >
                        {display(m.Address)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="hidden overflow-x-auto rounded-xl border border-slate-200 md:block">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="bg-[#eaf3ff] text-[11px] font-bold uppercase tracking-wide text-[#335f87]">
                      <tr>
                        <th className="px-3 py-2.5">Sl</th>
                        <th className="px-3 py-2.5">Member</th>
                        <th className="px-3 py-2.5">Mobile</th>
                        <th className="px-3 py-2.5">Ref Code / Name</th>
                        <th className="px-3 py-2.5">Address</th>
                        <th className="px-3 py-2.5 text-right">Sanc. Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {members.map((m, idx) => (
                        <tr
                          key={m.Group_Member_Id ?? `${memberCode(m)}-${idx}`}
                          className="border-t border-slate-100 text-slate-700"
                        >
                          <td className="px-3 py-2.5 text-slate-400">
                            {idx + 1}
                          </td>
                          <td className="px-3 py-2.5">
                            <p className="font-semibold text-slate-800">
                              {display(memberName(m))}
                            </p>
                            <p className="text-xs text-slate-400">
                              {display(memberCode(m))}
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5">
                            {display(m.Mobile)}
                          </td>
                          <td className="px-3 py-2.5">
                            <p className="font-medium">{display(m.Ref_Code)}</p>
                            {m.Ref_Name ? (
                              <p className="text-xs text-slate-400">
                                {m.Ref_Name}
                              </p>
                            ) : null}
                          </td>
                          <td
                            className="max-w-[220px] truncate px-3 py-2.5 text-xs text-slate-500"
                            title={m.Address || ""}
                          >
                            {display(m.Address)}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-right">
                            {fmtAmount(m.Sanc_Amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>

        <DialogFooter className="mb-2 shrink-0 border-t px-4 py-3 sm:px-6">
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

export default GroupViewDialog;
