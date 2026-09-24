// ─── VoucherTable.tsx ────────────────────────────────────────────────────────
// Single component that renders:
//   • Desktop: sortable <table> (md and above)
//   • Mobile:  card list        (below md)
// ─────────────────────────────────────────────────────────────────────────────

import React from "react";

import {
  ArrowUpDown,
  Eye,
  Check,
  X,
  Calendar,
  DollarSign,
  Building,
  CreditCard,
  FileText,
  SearchX,
} from "lucide-react";

// ── Voucher Type Interface ───────────────────────────────────────────────────────
export interface VoucherRow {
  Voucher_Id: number;
  Branch_Name: string;
  Branch_Code: string;
  Vou_Date: string;
  Vouch_Type: string;
  Purp_Name: string;
  Trans_Mode: string;
  Trans_No: string | null;
  Amount: string;
}

// ── Props Interface ─────────────────────────────────────────────────────────────
interface VoucherTableProps {
  rows: VoucherRow[];
  page: number;
  PAGE_SIZE: number;
  sortKey: string;
  sortDir: "asc" | "desc";
  onSort: (key: string) => void;
  onUpdate: (row: VoucherRow) => void;
  onApprove: (row: VoucherRow) => void;
  search: string;
}

// ── Column definitions ────────────────────────────────────────────────────────
const COLUMNS = [
  { label: "SI", key: null, cls: "w-10 pl-6" },
  { label: "Date", key: "Vou_Date", cls: "min-w-[100px]" },
  { label: "Type", key: "Vouch_Type", cls: "min-w-[100px]" },
  { label: "Purpose", key: "Purp_Name", cls: "min-w-[180px]" },
  { label: "Mode", key: "Trans_Mode", cls: "min-w-[100px]" },
  { label: "Amount", key: "Amount", cls: "min-w-[120px]" },
  { label: "Branch", key: "Branch_Name", cls: "min-w-[130px]" },
  { label: "Action", key: null, cls: "pr-6 min-w-[200px] text-center" },
];

// ── Shared sub-elements ───────────────────────────────────────────────────────
const PendingBadge = () => (
  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-semibold whitespace-nowrap">
    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
    Pending
  </span>
);

const ViewBtn = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    className="
      inline-flex items-center justify-center gap-1.5
      px-3 py-1.5 rounded-lg border text-[11.5px] font-semibold cursor-pointer whitespace-nowrap
      bg-blue-50 text-blue-600 border-blue-200
      hover:bg-blue-100 hover:shadow-sm hover:-translate-y-px
      active:translate-y-0 transition-all duration-100
    "
  >
    <Eye className="h-3 w-3" />
    <span className="md:hidden">View</span>
  </button>
);

const ApproveBtn = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    className="
      inline-flex items-center justify-center gap-1.5
      px-3 py-1.5 rounded-lg border text-[11.5px] font-semibold cursor-pointer whitespace-nowrap
      bg-emerald-50 text-emerald-600 border-emerald-200
      hover:bg-emerald-100 hover:shadow-sm hover:-translate-y-px
      active:translate-y-0 transition-all duration-100
    "
  >
    <Check className="h-3 w-3" />
    <span className="md:hidden">Approve</span>
  </button>
);

const RejectBtn = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    className="
      inline-flex items-center justify-center gap-1.5
      px-3 py-1.5 rounded-lg border text-[11.5px] font-semibold cursor-pointer whitespace-nowrap
      bg-red-50 text-red-600 border-red-200
      hover:bg-red-100 hover:shadow-sm hover:-translate-y-px
      active:translate-y-0 transition-all duration-100
    "
  >
    <X className="h-3 w-3" />
    <span className="md:hidden">Reject</span>
  </button>
);

// ── Empty state ───────────────────────────────────────────────────────────────
const EmptyState = ({ search }: { search: string }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-2.5 text-slate-400">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
      {search ? (
        <SearchX className="h-5 w-5" strokeWidth={2} />
      ) : (
        <FileText className="h-5 w-5" strokeWidth={2} />
      )}
    </div>
    <p className="text-sm font-medium text-slate-500">
      {search ? "No vouchers match your search." : "No vouchers found."}
    </p>
  </div>
);

// ── Utility functions ─────────────────────────────────────────────────────────
const formatDate = (dateStr: string) => {
  if (!dateStr) return "—";
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
};

const formatAmount = (amount: string) => {
  if (!amount) return "—";
  return `₹${parseFloat(amount).toFixed(2)}`;
};

