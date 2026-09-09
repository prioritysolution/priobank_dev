"use client";

import { FileText, Loader2 } from "lucide-react";

export type StatementRow = {
  id: string;
  date: string;
  particulars: string;
  deposit: string;
  withdrawal: string;
  balance: string;
};

type AccountStatementTableProps = {
  data: StatementRow[];
  loading?: boolean;
};

const formatAmount = (value?: string) => {
  if (!value || value === "0" || value === "0.00") return "—";
  return value;
};

const parseAmount = (value?: string) => {
  if (!value) return 0;
  return Number(String(value).replace(/,/g, "")) || 0;
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

const AccountStatementTable = ({
  data,
  loading = false,
}: AccountStatementTableProps) => {
  const totalDeposit = data.reduce(
    (sum, row) => sum + parseAmount(row.deposit),
    0,
  );
  const totalWithdrawal = data.reduce(
    (sum, row) => sum + parseAmount(row.withdrawal),
    0,
  );
  const totalBalance =
    data.length > 0 ? parseAmount(data[data.length - 1].balance) : 0;
  const showTotal = !loading && data.length > 0;

  return (
    <div className="bg-white rounded-2xl border border-[#e8f0f8] shadow-[0_2px_12px_rgba(21,96,189,0.06)] overflow-hidden">
      <div className="px-4 sm:px-6 pt-5 pb-4 border-b border-[#f0f6fc] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {/* <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#fff1f2] flex items-center justify-center shrink-0">
            <FileText className="text-[#e11d48]" size={18} />
          </div> */}
          <div className="min-w-0">
            <h3 className="text-[14px] sm:text-[15px] font-black text-[#00264D] tracking-tight leading-tight">
              Statement Entries
            </h3>
            <p className="text-[10px] sm:text-[10.5px] font-bold text-[#7a9bb5] uppercase tracking-widest mt-0.5">
              Deposit / Withdrawal Ledger
            </p>
          </div>
        </div>
        {data.length > 0 && !loading && (
          <span className="text-[11px] font-bold text-[#7a9bb5] shrink-0">
            {data.length} record{data.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Mobile cards */}
      <div className="md:hidden p-3 sm:p-4 space-y-3">
        {loading ? (
          <div className="py-12 flex flex-col items-center gap-2">
            <Loader2 size={22} className="animate-spin text-[#1560bd]" />
            <p className="text-sm text-[#7a9bb5]">Loading statement...</p>
          </div>
        ) : data.length === 0 ? (
          <div className="py-12 flex flex-col items-center gap-2">
            <FileText className="h-8 w-8 text-[#c5d5e5]" />
            <p className="text-sm font-medium text-[#00264D]">No entries found</p>
            <p className="text-xs text-[#7a9bb5]">
              Enter an account number and search.
            </p>
          </div>
        ) : (
          data.map((row) => (
            <div
              key={row.id}
              className="rounded-xl border border-[#e8f0f8] bg-[#f8fbff] p-3.5 space-y-2.5"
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
                    Balance
                  </p>
                  <p className="mt-0.5 text-[13px] font-black text-[#00264D]">
                    ₹ {formatAmount(row.balance)}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#7a9bb5]">
                  Particulars
                </p>
                <p className="mt-0.5 text-[13px] font-semibold text-[#00264D]">
                  {row.particulars || "—"}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="rounded-lg bg-emerald-50 border border-emerald-100 px-2.5 py-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">
                    Deposit
                  </p>
                  <p className="mt-0.5 text-[13px] font-bold text-emerald-700">
                    {formatAmount(row.deposit) === "—"
                      ? "—"
                      : `₹ ${row.deposit}`}
                  </p>
                </div>
                <div className="rounded-lg bg-rose-50 border border-rose-100 px-2.5 py-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-rose-600">
                    Withdrawal
                  </p>
                  <p className="mt-0.5 text-[13px] font-bold text-rose-700">
                    {formatAmount(row.withdrawal) === "—"
                      ? "—"
                      : `₹ ${row.withdrawal}`}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}

        {showTotal && (
          <div className="rounded-xl border border-[#fda4af] bg-[#fff1f2] px-3.5 py-3 flex items-center justify-between gap-3">
            <p className="text-[12px] sm:text-[13px] font-black text-[#00264D] uppercase tracking-wide">
              Total Balance
            </p>
            <p className="text-[14px] sm:text-[15px] font-black text-[#00264D]">
              ₹ {formatCurrency(totalBalance)}
            </p>
          </div>
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-sm min-w-160">
          <thead>
            <tr className="bg-[#fecdd3] border-b border-[#fda4af]">
              <th className="py-3 px-4 text-left font-bold text-[#00264D] whitespace-nowrap">
                Date
              </th>
              <th className="py-3 px-4 text-left font-bold text-[#00264D] whitespace-nowrap">
                Particulars
              </th>
              <th className="py-3 px-4 text-right font-bold text-[#00264D] whitespace-nowrap">
                Deposit
              </th>
              <th className="py-3 px-4 text-right font-bold text-[#00264D] whitespace-nowrap">
                Withdrawal
              </th>
              <th className="py-3 px-4 text-right font-bold text-[#00264D] whitespace-nowrap">
                Balance
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef4fa]">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-12 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Loader2
                      size={22}
                      className="animate-spin text-[#1560bd]"
                    />
                    <span className="text-sm text-[#7a9bb5]">
                      Loading statement...
                    </span>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <FileText className="h-8 w-8 text-[#c5d5e5]" />
                    <p className="text-sm font-medium text-[#00264D]">
                      No entries found
                    </p>
                    <p className="text-xs text-[#7a9bb5]">
                      Enter an account number and search.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-[#f8fbff] transition-colors"
                >
                  <td className="py-3 px-4 text-[#00264D] font-semibold whitespace-nowrap">
                    {row.date || "—"}
                  </td>
                  <td className="py-3 px-4 text-[#00264D] font-medium">
                    {row.particulars || "—"}
                  </td>
                  <td className="py-3 px-4 text-right text-emerald-700 font-semibold whitespace-nowrap">
                    {formatAmount(row.deposit) === "—"
                      ? "—"
                      : `₹ ${row.deposit}`}
                  </td>
                  <td className="py-3 px-4 text-right text-rose-700 font-semibold whitespace-nowrap">
                    {formatAmount(row.withdrawal) === "—"
                      ? "—"
                      : `₹ ${row.withdrawal}`}
                  </td>
                  <td className="py-3 px-4 text-right text-[#00264D] font-black whitespace-nowrap">
                    ₹ {formatAmount(row.balance)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {showTotal && (
            <tfoot>
              <tr className="bg-[#fecdd3] border-t-2 border-[#fda4af]">
                <td
                  colSpan={2}
                  className="py-3 px-4 text-left font-black text-[#00264D] uppercase tracking-wide"
                >
                  Total Balance
                </td>
                <td className="py-3 px-4 text-right text-emerald-800 font-bold whitespace-nowrap">
                  ₹ {formatCurrency(totalDeposit)}
                </td>
                <td className="py-3 px-4 text-right text-rose-800 font-bold whitespace-nowrap">
                  ₹ {formatCurrency(totalWithdrawal)}
                </td>
                <td className="py-3 px-4 text-right text-[#00264D] font-black whitespace-nowrap">
                  ₹ {formatCurrency(totalBalance)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
};

export default AccountStatementTable;
