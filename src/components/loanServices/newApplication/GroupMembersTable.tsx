"use client";

import { Users } from "lucide-react";
import { Input } from "@/src/components/ui/input";
import { cn } from "@/src/lib/utils";

export type GroupMemberRow = {
  Group_Member_Id?: number;
  Member_Id_Primary?: number;
  Member_Code?: string;
  Member_Name?: string;
  Account_Id?: number;
  Appl_No?: string;
  Account_No?: string | number;
  Product_Id?: number;
  Loan_Product?: string;
  Appl_Amount?: string | number;
  Sanc_Date?: string;
  Sanc_Amount?: string | number;
  Disb_Amount?: string | number;
  Amount_Outs?: string | number;
  Member_Status?: number;
  Mobile?: string;
  Guardian_Name?: string;
  Address?: string;
  DoB?: string;
  Age?: string | number | null;
  Ref_Code?: string;
  Ref_Name?: string;
};

type Props = {
  members?: GroupMemberRow[];
  groupName?: string;
  groupCode?: string;
  onAmountChange?: (index: number, value: string) => void;
  amountErrors?: Record<number, string>;
};

const display = (value?: string | number | null) => {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
};

/** True when member already has a row in mst_loan_account / active loan appl. */
export const memberHasLoanAccount = (member: GroupMemberRow) => {
  const accountId = Number(member.Account_Id);
  if (!Number.isNaN(accountId) && accountId > 0) return true;

  const accountNo = String(member.Account_No ?? "").trim();
  if (accountNo && accountNo !== "0" && accountNo !== "-") return true;

  if (Number(member.Disb_Amount) > 0) return true;
  if (Number(member.Amount_Outs) > 0) return true;

  const applNo = String(member.Appl_No ?? "").trim();
  const memberCode = String(member.Member_Code ?? "").trim();
  // Numeric Appl_No distinct from member code = existing loan application
  if (
    applNo &&
    applNo !== "0" &&
    applNo !== memberCode &&
    /^\d+$/.test(applNo)
  ) {
    return true;
  }

  return false;
};

/** Display amount for an existing loan account / application. */
export const getMemberLoanAmount = (member: GroupMemberRow) => {
  const candidates = [
    member.Appl_Amount,
    member.Sanc_Amount,
    member.Disb_Amount,
  ];
  for (const value of candidates) {
    if (value === null || value === undefined || value === "") continue;
    const num = Number(value);
    if (!Number.isNaN(num) && num > 0) return String(value);
    if (String(value).trim()) return String(value).trim();
  }
  return "";
};

export const sanitizeMemberAmount = (value: string): string => {
  const next = String(value).replace(/[^\d.]/g, "");
  const dotIndex = next.indexOf(".");
  if (dotIndex === -1) return next;
  const integerPart = next.slice(0, dotIndex);
  const decimalPart = next
    .slice(dotIndex + 1)
    .replace(/\./g, "")
    .slice(0, 2);
  return `${integerPart}.${decimalPart}`;
};

export const validateMemberAmount = (
  value: string | number | null | undefined,
): string => {
  const raw = String(value ?? "").trim();
  if (!raw) return "Amount is required";
  const num = Number(raw);
  if (Number.isNaN(num)) return "Enter a valid amount";
  if (num <= 0) return "Amount must be greater than 0";
  return "";
};

const AmountInput = ({
  value,
  error,
  disabled,
  onChange,
}: {
  value: string;
  error?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}) => (
  <div className="min-w-[120px]">
    <div className="relative">
      <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
        ₹
      </span>
      <Input
        type="text"
        inputMode="decimal"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(sanitizeMemberAmount(e.target.value))}
        placeholder={disabled ? "—" : "0.00"}
        aria-invalid={Boolean(error)}
        className={cn(
          "h-9 bg-white pl-6 text-right font-medium",
          disabled && "cursor-not-allowed bg-slate-100 text-slate-400",
          error && "border-destructive focus-visible:ring-destructive/30",
        )}
      />
    </div>
    {error ? (
      <p className="mt-1 text-[11px] font-medium text-destructive">{error}</p>
    ) : null}
  </div>
);

const LoanStatusBadge = ({ member }: { member: GroupMemberRow }) => {
  const existing = memberHasLoanAccount(member);
  if (!existing) {
    return (
      <span className="inline-flex rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-emerald-700">
        Fresh
      </span>
    );
  }

  const accountNo = String(member.Account_No ?? "").trim();
  const applNo = String(member.Appl_No ?? "").trim();
  const loanAmount = getMemberLoanAmount(member);
  const loanAmountNum = Number(loanAmount);

  return (
    <div className="space-y-0.5">
      <span className="inline-flex rounded-md bg-amber-50 px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-700">
        Existing Loan
      </span>
      <p className="text-[11px] text-slate-500">
        {accountNo && accountNo !== "0"
          ? `A/c ${accountNo}`
          : applNo
            ? `Appl ${applNo}`
            : "In loan account"}
      </p>
      {loanAmount ? (
        <p className="text-[11px] font-semibold text-slate-700">
          ₹{" "}
          {Number.isNaN(loanAmountNum)
            ? loanAmount
            : loanAmountNum.toLocaleString("en-IN", {
                maximumFractionDigits: 2,
              })}
        </p>
      ) : null}
    </div>
  );
};