// ─────────────────────────────────────────────────────────────────────────────
// Main export
// ─────────────────────────────────────────────────────────────────────────────
const VoucherTable = ({
  rows,
  page,
  PAGE_SIZE,
  sortKey,
  sortDir,
  onSort,
  onUpdate,
  onApprove,
  search,
}: VoucherTableProps) => {
  const SortIcon = ({ k }: { k: string }) => (
    <ArrowUpDown
      className={`ml-1 h-3 w-3 shrink-0 transition-opacity ${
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
                  ${cls.includes("text-center") ? "text-center" : "text-left"}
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
              <td colSpan={8}>
                <EmptyState search={search} />
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr
                key={row.Voucher_Id ?? i}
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
                {/* SI */}
                <td className="py-3.5 px-3 pl-6">
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    {(page - 1) * PAGE_SIZE + i + 1}
                  </span>
                </td>

                {/* Date */}
                <td className="py-3.5 px-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    <span className="font-mono text-xs text-slate-500 whitespace-nowrap">
                      {formatDate(row.Vou_Date)}
                    </span>
                  </div>
                </td>

                {/* Type */}
                <td className="py-3.5 px-3">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap
                    ${
                      row.Vouch_Type === "Payment"
                        ? "bg-blue-50 border border-blue-200 text-blue-700"
                        : "bg-slate-50 border border-slate-200 text-slate-700"
                    }`}
                  >
                    {row.Vouch_Type || "—"}
                  </span>
                </td>

                {/* Purpose */}
                <td className="py-3.5 px-3">
                  <span
                    className="text-xs text-slate-700 truncate max-w-45"
                    title={row.Purp_Name}
                  >
                    {row.Purp_Name || "—"}
                  </span>
                </td>

                {/* Mode */}
                <td className="py-3.5 px-3">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-slate-400" />
                    <span className="text-xs text-slate-600 whitespace-nowrap">
                      {row.Trans_Mode || "—"}
                    </span>
                  </div>
                </td>

                {/* Amount */}
                <td className="py-3.5 px-3">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    <span className="font-mono text-xs font-semibold text-green-700 whitespace-nowrap">
                      {formatAmount(row.Amount)}
                    </span>
                  </div>
                </td>

                {/* Branch */}
                <td className="py-3.5 px-3">
                  <div className="flex items-center gap-2">
                    <Building className="h-4 w-4 text-slate-400" />
                    <span className="text-xs text-slate-600 whitespace-nowrap">
                      {row.Branch_Name || "—"}
                    </span>
                  </div>
                </td>

                {/* Action */}
                <td className="py-3.5 px-3 pr-6">
                  <div className="flex items-center gap-2">
                    <ViewBtn onClick={() => onUpdate(row)} />
                    <ApproveBtn onClick={() => onApprove(row)} />
                    <RejectBtn
                      onClick={() =>
                        onApprove({ ...row, Vouch_Type: "Rejected" })
                      }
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

    const META = (row: VoucherRow) => [
      {
        label: "Date",
        val: formatDate(row.Vou_Date),
        mono: true,
        accent: false,
        icon: Calendar,
      },
      {
        label: "Type",
        val: row.Vouch_Type,
        mono: false,
        accent: true,
        icon: null,
      },
      {
        label: "Purpose",
        val: row.Purp_Name,
        mono: false,
        accent: false,
        icon: null,
      },
      {
        label: "Mode",
        val: row.Trans_Mode,
        mono: false,
        accent: false,
        icon: CreditCard,
      },
      {
        label: "Amount",
        val: formatAmount(row.Amount),
        mono: true,
        accent: true,
        icon: DollarSign,
      },
      {
        label: "Branch",
        val: row.Branch_Name,
        mono: false,
        accent: false,
        icon: Building,
      },
    ];

    return (
      <div className="flex flex-col gap-3 p-3">
        {rows.map((row, i) => (
          <div
            key={row.Voucher_Id ?? i}
            className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
            style={{
              animation: "fadeUp 220ms ease both",
              animationDelay: `${i * 30}ms`,
            }}
          >
            {/* Top row: voucher info + badge */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-800 text-sm leading-tight truncate">
                  {row.Purp_Name || "Voucher"}
                </p>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">
                  {row.Branch_Name}
                </p>
              </div>
              <PendingBadge />
            </div>

            {/* Meta grid */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-3">
              {META(row).map(({ label, val, mono, accent, icon }) =>
                val ? (
                  <div key={label}>
                    <p className="text-[9px] text-slate-400 uppercase tracking-widest font-bold mb-0.5">
                      {label}
                    </p>
                    <p
                      className={`text-xs font-semibold truncate flex items-center gap-1
                        ${mono ? "font-mono" : ""}
                        ${accent ? "text-amber-600" : "text-slate-700"}
                      `}
                    >
                      {icon &&
                        React.createElement(icon, {
                          className: "h-3 w-3 shrink-0",
                        })}
                      {val}
                    </p>
                  </div>
                ) : null,
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-3 border-t border-slate-100">
              <div className="flex-1">
                <ViewBtn onClick={() => onUpdate(row)} />
              </div>
              <div className="flex-1">
                <ApproveBtn onClick={() => onApprove(row)} />
              </div>
              <div className="flex-1">
                <RejectBtn
                  onClick={() => onApprove({ ...row, Vouch_Type: "Rejected" })}
                />
              </div>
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

export default VoucherTable;
