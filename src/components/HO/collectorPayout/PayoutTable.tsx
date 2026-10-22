// ─── PayoutTable.tsx ─────────────────────────────────────────────────────────
// Renders the Collector Payout table with:
//   • Desktop: sortable <table> (md and above)
//   • Mobile:  card list        (below md)
// ─────────────────────────────────────────────────────────────────────────────

import { ArrowUpDown, Eye, Send, Loader2, Wallet, SearchX } from "lucide-react";
import { useState } from "react";
import DeleteActionButton from "@/src/common/DeleteActionButton";

// ── Props ─────────────────────────────────────────────────────────────────────
interface PayoutTableProps {
  rows: any[];
  page: number;
  PAGE_SIZE: number;
  sortKey: string;
  sortDir: "asc" | "desc";
  onSort: (key: string) => void;
  onViewVoucher: (row: any) => void | Promise<void>;
  onPostVoucher: (row: any) => void;
  onDelete: (row: any) => void;
  search: string;
}

// ── Column definitions ────────────────────────────────────────────────────────
const COLUMNS = [
  { label: "Sl", key: null, cls: "w-10 pl-6" },
  { label: "Collector Name", key: "Name", cls: "min-w-[180px]" },
  { label: "Collector Code", key: "Agent_Code", cls: "min-w-[130px]" },
  { label: "Rank", key: "Agent_Rank", cls: "min-w-[100px]" },
  { label: "Payout For", key: "Payout_Desc", cls: "min-w-[130px]" },
  { label: "Amount", key: "Tot_Comm", cls: "min-w-[120px] text-right" },
  { label: "Action", key: null, cls: "pr-6 min-w-[120px] text-center" },
];

// ── Avatar ────────────────────────────────────────────────────────────────────
const CollectorAvatar = ({ name }: { name?: string }) => {
  const letters = name
    ? name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join("")
    : "?";
  return (
    <div
      className="h-8 w-8 rounded-2xl flex-shrink-0 flex items-center justify-center text-[13px] font-bold text-white select-none"
      style={{
        background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
        boxShadow: "0 2px 8px rgba(99,102,241,0.35)",
      }}
    >
      {letters}
    </div>
  );
};

// ── Action Buttons ────────────────────────────────────────────────────────────
const ViewVoucherBtn = ({ onClick, isLoading }: { onClick: () => void; isLoading?: boolean }) => (
  <button
    onClick={onClick}
    disabled={isLoading}
    title="View Voucher"
    className="
      inline-flex items-center justify-center
      w-8 h-8 rounded-lg border text-[11.5px] font-semibold cursor-pointer
      bg-blue-50 text-blue-600 border-blue-200
      hover:bg-blue-100 hover:shadow-sm hover:-translate-y-px
      active:translate-y-0 transition-all duration-100
      disabled:opacity-50 disabled:cursor-not-allowed
    "
  >
    {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />}
  </button>
);

const PostVoucherBtn = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    title="Post Voucher"
    className="
      inline-flex items-center justify-center
      w-8 h-8 rounded-lg border text-[11.5px] font-semibold cursor-pointer
      bg-emerald-50 text-emerald-600 border-emerald-200
      hover:bg-emerald-100 hover:shadow-sm hover:-translate-y-px
      active:translate-y-0 transition-all duration-100
    "
  >
    <Send className="h-3.5 w-3.5" />
  </button>
);

// ── Empty state ───────────────────────────────────────────────────────────────
const EmptyState = ({ search }: { search: string }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-2.5 text-slate-400">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
      {search ? (
        <SearchX className="h-5 w-5" strokeWidth={2} />
      ) : (
        <Wallet className="h-5 w-5" strokeWidth={2} />
      )}
    </div>
    <p className="text-sm font-medium text-slate-500">
      {search
        ? "No collectors match your search."
        : "No payout records found."}
    </p>
  </div>
);

