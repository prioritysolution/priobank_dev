// ─── MembersTable.tsx ────────────────────────────────────────────────────────
// Single component that renders:
//   • Desktop: sortable <table> (md and above)
//   • Mobile:  card list        (below md)
// ─────────────────────────────────────────────────────────────────────────────

import {
  MemberRow,
  fmt,
  initials,
  avatarBg,
} from "@/src/container/members/approvedList/approvedListTypes";

// Receipt data interface
interface ReceiptRow {
  Receipt_Id: number;
  Type_Cd: number;
  Type_Id: number;
  Rec_Date: string;
  Pay_For: string;
  Recpt_Amount: string;
  Pay_Mode: string;
  Ref_TNo: string | null;
  Details: string;
  Branch_Name?: string;
}
import { ArrowUpDown, Receipt, SearchX } from "lucide-react";
import DeleteActionButton from "@/src/common/DeleteActionButton";
// import { MemberRow, fmt, initials, avatarBg } from "./memberTypes";

// ── Props ─────────────────────────────────────────────────────────────────────
interface MembersTableProps {
  rows: ReceiptRow[];
  page: number;
  PAGE_SIZE: number;
  sortKey: string;
  sortDir: "asc" | "desc";
  onSort: (key: string) => void;
  onUpdate: (row: ReceiptRow) => void;
  onPrint: (row: ReceiptRow) => void;
  onDelete: (row: ReceiptRow) => void;
  // onApprove: (row: ReceiptRow) => void;
  search: string;
}

const MemberAvatar = ({ name }: { name?: string }) => {
  const initials = name
    ? name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join("")
    : "?";
  return (
    <div
      className="h-8 w-8 rounded-2xl shrink-0 flex items-center justify-center text-[13px] font-bold text-white select-none"
      style={{
        background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
        boxShadow: "0 2px 8px rgba(99,102,241,0.35)",
      }}
    >
      {initials}
    </div>
  );
};

// ── Column definitions ────────────────────────────────────────────────────────
const COLUMNS = [
  { label: "SI", key: null, cls: "w-10 pl-6" },
  { label: "Date", key: "Rec_Date", cls: "min-w-[100px]" },
  { label: "Payment For", key: "Pay_For", cls: "min-w-[150px]" },
  { label: "Amount", key: "Recpt_Amount", cls: "min-w-[120px] text-center" },
  { label: "Payment Method", key: "Pay_Mode", cls: "min-w-[120px]" },
  { label: "Payment Details", key: "Ref_TNo", cls: "min-w-[150px]" },
  { label: "Paid By", key: null, cls: "min-w-[180px]" },
  { label: "Branch", key: null, cls: "pr-6 min-w-[130px]" },
  { label: "Actions", key: null, cls: "w-20 text-center" },
];

// ── Shared sub-elements ───────────────────────────────────────────────────────
const PendingBadge = () => (
  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold whitespace-nowrap">
    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
    Approved
  </span>
);

// Helper function to parse Details JSON and extract member info
const parseDetails = (details: string) => {
  try {
    const parsed = JSON.parse(details);
    return Array.isArray(parsed) ? parsed[0] : parsed;
  } catch {
    return null;
  }
};

