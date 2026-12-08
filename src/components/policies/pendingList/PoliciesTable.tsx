// ─── PoliciesTable.tsx ────────────────────────────────────────────────────────
// Single component that renders:
//   • Desktop: sortable <table> (md and above)
//   • Mobile:  card list        (below md)
// ─────────────────────────────────────────────────────────────────────────────

import {
  ArrowUpDown,
  Eye,
  FileText,
  Clock,
  Pencil,
  Printer,
  CheckCircle2,
  SearchX,
} from "lucide-react";
import { useState } from "react";
import PolicyApproveRejectDialog from "./PolicyApproveRejectDialog";
import PolicyUpdateDialog from "./PolicyUpdateDialog";
import DeleteActionButton from "@/src/common/DeleteActionButton";
import AdminOnly from "@/src/common/AdminOnly";

// ── Props ─────────────────────────────────────────────────────────────────────
interface PoliciesTableProps {
  rows: any[];
  page: number;
  PAGE_SIZE: number;
  sortKey: string;
  sortDir: "asc" | "desc";
  onSort: (key: string) => void;
  search: string;
  onApproveReject: (data: {
    policyId: number;
    operationMode: "Approved" | "Rejected";
    remarks?: string;
  }) => void;
  onUpdate: (data: any) => void;
  onDelete: (row: any) => void;
  loading: boolean;
  loadingUpdate: boolean;
}

const PolicyAvatar = ({ name }: { name?: string }) => {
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
        background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
        boxShadow: "0 2px 8px rgba(245,158,11,0.35)",
      }}
    >
      {initials}
    </div>
  );
};

// ── Column definitions ────────────────────────────────────────────────────────
const COLUMNS = [
  { label: "Sl", key: null, cls: "w-10 pl-6" },
  { label: "Policy Date", key: "Policy_Date", cls: "min-w-[100px]" },
  { label: "Type", key: "Type_Name", cls: "min-w-[120px]" },
  { label: "Plan", key: "Plan_Name", cls: "min-w-[120px]" },
  { label: "Policy No", key: "Policy_No", cls: "min-w-[120px]" },
  { label: "Member Name", key: "Name", cls: "min-w-[180px]" },
  { label: "Amount", key: "Policy_Amount", cls: "min-w-[100px]" },
  { label: "Collector Name", key: "Ref_Name", cls: "min-w-[150px]" },
  { label: "Branch", key: "Branch_Name", cls: "min-w-[120px]" },
  // { label: "Status", key: null, cls: "min-w-[90px]" },
  { label: "Action", key: null, cls: "pr-6 min-w-[120px] text-center" },
];

// ── Shared sub-elements ───────────────────────────────────────────────────────
const PendingBadge = () => (
  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-semibold whitespace-nowrap">
    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
    Pending
  </span>
);

const UpdateBtn = (props: { onClick: () => void }) => (
  <AdminOnly>
    <UpdateBtnBase {...props} />
  </AdminOnly>
);

const UpdateBtnBase = ({ onClick }: { onClick: () => void }) => (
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
    <Pencil className="h-3 w-3" />
    <span className="md:hidden">Update</span>
  </button>
);

const ApproveBtn = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    className="
      inline-flex items-center justify-center gap-1.5
      px-3 py-1.5 rounded-lg border text-[11.5px] font-semibold cursor-pointer whitespace-nowrap
      bg-amber-50 text-amber-600 border-amber-200
      hover:bg-amber-100 hover:shadow-sm hover:-translate-y-px
      active:translate-y-0 transition-all duration-100
    "
  >
    <CheckCircle2 className="h-3 w-3" />
    <span className="md:hidden">Approve</span>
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
      {search ? "No policies match your search." : "No pending policies found."}
    </p>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Main export