const GroupMembersTable = ({
  members = [],
  groupName,
  groupCode,
  onAmountChange,
  amountErrors = {},
}: Props) => {
  if (members.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 py-10 text-slate-400">
        <Users className="h-8 w-8 opacity-40" />
        <p className="text-sm">Select a group to view members</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {(groupName || groupCode) && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#d6e8f8] bg-[#f3f8fd] px-3 py-2.5">
          <Users className="h-4 w-4 text-[#1560bd]" />
          <p className="text-sm font-semibold text-[#00264D]">
            {groupName || "Selected Group"}
          </p>
          {groupCode && (
            <span className="rounded-md bg-white px-2 py-0.5 font-mono text-xs font-bold text-[#1560bd]">
              {groupCode}
            </span>
          )}
          <span className="ml-auto text-xs font-bold uppercase tracking-widest text-[#7a9bb5]">
            {members.length} member{members.length === 1 ? "" : "s"}
          </span>
        </div>
      )}

      <div className="space-y-3 md:hidden">
        {members.map((m, idx) => {
          const existing = memberHasLoanAccount(m);
          return (
            <div
              key={m.Group_Member_Id ?? `${m.Member_Code || m.Appl_No}-${idx}`}
              className={cn(
                "rounded-xl border bg-white p-3.5 shadow-sm",
                existing ? "border-amber-200 bg-amber-50/30" : "border-slate-200",
              )}
            >
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Sl {idx + 1} · {display(m.Member_Code)}
                </p>
                <p className="text-sm font-bold text-slate-800">
                  {display(m.Member_Name)}
                </p>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Mobile {display(m.Mobile)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Ref {display(m.Ref_Code)}
                {m.Ref_Name ? ` · ${m.Ref_Name}` : ""}
              </p>
              <p
                className="mt-1 truncate text-xs text-slate-400"
                title={m.Address || ""}
              >
                {display(m.Address)}
              </p>
              <div className="mt-3">
                <p className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-[#335f87]">
                  Loan Status
                </p>
                <LoanStatusBadge member={m} />
              </div>
              <div className="mt-3">
                <p className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-[#335f87]">
                  Amount{" "}
                  {!existing ? <span className="text-red-500">*</span> : null}
                </p>
                <AmountInput
                  value={
                    existing
                      ? getMemberLoanAmount(m)
                      : m.Appl_Amount === null || m.Appl_Amount === undefined
                        ? ""
                        : String(m.Appl_Amount)
                  }
                  disabled={existing}
                  error={existing ? undefined : amountErrors[idx]}
                  onChange={(value) => onAmountChange?.(idx, value)}
                />
                {existing ? (
                  <p className="mt-1 text-[11px] text-amber-700">
                    Existing Appl_Amount (read only)
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <div className="hidden overflow-x-auto rounded-xl border border-slate-200 md:block">
        <table className="w-full min-w-[920px] text-left text-sm">
          <thead className="bg-[#eaf3ff] text-[11px] font-bold uppercase tracking-wide text-[#335f87]">
            <tr>
              <th className="px-3 py-2.5">Sl</th>
              <th className="px-3 py-2.5">Member</th>
              <th className="px-3 py-2.5">Mobile</th>
              <th className="px-3 py-2.5">Ref Code / Name</th>
              <th className="px-3 py-2.5">Address</th>
              <th className="px-3 py-2.5">Loan Status</th>
              <th className="px-3 py-2.5 text-right">
                Amount <span className="text-red-500">*</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {members.map((m, idx) => {
              const existing = memberHasLoanAccount(m);
              return (
                <tr
                  key={
                    m.Group_Member_Id ?? `${m.Member_Code || m.Appl_No}-${idx}`
                  }
                  className={cn(
                    "border-t text-slate-700",
                    existing
                      ? "border-amber-100 bg-amber-50/40"
                      : "border-slate-100",
                  )}
                >
                  <td className="px-3 py-2.5 text-slate-400">{idx + 1}</td>
                  <td className="px-3 py-2.5">
                    <p className="font-semibold text-slate-800">
                      {display(m.Member_Name)}
                    </p>
                    <p className="text-xs text-slate-400">
                      {display(m.Member_Code)}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    {display(m.Mobile)}
                  </td>
                  <td className="px-3 py-2.5">
                    <p className="font-medium">{display(m.Ref_Code)}</p>
                    {m.Ref_Name ? (
                      <p className="text-xs text-slate-400">{m.Ref_Name}</p>
                    ) : null}
                  </td>
                  <td
                    className="max-w-[200px] truncate px-3 py-2.5 text-xs text-slate-500"
                    title={m.Address || ""}
                  >
                    {display(m.Address)}
                  </td>
                  <td className="px-3 py-2.5">
                    <LoanStatusBadge member={m} />
                  </td>
                  <td className="px-3 py-2.5">
                    <AmountInput
                      value={
                        existing
                          ? getMemberLoanAmount(m)
                          : m.Appl_Amount === null ||
                              m.Appl_Amount === undefined
                            ? ""
                            : String(m.Appl_Amount)
                      }
                      disabled={existing}
                      error={existing ? undefined : amountErrors[idx]}
                      onChange={(value) => onAmountChange?.(idx, value)}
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

export default GroupMembersTable;