// ── Format Amount ─────────────────────────────────────────────────────────────
const fmtAmount = (val: any) => {
  if (val === null || val === undefined) return "—";
  const num = parseFloat(val);
  if (isNaN(num)) return "—";
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// Main export
// ─────────────────────────────────────────────────────────────────────────────
const PayoutTable = ({
  rows,
  page,
  PAGE_SIZE,
  sortKey,
  sortDir,
  onSort,
  onViewVoucher,
  onPostVoucher,
  onDelete,
  search,
}: PayoutTableProps) => {
  const [loadingViewId, setLoadingViewId] = useState<string | number | null>(null);

  const handleViewClick = async (row: any, i: number) => {
    const id = row.Pay_Id ?? row.Agent_Id ?? i;
    setLoadingViewId(id);
    try {
      await Promise.resolve(onViewVoucher(row));
    } finally {
      setLoadingViewId(null);
    }
  };

  const SortIcon = ({ k }: { k: string }) => (
    <ArrowUpDown
      className={`ml-1 h-3 w-3 flex-shrink-0 transition-opacity ${
        sortKey === k ? "opacity-100 text-amber-500" : "opacity-25"
      }`}
    />
  );

  // ── Desktop Table ──────────────────────────────────────────────────────────
  const DesktopTable = () => (
    <div className="hidden md:block overflow-x-auto w-full">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-slate-50/80 border-b border-slate-100">
            {COLUMNS.map(({ label, key, cls }) => (
              <th
                key={label}
                onClick={() => key && onSort(key)}
                className={`
                  py-3 px-3 text-[10px] font-bold uppercase
                  tracking-widest text-slate-400 whitespace-nowrap select-none
                  ${key ? "cursor-pointer hover:text-slate-600 transition-colors" : ""}
                  ${cls.includes("text-center") ? "text-center" : cls.includes("text-right") ? "text-right" : "text-left"}
                `}
              >
                <span className="inline-flex items-center">
                  {label}
                  {key && <SortIcon k={key} />}
                </span>
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-50">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={7}>
                <EmptyState search={search} />
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr
                key={row.Pay_Id ?? i}
                className="group hover:bg-amber-50/50 transition-colors duration-150"
                style={{ borderLeft: "3px solid transparent" }}
                onMouseEnter={(e) =>
                  ((e.currentTarget as HTMLElement).style.borderLeftColor =
                    "#f59e0b")
                }
                onMouseLeave={(e) =>
                  ((e.currentTarget as HTMLElement).style.borderLeftColor =
                    "transparent")
                }
              >
                {/* Sl */}
                <td className="py-3.5 px-3 pl-6">
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    {(page - 1) * PAGE_SIZE + i + 1}
                  </span>
                </td>

                {/* Collector Name */}
                <td className="py-3.5 px-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CollectorAvatar name={row.Name} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate max-w-[160px]">
                        {row.Name ?? "—"}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Collector Code */}
                <td className="py-3.5 px-3">
                  <span className="font-mono text-xs font-bold text-amber-600 whitespace-nowrap bg-amber-50 px-2 py-0.5 rounded-md">
                    {row.Agent_Code ?? "—"}
                  </span>
                </td>

                {/* Rank */}
                <td className="py-3.5 px-3">
                  <span className="text-xs text-slate-600 whitespace-nowrap">
                    {row.Agent_Rank ?? "—"}
                  </span>
                </td>

                {/* Payout For */}
                <td className="py-3.5 px-3">
                  <span className="text-xs text-slate-600 whitespace-nowrap">
                    {row.Payout_Desc ?? "—"}
                  </span>
                </td>

                {/* Amount */}
                <td className="py-3.5 px-3 text-right">
                  <span className="font-mono text-xs font-bold text-emerald-700 whitespace-nowrap">
                    ₹{fmtAmount(row.Tot_Comm)}
                  </span>
                </td>

                {/* Action */}
                <td className="py-3.5 px-3 pr-6">
                  <div className="flex items-center justify-center gap-2">
                    <ViewVoucherBtn
                      isLoading={loadingViewId === (row.Pay_Id ?? row.Agent_Id ?? i)}
                      onClick={() => handleViewClick(row, i)}
                    />
                    <PostVoucherBtn onClick={() => onPostVoucher(row)} />
                    <DeleteActionButton
                      disabled={row.Pay_Id == null}
                      onClick={() => onDelete(row)}
                    />
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  // ── Mobile Cards ───────────────────────────────────────────────────────────
  const MobileCards = () => {
    if (rows.length === 0) return <EmptyState search={search} />;

    const META = (row: any) => [
      { label: "Code", val: row.Agent_Code, mono: true, accent: true },
      { label: "Rank", val: row.Agent_Rank, mono: false, accent: false },
      { label: "Payout For", val: row.Payout_Desc, mono: false, accent: false },
      {
        label: "Amount",
        val: row.Tot_Comm ? `₹${fmtAmount(row.Tot_Comm)}` : undefined,
        mono: true,
        accent: false,
      },
    ];

    return (
      <div className="flex flex-col gap-3 p-3">
        {rows.map((row, i) => (
          <div
            key={row.Pay_Id ?? i}
            className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
            style={{
              animation: "fadeUp 220ms ease both",
              animationDelay: `${i * 30}ms`,
            }}
          >
            {/* Top row: avatar + name */}
            <div className="flex items-start gap-3 mb-3">
              <CollectorAvatar name={row.Name} />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-800 text-sm leading-tight truncate">
                  {row.Name ?? "—"}
                </p>
              </div>
            </div>

            {/* Meta grid */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-3">
              {META(row).map(({ label, val, mono, accent }) =>
                val ? (
                  <div key={label}>
                    <p className="text-[9px] text-slate-400 uppercase tracking-widest font-bold mb-0.5">
                      {label}
                    </p>
                    <p
                      className={`text-xs font-semibold truncate
                        ${mono ? "font-mono" : ""}
                        ${accent ? "text-amber-600" : "text-slate-700"}
                      `}
                    >
                      {val}
                    </p>
                  </div>
                ) : null,
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => handleViewClick(row, i)}
                disabled={loadingViewId === (row.Pay_Id ?? row.Agent_Id ?? i)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11.5px] font-semibold cursor-pointer bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100 transition-all duration-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loadingViewId === (row.Pay_Id ?? row.Agent_Id ?? i) ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Eye className="h-3 w-3" />
                )}
                View Voucher
              </button>
              <button
                onClick={() => onPostVoucher(row)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11.5px] font-semibold cursor-pointer bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100 transition-all duration-100"
              >
                <Send className="h-3 w-3" />
                Post Voucher
              </button>
              <DeleteActionButton
                showLabel
                disabled={row.Pay_Id == null}
                onClick={() => onDelete(row)}
              />
            </div>
          </div>
        ))}

        <style>{`
          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(8px); }
            to   { opacity: 1; transform: translateY(0); }
          }
        `}</style>
      </div>
    );
  };

  // ── Render both; CSS controls visibility ──────────────────────────────────
  return (
    <>
      <DesktopTable />
      <div className="block md:hidden">
        <MobileCards />
      </div>
    </>
  );
};

export default PayoutTable;
