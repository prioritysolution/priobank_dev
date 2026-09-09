import { Users } from "lucide-react";
import type { LoanGroupRow } from "@/src/container/loanServices/groupFormation/GroupFormationReducer";

type Props = {
  rows?: LoanGroupRow[];
  loading?: boolean;
};

const fmtDate = (value?: string | null) => {
  if (!value) return "—";
  const datePart = String(value).trim().split(" ")[0];
  const parsed = new Date(datePart);
  if (Number.isNaN(parsed.getTime())) return String(value);
  const dd = String(parsed.getDate()).padStart(2, "0");
  const mm = String(parsed.getMonth() + 1).padStart(2, "0");
  const yyyy = parsed.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
};

const EmptyState = () => (
  <div className="flex flex-col items-center justify-center gap-2 py-16 text-slate-400">
    <Users className="h-10 w-10 opacity-40" />
    <p className="text-sm">No groups found.</p>
    <p className="text-xs">Click Add Group to form a new loan group.</p>
  </div>
);

const GroupFormationTable = ({ rows = [], loading = false }: Props) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-slate-400">
        Loading groups...
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[560px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              <th className="w-12 px-3 py-2.5 pl-5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Sl
              </th>
              <th className="px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Group Code
              </th>
              <th className="px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Group Name
              </th>
              <th className="px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Formation Date
              </th>
              <th className="px-3 py-2.5 pr-5 text-right text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Members
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <EmptyState />
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr
                  key={row.Group_Id}
                  className="transition-colors hover:bg-amber-50/50"
                >
                  <td className="px-3 py-3.5 pl-5 font-mono text-xs text-slate-400">
                    {index + 1}
                  </td>
                  <td className="px-3 py-3.5 font-medium text-slate-800">
                    {row.Group_Code || "—"}
                  </td>
                  <td className="px-3 py-3.5 text-slate-700">
                    {row.Group_Name || "—"}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">
                    {fmtDate(row.Formation_Date)}
                  </td>
                  <td className="px-3 py-3.5 pr-5 text-right text-slate-700">
                    {row.Member_No ?? "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 md:hidden">
        {rows.length === 0 ? (
          <EmptyState />
        ) : (
          rows.map((row, index) => (
            <div
              key={row.Group_Id}
              className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
            >
              <div className="mb-3 min-w-0">
                <p className="truncate text-sm font-bold text-slate-800">
                  {row.Group_Name || "—"}
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  #{String(index + 1).padStart(2, "0")} ·{" "}
                  {row.Group_Code || "—"}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Formation
                  </p>
                  <p className="mt-1 font-semibold text-slate-700">
                    {fmtDate(row.Formation_Date)}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Members
                  </p>
                  <p className="mt-1 font-semibold text-slate-700">
                    {row.Member_No ?? "—"}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
};

export default GroupFormationTable;
