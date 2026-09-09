"use client";

import React from "react";
import { format, parseISO } from "date-fns";
import { Calendar, CalendarCheck, Receipt } from "lucide-react";
import { useWatch } from "react-hook-form";

interface InstallmentItem {
  EMI_No: number;
  Due_Amt: string | number;
  Due_Date: string;
  Paid_Date: string | null;
  Total_Amount: string | number;
}

interface InstallmentTableProps {
  data?: InstallmentItem[];
  form?: any;
}

const formatDate = (dateStr: string | null | undefined) => {
  if (!dateStr) return "—";
  try {
    return format(parseISO(dateStr), "dd-MM-yyyy");
  } catch (error) {
    return dateStr;
  }
};

const formatAmount = (amount: string | number | undefined) => {
  if (amount === undefined || amount === null) return "₹ 0.00";
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return isNaN(num) ? "₹ 0.00" : `₹ ${num.toFixed(2)}`;
};

const InstallmentTable = ({ data = [], form }: InstallmentTableProps) => {
  const isDataEmpty = !data || data.length === 0;

  // Watch the viewType from the parent form
  const viewType = useWatch({
    control: form?.control,
    name: "viewType",
  });

  const isDueList = viewType === "duelist";

  // ── Desktop Table View ──
  const DesktopTable = () => (
    <div className="hidden md:block overflow-x-auto w-full border border-slate-200 rounded-xl bg-white shadow-sm">
      <table className="w-full border-collapse text-sm text-left text-slate-600">
        <thead>
          <tr className="bg-slate-50/80 border-b border-slate-200">
            <th className="py-3.5 px-4 text-xs font-bold uppercase tracking-wider text-slate-500 w-16 text-center">
              Sl
            </th>
            <th className="py-3.5 px-4 text-xs font-bold uppercase tracking-wider text-slate-500">
              Due Date
            </th>
            <th className="py-3.5 px-4 text-xs font-bold uppercase tracking-wider text-slate-500 text-center">
              Installment No
            </th>
            <th className="py-3.5 px-4 text-xs font-bold uppercase tracking-wider text-slate-500 text-right">
              Amount
            </th>
            {!isDueList && (
              <>
                <th className="py-3.5 px-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Paid Date
                </th>
                <th className="py-3.5 px-4 text-xs font-bold uppercase tracking-wider text-slate-500 text-right">
                  Total Amount
                </th>
              </>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {isDataEmpty ? (
            <tr>
              <td colSpan={isDueList ? 4 : 6} className="py-12 text-center text-slate-400">
                <div className="flex flex-col items-center justify-center gap-2">
                  <Receipt className="h-8 w-8 text-slate-300 animate-pulse" />
                  <p className="text-sm">No installment details found.</p>
                </div>
              </td>
            </tr>
          ) : (
            data.map((row, idx) => (
              <tr
                key={row.EMI_No || idx}
                className="hover:bg-slate-50/50 transition-colors duration-150 group"
              >
                {/* Sl */}
                <td className="py-3 px-4 text-center font-mono text-xs text-slate-400 tabular-nums">
                  {idx + 1}
                </td>
                {/* Due Date */}
                <td className="py-3 px-4 font-medium text-slate-700">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-blue-500/80" />
                    <span>{formatDate(row.Due_Date)}</span>
                  </div>
                </td>
                {/* Installment No */}
                <td className="py-3 px-4 text-center">
                  <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                    {row.EMI_No}
                  </span>
                </td>
                {/* Amount */}
                <td className="py-3 px-4 text-right font-mono text-slate-700 font-medium">
                  {formatAmount(row.Due_Amt)}
                </td>
                {/* Paid Date & Total Amount (only visible if not duelist) */}
                {!isDueList && (
                  <>
                    <td className="py-3 px-4">
                      {row.Paid_Date ? (
                        <div className="flex items-center gap-2 text-emerald-600 font-medium">
                          <CalendarCheck className="h-4 w-4 text-emerald-500" />
                          <span>{formatDate(row.Paid_Date)}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-xs">Unpaid</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-800 font-bold">
                      {formatAmount(row.Total_Amount)}
                    </td>
                  </>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  // ── Mobile Cards View ──
  const MobileCards = () => {
    if (isDataEmpty) {
      return (
        <div className="flex flex-col items-center justify-center py-12 gap-2 text-slate-400 bg-white border border-slate-200 rounded-xl shadow-sm">
          <Receipt className="h-8 w-8 text-slate-300 animate-pulse" />
          <p className="text-sm">No installment details found.</p>
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-3.5">
        {data.map((row, idx) => (
          <div
            key={row.EMI_No || idx}
            className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow duration-200 relative overflow-hidden"
          >
            {/* Index label / Badge */}
            <div className="absolute top-0 right-0 bg-blue-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg">
              EMI #{row.EMI_No}
            </div>

            {/* Title / Sl */}
            <div className="flex items-center gap-2 mb-3">
              <span className="h-6 w-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-mono font-bold text-slate-500">
                {idx + 1}
              </span>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Installment Detail
              </span>
            </div>

            {/* Grid details */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">
                  Due Date
                </p>
                <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-blue-500" />
                  {formatDate(row.Due_Date)}
                </p>
              </div>

              {!isDueList && (
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">
                    Paid Date
                  </p>
                  <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    {row.Paid_Date ? (
                      <>
                        <CalendarCheck className="h-3.5 w-3.5 text-emerald-500" />
                        <span className="text-emerald-600">{formatDate(row.Paid_Date)}</span>
                      </>
                    ) : (
                      <span className="text-slate-400 italic">Unpaid</span>
                    )}
                  </p>
                </div>
              )}

              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">
                  Amount
                </p>
                <p className="text-sm font-bold text-slate-700 font-mono">
                  {formatAmount(row.Due_Amt)}
                </p>
              </div>

              {!isDueList && (
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">
                    Total Amount
                  </p>
                  <p className="text-sm font-bold text-slate-800 font-mono">
                    {formatAmount(row.Total_Amount)}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="w-full mt-2">
      {/* Desktop view */}
      <DesktopTable />

      {/* Mobile view */}
      <div className="block md:hidden">
        <MobileCards />
      </div>
    </div>
  );
};

export default InstallmentTable;