// ── Empty state ───────────────────────────────────────────────────────────────
const EmptyState = ({ search }: { search: string }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-2.5 text-slate-400">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
      {search ? (
        <SearchX className="h-5 w-5" strokeWidth={2} />
      ) : (
        <Receipt className="h-5 w-5" strokeWidth={2} />
      )}
    </div>
    <p className="text-sm font-medium text-slate-500">
      {search ? "No receipts match your search." : "No receipts found."}
    </p>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Main export
// ─────────────────────────────────────────────────────────────────────────────
const MembersTable = ({
  rows,
  page,
  PAGE_SIZE,
  sortKey,
  sortDir,
  onSort,
  onUpdate,
  onPrint,
  onDelete,
  // onApprove,
  search,
}: MembersTableProps) => {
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
              <td colSpan={9}>
                <EmptyState search={search} />
              </td>
            </tr>
          ) : (
            rows.map((row, i) => {
              const details = parseDetails(row.Details);
              return (
                <tr
                  key={row.Receipt_Id ?? i}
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

                  {/* Date */}
                  <td className="py-3.5 px-3">
                    <span className="font-mono text-xs text-slate-500 whitespace-nowrap">
                      {fmt(row.Rec_Date)}
                    </span>
                  </td>

                  {/* Payment For */}
                  <td className="py-3.5 px-3">
                    <span className="text-xs text-slate-800 whitespace-nowrap">
                      {row.Pay_For ?? "—"}
                    </span>
                  </td>

                  {/* Amount */}
                  <td className="py-3.5 px-3">
                    <span className="font-mono text-xs font-bold text-emerald-600 whitespace-nowrap bg-emerald-50 px-2 py-0.5 rounded-md">
                      ₹{row.Recpt_Amount ?? "0"}
                    </span>
                  </td>

                  {/* Payment Method */}
                  <td className="py-3.5 px-3">
                    <span className="text-xs text-slate-600 whitespace-nowrap">
                      {row.Pay_Mode ?? "—"}
                    </span>
                  </td>

                  {/* Payment Details */}
                  {/* <td className="py-3.5 px-3">
                    <span className="font-mono text-xs text-slate-600 whitespace-nowrap">
                      {row.Ref_TNo ?? "—"}
                    </span>
                  </td> */}

                  <td className="py-3.5 px-3">
                    <span className="text-xs font-semibold">
                      {details?.Title || ""}
                    </span>
                    {details?.Title?.includes("Id Details") ? (
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 truncate">
                          {details.Code ?? "—"}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {details.Name ?? "—"}
                        </p>
                      </div>
                    ) : details?.Policy_No ? (
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 truncate">
                          {details.Policy_No ?? "—"}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {details.Plan_Name ?? "—"}
                        </p>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 whitespace-nowrap">
                        —
                      </span>
                    )}
                  </td>

                  {/* Paid By */}
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {details && (
                        <>
                          <MemberAvatar name={details.Name} />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-800 truncate max-w-40">
                              {details.Name ?? "—"}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate max-w-40">
                              {details.Code ?? "—"}
                            </p>
                          </div>
                        </>
                      )}
                      {!details && (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </div>
                  </td>

                  {/* Branch */}
                  <td className="py-3.5 px-3">
                    <span className="text-xs text-slate-600 whitespace-nowrap">
                      {/* You can add branch info here if available in the data */}
                      {row?.Branch_Name ?? "—"}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => onPrint(row)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 text-[11px] font-medium rounded-md border border-blue-200 transition-colors duration-150"
                        title="Print Receipt"
                      >
                        <svg
                          className="w-3 h-3"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                          />
                        </svg>
                        Print
                      </button>
                      <DeleteActionButton onClick={() => onDelete(row)} />
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );

  // ── Mobile Cards ───────────────────────────────────────────────────────────
  const MobileCards = () => {
    if (rows.length === 0) return <EmptyState search={search} />;

    const META = (row: ReceiptRow) => {
      const details = parseDetails(row.Details);
      return [
        {
          label: "Receipt ID",
          val: row.Receipt_Id.toString(),
          mono: true,
          accent: true,
        },
        { label: "Date", val: fmt(row.Rec_Date), mono: true, accent: false },
        { label: "Payment For", val: row.Pay_For, mono: false, accent: false },
        {
          label: "Amount",
          val: `₹${row.Recpt_Amount}`,
          mono: true,
          accent: true,
        },
        {
          label: "Payment Method",
          val: row.Pay_Mode,
          mono: false,
          accent: false,
        },
        {
          label: "Ref No",
          val: row.Ref_TNo ?? undefined,
          mono: true,
          accent: false,
        },
        {
          label: "Paid By",
          val: details?.Name ?? undefined,
          mono: false,
          accent: false,
        },
        {
          label: "Member Code",
          val: details?.Code ?? undefined,
          mono: true,
          accent: false,
        },
        {
          label: "Branch",
          val: row?.Branch_Name ?? undefined,
          mono: false,
          accent: false,
        },
      ];
    };

    return (
      <div className="flex flex-col gap-3 p-3">
        {rows.map((row, i) => {
          const details = parseDetails(row.Details);
          return (
            <div
              key={row.Receipt_Id ?? i}
              className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
              style={{
                animation: "fadeUp 220ms ease both",
                animationDelay: `${i * 30}ms`,
              }}
            >
              {/* Top row: avatar + name + badge */}
              <div className="flex items-start gap-3 mb-3">
                {details && (
                  <div
                    className={`h-10 w-10 rounded-full shrink-0 flex items-center justify-center text-sm font-bold ${avatarBg(details.Name ?? "")}`}
                  >
                    {initials(details.Name ?? "")}
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-800 text-sm leading-tight truncate">
                    {details?.Name ?? "Unknown"}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {row.Pay_For} • ₹{row.Recpt_Amount}
                  </p>
                </div>

                <PendingBadge />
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

              {/* Print button for mobile */}
              <div className="flex justify-end gap-2">
                <DeleteActionButton showLabel onClick={() => onDelete(row)} />
                <button
                  onClick={() => onPrint(row)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 text-[11px] font-medium rounded-md border border-blue-200 transition-colors duration-150"
                  title="Print Receipt"
                >
                  <svg
                    className="w-3 h-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                    />
                  </svg>
                  Print Receipt
                </button>
              </div>
            </div>
          );
        })}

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

export default MembersTable;