// ─────────────────────────────────────────────────────────────────────────────
const PoliciesTable = ({
  rows,
  page,
  PAGE_SIZE,
  sortKey,
  sortDir,
  onSort,
  search,
  onApproveReject,
  onUpdate,
  onDelete,
  loading,
  loadingUpdate,
}: PoliciesTableProps) => {
  const [selectedPolicy, setSelectedPolicy] = useState<any | null>(null);
  const [updatePolicy, setUpdatePolicy] = useState<any | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false);
  const SortIcon = ({ k }: { k: string }) => (
    <ArrowUpDown
      className={`ml-1 h-3 w-3 shrink-0 transition-opacity ${
        sortKey === k ? "opacity-100 text-amber-500" : "opacity-25"
      }`}
    />
  );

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

  const handleOpenApproveDialog = (policy: any) => {
    setSelectedPolicy(policy);
    setDialogOpen(true);
  };

  const handleOpenUpdateDialog = (policy: any) => {
    setUpdatePolicy(policy);
    setUpdateDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedPolicy(null);
  };

  const handleCloseUpdateDialog = () => {
    setUpdateDialogOpen(false);
    setUpdatePolicy(null);
  };

  const handleApproveReject = (data: {
    policyId: number;
    operationMode: "Approved" | "Rejected";
    remarks?: string;
  }) => {
    onApproveReject(data);
    handleCloseDialog();
  };

  const handleUpdate = (data: any) => {
    onUpdate(data);
    handleCloseUpdateDialog();
  };

  const formatCurrency = (amount: string | number) => {
    if (!amount) return "—";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(Number(amount));
  };

  const cardMeta = (row: any) => [
    { label: "Policy No", val: row.Policy_No, mono: true },
    { label: "Policy Date", val: formatDate(row.Policy_Date), mono: true },
    { label: "Type", val: row.Type_Name, mono: false },
    { label: "Plan", val: row.Plan_Name, mono: false },
    { label: "Amount", val: formatCurrency(row.Policy_Amount), mono: true },
    {
      label: "Mat. Amount",
      val: formatCurrency(row.Maturity_Amount),
      mono: true,
    },
    { label: "Collector", val: row.Ref_Name, mono: false },
    { label: "Branch", val: row.Branch_Name, mono: false },
  ];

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
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="divide-y divide-slate-50">
                {Array.from({ length: 11 }).map((_, j) => (
                  <td key={j} className="py-3.5 px-3">
                    <div
                      style={{
                        height: 12,
                        background: "#f1f5f9",
                        borderRadius: 4,
                        animation: "pulse 1.5s ease-in-out infinite",
                      }}
                    />
                  </td>
                ))}
              </tr>
            ))
          ) : !rows || rows.length === 0 ? (
            <tr>
              <td colSpan={11}>
                <EmptyState search={search} />
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr
                key={`pending-${row.Policy_Id ?? "row"}-${i}`}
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

                {/* Policy Date */}
                <td className="py-3.5 px-3">
                  <span className="font-mono text-xs text-slate-500 whitespace-nowrap">
                    Policy Dt.: {formatDate(row.Policy_Date)}
                  </span>
                  {row.Maturity_Date && (
                    <p className="text-[11px] text-slate-400 truncate max-w-40">
                      Maturity Dt.: {formatDate(row.Maturity_Date)}
                    </p>
                  )}
                </td>

                {/* Type */}
                <td className="py-3.5 px-3">
                  <div className="max-w-20" title={row.Type_Name ?? "—"}>
                    <span className="text-xs text-slate-600 truncate block">
                      {row.Type_Name ?? "—"}
                    </span>
                  </div>
                </td>

                {/* Plan */}
                <td className="py-3.5 px-3">
                  <div className="max-w-32" title={row.Plan_Name ?? "—"}>
                    <span className="text-xs text-slate-600 truncate block">
                      {row.Plan_Name ?? "—"}
                    </span>
                  </div>
                </td>

                {/* Policy No */}
                <td className="py-3.5 px-3">
                  <span className="font-mono text-xs text-slate-500 whitespace-nowrap">
                    {row.Policy_No ?? "—"}
                  </span>
                  {row.Certificate_No && (
                    <p className="text-[11px] text-slate-400 truncate max-w-40">
                      {row.Certificate_No
                        ? `Cert. No.: ${row.Certificate_No}`
                        : ""}
                    </p>
                  )}
                </td>

                {/* Member Name */}
                <td className="py-3.5 px-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PolicyAvatar name={row.Name} />
                    <div className="min-w-0 shrink-0">
                      <p className="text-[12px] font-semibold text-slate-800 truncate max-w-40">
                        {row.Name ?? "—"}
                      </p>
                      {row.Member_Code && (
                        <p className="text-[11px] text-slate-400 truncate max-w-40">
                          {row.Member_Code} | {row.Mobile}
                        </p>
                      )}
                    </div>
                  </div>
                </td>

                {/* Amount */}
                <td className="py-3.5 px-3">
                  <span className="font-mono text-xs font-semibold text-green-600 whitespace-nowrap">
                    Pol. Amt.: {formatCurrency(row.Policy_Amount)}
                  </span>
                  {row.Maturity_Amount && (
                    <p className="text-[11px] text-slate-400 truncate max-w-40">
                      Mat. Amt.: {formatCurrency(row.Maturity_Amount)}
                    </p>
                  )}
                </td>

                {/* Collector Name */}
                <td className="py-3.5 px-3">
                  <span className="text-xs text-slate-600 whitespace-nowrap">
                    {row.Ref_Name ?? "—"}
                  </span>
                  {row.Ref_Code && (
                    <p className="text-[11px] text-slate-400 truncate max-w-40">
                      {row.Ref_Code}
                    </p>
                  )}
                </td>

                {/* Branch */}
                <td className="py-3.5 px-3">
                  <span className="text-xs text-slate-600 whitespace-nowrap">
                    {row.Branch_Name ?? "—"}
                  </span>
                  {row.Branch_Code && (
                    <p className="text-[11px] text-slate-400 truncate max-w-40">
                      {row.Branch_Code}
                    </p>
                  )}
                </td>

                {/* Status */}
                {/* <td className="py-3.5 px-3">
                  <PendingBadge />
                </td> */}

                {/* Action */}
                <td className="py-3.5 px-3 pr-6">
                  <div className="flex items-center gap-2">
                    <UpdateBtn onClick={() => handleOpenUpdateDialog(row)} />
                    {/* <ApproveBtn onClick={() => handleOpenApproveDialog(row)} /> */}
                    <DeleteActionButton onClick={() => onDelete(row)} />
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  const MobileCards = () => {
    if (loading) {
      return (
        <div className="flex flex-col gap-3 p-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm"
            >
              <div className="flex items-start gap-3 mb-3">
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    background: "#f1f5f9",
                    animation: "pulse 1.5s ease-in-out infinite",
                  }}
                />
                <div className="flex-1 min-w-0">
                  <div
                    style={{
                      height: 13,
                      width: "60%",
                      background: "#f1f5f9",
                      borderRadius: 4,
                      marginBottom: 2,
                      animation: "pulse 1.5s ease-in-out infinite",
                    }}
                  />
                  <div
                    style={{
                      height: 11,
                      width: "40%",
                      background: "#f1f5f9",
                      borderRadius: 4,
                      animation: "pulse 1.5s ease-in-out infinite",
                    }}
                  />
                </div>
                <div
                  style={{
                    height: 20,
                    width: 60,
                    background: "#f1f5f9",
                    borderRadius: 99,
                    animation: "pulse 1.5s ease-in-out infinite",
                  }}
                />
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 mb-3">
                {Array.from({ length: 4 }).map((_, j) => (
                  <div key={j}>
                    <div
                      style={{
                        height: 9.5,
                        width: "70%",
                        background: "#f1f5f9",
                        borderRadius: 4,
                        marginBottom: 2,
                        animation: "pulse 1.5s ease-in-out infinite",
                      }}
                    />
                    <div
                      style={{
                        height: 12,
                        width: "90%",
                        background: "#f1f5f9",
                        borderRadius: 4,
                        animation: "pulse 1.5s ease-in-out infinite",
                      }}
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <div
                  style={{
                    height: 32,
                    flex: 1,
                    background: "#f1f5f9",
                    borderRadius: 8,
                    animation: "pulse 1.5s ease-in-out infinite",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (!rows || rows.length === 0) return <EmptyState search={search} />;

    return (
      <div className="flex flex-col gap-3 p-3">
        <style>{`
          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(8px); }
            to   { opacity: 1; transform: translateY(0); }
          }
        `}</style>

        {rows.map((row, i) => (
          <div
            key={`pending-card-${row.Policy_Id ?? "row"}-${i}`}
            className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm"
            style={{
              animation: "fadeUp 220ms ease both",
              animationDelay: `${i * 30}ms`,
            }}
          >
            {/* Header: avatar + name + badge */}
            <div className="flex items-start gap-3 mb-3">
              <PolicyAvatar name={row.Name} />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-800 text-[13px] leading-tight truncate">
                  {row.Name ?? "—"}
                </p>
                {row.Member_Code && (
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5 truncate">
                    {row.Member_Code}
                  </p>
                )}
              </div>
              <PendingBadge />
            </div>

            {/* Meta grid */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 mb-3">
              {cardMeta(row).map(({ label, val, mono }) =>
                val && val !== "—" ? (
                  <div key={label}>
                    <p className="text-[9.5px] text-slate-400 uppercase tracking-widest font-bold mb-0.5">
                      {label}
                    </p>
                    <p
                      className={`text-[12px] font-semibold text-slate-700 truncate ${
                        mono ? "font-mono" : ""
                      }`}
                    >
                      {val}
                    </p>
                  </div>
                ) : null,
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-3 border-t border-slate-100">
              <div className="flex-1">
                <UpdateBtn onClick={() => handleOpenUpdateDialog(row)} />
              </div>
              <DeleteActionButton showLabel onClick={() => onDelete(row)} />
              {/* <div className="flex-1">
                <ApproveBtn onClick={() => handleOpenApproveDialog(row)} />
              </div> */}
            </div>
          </div>
        ))}
      </div>
    );
  };

  // ── Render both; CSS controls visibility ──────────────────────────────────
  return (
    <>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }
      `}</style>
      <div className="relative">
        {/* Loader Overlay - Temporarily disabled for testing */}
        {/* {loading && (
          <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="animate-spin rounded-full h-10 w-10 border-3 border-slate-200 border-t-amber-500"></div>
              <p className="text-sm text-slate-700 font-semibold">
                Loading policies...
              </p>
            </div>
          </div>
        )} */}

        <DesktopTable />
        <div className="block md:hidden">
          <MobileCards />
        </div>
      </div>
      <PolicyApproveRejectDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        policy={selectedPolicy}
        onSubmit={handleApproveReject}
      />
      <PolicyUpdateDialog
        open={updateDialogOpen}
        onClose={handleCloseUpdateDialog}
        policy={updatePolicy}
        onSubmit={handleUpdate}
        loadingUpdate={loadingUpdate}
        allowFullEdit
      />
    </>
  );
};

export default PoliciesTable;
