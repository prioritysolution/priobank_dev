"use client";

import { FileText, Loader2 } from "lucide-react";

export type LoanStatementRow = {
  id: string;
  date: string;
  issueAmount: string;
  collectionAmount: string;
  collectionPrincipal?: string;
  collectionInterest?: string;
  outstanding: string;
  overDue: string;
};

type Props = {
  data: LoanStatementRow[];
  loading?: boolean;
};

const formatAmount = (value?: string) => {
  if (!value || value === "0" || value === "0.00") return "—";
  return value;
};

const LoanStatementTable = ({ data, loading = false }: Props) => {
  return (
    <div className="overflow-hidden rounded-xl border border-[#e8f0f8] bg-white shadow-[0_2px_12px_rgba(21,96,189,0.06)] sm:rounded-2xl">
      <div className="flex items-center justify-between gap-3 border-b border-[#f0f6fc] px-3 py-3 sm:px-5 sm:py-4">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold text-[#00264D] sm:text-[15px]">
            Statement Entries
          </h3>
          <p className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-[#7a9bb5]">
            Issue / Collection ledger
          </p>
        </div>
        {!loading && data.length > 0 && (
          <span className="shrink-0 text-[11px] font-bold text-[#7a9bb5]">
            {data.length} record{data.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      <div className="space-y-3 p-3 md:hidden">
        {loading ? (
          <div className="flex flex-col items-center gap-2 py-12">
            <Loader2 className="h-5 w-5 animate-spin text-[#1560bd]" />
            <p className="text-sm text-[#7a9bb5]">Loading statement...</p>
          </div>
        ) : data.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-12">
            <FileText className="h-8 w-8 text-[#c5d5e5]" />
            <p className="text-sm font-medium text-[#00264D]">No entries found</p>
          </div>
        ) : (
          data.map((row) => (
            <div
              key={row.id}
              className="space-y-2.5 rounded-xl border border-[#e8f0f8] bg-[#f8fbff] p-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#7a9bb5]">
                    Date
                  </p>
                  <p className="mt-0.5 text-[13px] font-bold text-[#00264D]">
                    {row.date || "—"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#7a9bb5]">
                    Outstanding
                  </p>
                  <p className="mt-0.5 text-[13px] font-black text-[#00264D]">
                    ₹ {formatAmount(row.outstanding)}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#7a9bb5]">
                    Issue
                  </p>
                  <p className="mt-0.5 text-[13px] font-semibold text-[#00264D]">
                    ₹ {formatAmount(row.issueAmount)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#7a9bb5]">
                    Collection
                  </p>
                  <p className="mt-0.5 text-[13px] font-semibold text-[#00264D]">
                    ₹ {formatAmount(row.collectionAmount)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#7a9bb5]">
                    Principal
                  </p>
                  <p className="mt-0.5 text-[13px] font-semibold text-[#00264D]">
                    ₹ {formatAmount(row.collectionPrincipal)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#7a9bb5]">
                    Interest
                  </p>
                  <p className="mt-0.5 text-[13px] font-semibold text-[#00264D]">
                    ₹ {formatAmount(row.collectionInterest)}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#7a9bb5]">
                  Over Due
                </p>
                <p className="mt-0.5 text-[13px] font-semibold text-[#00264D]">
                  ₹ {formatAmount(row.overDue)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[880px] text-left text-sm">
          <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
            <tr>
              <th rowSpan={2} className="px-4 py-3 align-bottom">
                Date
              </th>
              <th rowSpan={2} className="px-4 py-3 text-right align-bottom">
                Issue Amount
              </th>
              <th
                colSpan={3}
                className="border-x border-b border-slate-200 px-4 pb-1.5 pt-3 text-center"
              >
                Collection
              </th>
              <th rowSpan={2} className="px-4 py-3 text-right align-bottom">
                Outstanding
              </th>
              <th rowSpan={2} className="px-4 py-3 text-right align-bottom">
                Over Due
              </th>
            </tr>
            <tr>
              <th className="border-l border-slate-200 px-4 pb-3 pt-1.5 text-right">
                Principal
              </th>
              <th className="px-4 pb-3 pt-1.5 text-right">Interest</th>
              <th className="border-r border-slate-200 px-4 pb-3 pt-1.5 text-right">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin text-[#1560bd]" />
                    <p className="text-sm text-[#7a9bb5]">Loading statement...</p>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <FileText className="h-8 w-8 text-[#c5d5e5]" />
                    <p className="text-sm font-medium text-[#00264D]">
                      No entries found
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr
                  key={row.id}
                  className="border-t border-slate-100 text-[13px] text-slate-700 hover:bg-slate-50/80"
                >
                  <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#00264D]">
                    {row.date || "—"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    {formatAmount(row.issueAmount)}
                  </td>
                  <td className="whitespace-nowrap border-l border-slate-100 px-4 py-3 text-right">
                    {formatAmount(row.collectionPrincipal)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    {formatAmount(row.collectionInterest)}
                  </td>
                  <td className="whitespace-nowrap border-r border-slate-100 px-4 py-3 text-right font-semibold text-[#00264D]">
                    {formatAmount(row.collectionAmount)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-[#00264D]">
                    {formatAmount(row.outstanding)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    {formatAmount(row.overDue)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LoanStatementTable;
