// // ─── PoliciesTable.tsx ────────────────────────────────────────────────────────
// // Approved Policies Table Component
// // ─────────────────────────────────────────────────────────────────────────────

import { ArrowUpDown, Eye, Pencil, FileText, SearchX } from "lucide-react";
import { useState } from "react";
import PolicyViewDialog from "./PolicyViewDialog";
import PolicyUpdateDialog from "../pendingList/PolicyUpdateDialog";
import getCookieData from "@/src/utils/getCookieData";
import { isSameMonth, isValid, parseISO } from "date-fns";
import DeleteActionButton from "@/src/common/DeleteActionButton";

// ── Policy Type Definition ─────────────────────────────────────────────────────
interface Policy {
  Policy_Id: number;
  Branch_Id?: number;
  Branch_Name?: string;
  Branch_Code?: string;
  Type_Cd?: number;
  Type_Name?: string;
  Plan_Id?: number;
  Plan_Name?: string;
  Member_Id?: number;
  Policy_No?: string;
  Certificate_No?: string;
  Collector_Id?: number;
  Policy_Amount?: string | number;
  Maturity_Amount?: string | number;
  Policy_Date?: string;
  Maturity_Date?: string;
  Member_Code?: string;
  Name?: string;
  Mobile?: string;
  Ref_Code?: string;
  Ref_Name?: string;
  Ref_Mobile?: string;
  Paid_Data?: string;
  nom_data?: any[];
  joint_data?: any[];
  Created_Date?: string;
  Is_Trans_Done?: number | string;
}

// ── Utility Functions ───────────────────────────────────────────────────────
const formatDate = (dateStr?: string) => {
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

const formatCurrency = (amount?: string | number) => {
  if (!amount) return "—";
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(num)) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};

// Is_Trans_Done comes from GetActivePolList: 1 only when the opening deposit
// is posted in both trans_receipt and trans_voucher. UpdatePolicy re-checks.
const canEditAmountAndDate = (policy?: Policy | null) => {
  if (!policy?.Policy_Date) return false;
  const policyDate = parseISO(String(policy.Policy_Date));
  if (!isValid(policyDate) || !isSameMonth(policyDate, new Date())) return false;
  return Number(policy.Is_Trans_Done) === 1;
};

// ── Props ─────────────────────────────────────────────────────────────────────
interface PoliciesTableProps {
  rows: any[];
  page: number;
  PAGE_SIZE: number;
  sortKey: string;
  sortDir: "asc" | "desc";
  onSort: (key: string) => void;
  search: string;
  onGenerateReceipt?: (paidId: number | string) => void;
  onUpdate: (data: any) => void;
  onDelete: (row: Policy) => void;
  loading?: boolean;
  loadingUpdate: boolean;
}

// const PolicyAvatar = ({ name }: { name?: string }) => {
//   const initials = name
//     ? name
//         .trim()
//         .split(/\s+/)
//         .slice(0, 2)
//         .map((n) => n[0].toUpperCase())
//         .join("")
//     : "?";
//   return (
//     <div
//       className="h-8 w-8 rounded-2xl shrink-0 flex items-center justify-center text-[13px] font-bold text-white select-none"
//       style={{
//         background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
//         boxShadow: "0 2px 8px rgba(16,185,129,0.35)",
//       }}
//     >
//       {initials}
//     </div>
//   );
// };

// // ── Column definitions ────────────────────────────────────────────────────────
// const COLUMNS = [
//   { label: "Sl", key: null, cls: "w-10 pl-6" },
//   { label: "Policy Type", key: "Type_Name", cls: "min-w-[50px]" },
//   { label: "Plan", key: "Plan_Name", cls: "min-w-[120px]" },
//   { label: "Policy Date", key: "Policy_Date", cls: "min-w-[100px]" },
//   { label: "Policy No", key: "Policy_No", cls: "min-w-[120px]" },
//   { label: "Amount", key: "Policy_Amount", cls: "min-w-[100px]" },
//   { label: "Member Name", key: "Name", cls: "min-w-[120px]" },
//   { label: "Branch", key: "Branch_Name", cls: "min-w-[120px]" },
//   { label: "Collector", key: "Ref_Name", cls: "min-w-[100px]" },
//   { label: "Action", key: null, cls: "pr-6 min-w-[120px] text-center" },
// ];

// // ── Shared sub-elements ───────────────────────────────────────────────────────
// const ApprovedBadge = () => (
//   <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold whitespace-nowrap">
//     <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
//     Approved
//   </span>
// );

// const ViewBtn = ({ onClick }: { onClick: () => void }) => (
//   <button
//     onClick={onClick}
//     className="
//       inline-flex items-center justify-center gap-1.5
//       px-3 py-1.5 rounded-lg border text-[11.5px] font-semibold cursor-pointer whitespace-nowrap
//       bg-emerald-50 text-emerald-600 border-emerald-200
//       hover:bg-emerald-100 hover:shadow-sm hover:-translate-y-px
//       active:translate-y-0 transition-all duration-100
//     "
//   >
//     <Eye className="h-3 w-3" />
//     <span className="md:hidden">View</span>
//   </button>
// );

// ── Empty state ───────────────────────────────────────────────────────────────
const EmptyState = ({ search }: { search: string }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-2.5 text-slate-400">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
      {search ? (
        <SearchX className="h-5 w-5" strokeWidth={2} />
      ) : (
        <FileText className="h-5 w-5" strokeWidth={2} />
      )}
    </div>
    <p className="text-sm font-medium text-slate-500">
      {search
        ? "No policies match your search."
        : "No approved policies found."}
    </p>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Main export
// ─────────────────────────────────────────────────────────────────────────────

const getInitials = (name?: string) =>
  name
    ? name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join("")
    : "?";

const truncate = (str: string | undefined, len: number) =>
  str ? (str.length > len ? str.slice(0, len) + "…" : str) : "—";

// ── Sub-components ────────────────────────────────────────────────────────────
const PolicyAvatar = ({ name }: { name?: string }) => (
  <div
    style={{
      width: 32,
      height: 32,
      borderRadius: 10,
      background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 11,
      fontWeight: 600,
      color: "#fff",
      flexShrink: 0,
      userSelect: "none",
    }}
  >
    {getInitials(name)}
  </div>
);

const ApprovedBadge = () => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 5,
      padding: "3px 9px",
      borderRadius: 99,
      background: "#ecfdf5",
      border: "0.5px solid #a7f3d0",
      color: "#065f46",
      fontSize: 10,
      fontWeight: 600,
      whiteSpace: "nowrap",
    }}
  >
    <span
      style={{
        width: 5,
        height: 5,
        borderRadius: "50%",
        background: "#10b981",
      }}
    />
    Approved
  </span>
);

const ViewButton = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 5,
      padding: "5px 12px",
      borderRadius: 8,
      border: "0.5px solid #a7f3d0",
      background: "#ecfdf5",
      color: "#065f46",
      fontSize: 11,
      fontWeight: 600,
      cursor: "pointer",
      whiteSpace: "nowrap",
      transition: "all 0.1s",
    }}
    onMouseEnter={(e) => {
      (e.currentTarget as HTMLElement).style.background = "#d1fae5";
      (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
    }}
    onMouseLeave={(e) => {
      (e.currentTarget as HTMLElement).style.background = "#ecfdf5";
      (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
    }}
  >
    <Eye size={11} />
    View
  </button>
);

const EditButton = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    title="Edit"
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 5,
      padding: "5px 12px",
      borderRadius: 8,
      border: "0.5px solid #bfdbfe",
      background: "#eff6ff",
      color: "#1d4ed8",
      fontSize: 11,
      fontWeight: 600,
      cursor: "pointer",
      whiteSpace: "nowrap",
      transition: "all 0.1s",
    }}
    onMouseEnter={(e) => {
      (e.currentTarget as HTMLElement).style.background = "#dbeafe";
      (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
    }}
    onMouseLeave={(e) => {
      (e.currentTarget as HTMLElement).style.background = "#eff6ff";
      (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
    }}
  >
    <Pencil size={11} />
    Edit
  </button>
);

// ── Column definitions ────────────────────────────────────────────────────────
const COLUMNS: {
  label: string;
  key: keyof Policy | null;
  minWidth?: number;
}[] = [
  { label: "Sl", key: null },
  { label: "Policy Type", key: "Type_Name", minWidth: 100 },
  { label: "Plan", key: "Plan_Name", minWidth: 120 },
  { label: "Policy Date", key: "Policy_Date", minWidth: 110 },
  { label: "Policy No", key: "Policy_No", minWidth: 120 },
  { label: "Amount", key: "Policy_Amount", minWidth: 120 },
  { label: "Member Name", key: "Name", minWidth: 160 },
  { label: "Branch", key: "Branch_Name", minWidth: 110 },
  { label: "Collector", key: "Ref_Name", minWidth: 90 },
  { label: "Action", key: null },
];

// ── Mobile Card ───────────────────────────────────────────────────────────────
const PolicyCard = ({
  row,
  index,
  onView,
  onEdit,
  onDelete,
  isAdmin,
}: {
  row: Policy;
  index: number;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  isAdmin: boolean;
}) => {
  const fields: [string, string, boolean][] = [
    ["Policy Type", row.Type_Name ?? "—", false],
    ["Plan", row.Plan_Name ?? "—", false],
    ["Policy Date", formatDate(row.Policy_Date), true],
    ["Policy No", row.Policy_No ?? "—", true],
    ["Amount", formatCurrency(row.Policy_Amount), true],
    ["Branch", row.Branch_Name ?? "—", false],
    ["Collector", row.Ref_Name ?? "—", false],
  ];

  return (
    <div
      style={{
        background: "#fff",
        border: "0.5px solid #e2e8f0",
        borderRadius: 14,
        padding: "14px 16px",
        animation: `fadeUp 220ms ease both`,
        animationDelay: `${index * 30}ms`,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 12,
        }}
      >
        <PolicyAvatar name={row.Name} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p
            style={{
              fontWeight: 600,
              fontSize: 13,
              color: "#1e293b",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {row.Name ?? "—"}
          </p>
          {row.Member_Code && (
            <p style={{ fontSize: 11, color: "#94a3b8", marginTop: 1 }}>
              {row.Member_Code} {row.Mobile && `| ${row.Mobile}`}
            </p>
          )}
        </div>
        <ApprovedBadge />
      </div>

      {/* Fields grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "8px 16px",
          marginBottom: 12,
        }}
      >
        {fields
          .filter(([, v]) => v && v !== "—")
          .map(([label, val, mono]) => (
            <div key={label}>
              <p
                style={{
                  fontSize: 9.5,
                  textTransform: "uppercase",
                  letterSpacing: "0.07em",
                  color: "#94a3b8",
                  fontWeight: 600,
                  marginBottom: 2,
                }}
              >
                {label}
              </p>
              <p
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: label === "Amount" ? "#059669" : "#334155",
                  fontVariantNumeric: mono ? "tabular-nums" : undefined,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {val}
              </p>
            </div>
          ))}
      </div>

      {/* Action */}
      <div
        style={{
          paddingTop: 10,
          borderTop: "0.5px solid #f1f5f9",
          display: "flex",
          gap: 8,
        }}
      >
        <ViewButton onClick={onView} />
        {isAdmin && <EditButton onClick={onEdit} />}
        <DeleteActionButton showLabel onClick={onDelete} />
      </div>
    </div>
  );
};

const PoliciesTable = ({
  rows,
  page,
  PAGE_SIZE,
  sortKey,
  sortDir,
  onSort,
  search,
  onGenerateReceipt,
  onUpdate,
  onDelete,
  loading,
  loadingUpdate,
}: PoliciesTableProps) => {
  const isAdmin =
    Number(getCookieData<number | string | null>("PrioBankIsAdmin")) === 1;

  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [updatePolicy, setUpdatePolicy] = useState<any | null>(null);
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false);

  console.log("PoliciesTable - rows.length:", rows.length);

  const SortIcon = ({ k }: { k: string }) => (
    <ArrowUpDown
      className={`ml-1 h-3 w-3 shrink-0 transition-opacity ${
        sortKey === k ? "opacity-100 text-emerald-500" : "opacity-25"
      }`}
    />
  );

  const handleSort = (key: string) => {
    onSort(key);
  };

  const handleView = (row: Policy) => {
    setSelectedPolicy(row);
    setIsViewDialogOpen(true);
  };

  const handleCloseViewDialog = () => {
    setIsViewDialogOpen(false);
    setSelectedPolicy(null);
  };

  const handleOpenUpdateDialog = (policy: Policy) => {
    setUpdatePolicy(policy);
    setUpdateDialogOpen(true);
  };

  const handleCloseUpdateDialog = () => {
    setUpdateDialogOpen(false);
    setUpdatePolicy(null);
  };

  const handleUpdate = (data: any) => {
    onUpdate(data);
    handleCloseUpdateDialog();
  };

  const lockAmountAndDate = !canEditAmountAndDate(updatePolicy);

  // Backend already paginates data, so `rows` array only contains the current page's items.
  // We do not need to slice `rows` based on `page` again, as doing so would result in an empty array on page > 1.
  const safePage = Math.max(1, page);
  const pageRows = rows;

  const cardMeta = (row: any) => [
    { label: "Policy Type", val: row.Type_Name, mono: false },
    { label: "Plan", val: row.Plan_Name, mono: false },
    { label: "Policy Date", val: formatDate(row.Policy_Date), mono: true },
    { label: "Policy No", val: row.Policy_No, mono: true },
    { label: "Amount", val: formatCurrency(row.Policy_Amount), mono: true },
    { label: "Member Name", val: row.Name, mono: false },
    { label: "Branch", val: row.Branch_Name, mono: false },
    { label: "Collector", val: row.Ref_Name, mono: false },
  ];

  const DesktopTable = () => (
    <div className="hidden md:block" style={{ overflowX: "auto" }}>
      <table
        style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}
      >
        <thead>
          <tr
            style={{
              background: "#f8fafc",
              borderBottom: "0.5px solid #f1f5f9",
            }}
          >
            {COLUMNS.map(({ label, key }) => (
              <th
                key={label}
                onClick={() => key && handleSort(key)}
                style={{
                  padding: "9px 10px",
                  textAlign: "left",
                  fontSize: 10,
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.07em",
                  color: sortKey === key ? "#10b981" : "#94a3b8",
                  whiteSpace: "nowrap",
                  cursor: key ? "pointer" : "default",
                  userSelect: "none",
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 3,
                  }}
                >
                  {label}
                  {key && (
                    <ArrowUpDown
                      size={10}
                      style={{ opacity: sortKey === key ? 1 : 0.3 }}
                    />
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pageRows.length === 0 ? (
            <tr>
              <td colSpan={10}>
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-20 gap-2 text-slate-400">
                    <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm">Loading policies...</span>
                  </div>
                ) : (
                  <EmptyState search={search} />
                )}
              </td>
            </tr>
          ) : (
            pageRows.map((row, i) => (
              <tr
                key={`approved-${row.Policy_Id ?? "row"}-${i}`}
                className="pol-row"
                style={{ borderBottom: "0.5px solid #f8fafc" }}
              >
                {/* Sl */}
                <td
                  style={{
                    padding: "11px 10px",
                    fontVariantNumeric: "tabular-nums",
                    color: "#94a3b8",
                    fontSize: 11,
                  }}
                >
                  {(safePage - 1) * PAGE_SIZE + i + 1}
                </td>

                {/* Policy Type */}
                <td style={{ padding: "11px 10px", color: "#475569" }}>
                  {row.Type_Name ?? "—"}
                </td>

                {/* Plan */}
                <td style={{ padding: "11px 10px", color: "#475569" }}>
                  {row.Plan_Name ?? "—"}
                </td>

                {/* Policy Date */}
                <td style={{ padding: "11px 10px" }}>
                  <span
                    style={{
                      fontVariantNumeric: "tabular-nums",
                      fontSize: 11,
                      color: "#64748b",
                    }}
                  >
                    {formatDate(row.Policy_Date)}
                  </span>
                  {row.Maturity_Date && (
                    <p style={{ fontSize: 10, color: "#94a3b8", marginTop: 1 }}>
                      Mat: {formatDate(row.Maturity_Date)}
                    </p>
                  )}
                </td>

                {/* Policy No */}
                <td style={{ padding: "11px 10px" }}>
                  <span
                    style={{
                      fontVariantNumeric: "tabular-nums",
                      fontSize: 11,
                      color: "#64748b",
                    }}
                  >
                    {row.Policy_No ?? "—"}
                  </span>
                  {row.Certificate_No && (
                    <p style={{ fontSize: 10, color: "#94a3b8", marginTop: 1 }}>
                      {row.Certificate_No}
                    </p>
                  )}
                </td>

                {/* Amount */}
                <td style={{ padding: "11px 10px" }}>
                  <span
                    style={{
                      fontVariantNumeric: "tabular-nums",
                      fontSize: 11,
                      fontWeight: 600,
                      color: "#059669",
                    }}
                  >
                    {formatCurrency(row.Policy_Amount)}
                  </span>
                  {row.Maturity_Amount && (
                    <p style={{ fontSize: 10, color: "#94a3b8", marginTop: 1 }}>
                      Mat: {formatCurrency(row.Maturity_Amount)}
                    </p>
                  )}
                </td>

                {/* Member Name */}
                <td style={{ padding: "11px 10px" }}>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <PolicyAvatar name={row.Name} />
                    <div style={{ minWidth: 0 }}>
                      <p
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color: "#1e293b",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {row.Name ?? "—"}
                      </p>
                      {row.Member_Code && (
                        <p
                          style={{
                            fontSize: 10,
                            color: "#94a3b8",
                            marginTop: 1,
                          }}
                        >
                          {row.Member_Code} | {row.Mobile}
                        </p>
                      )}
                    </div>
                  </div>
                </td>

                {/* Branch */}
                <td style={{ padding: "11px 10px" }}>
                  <span style={{ fontSize: 12, color: "#475569" }}>
                    {row.Branch_Name ?? "—"}
                  </span>
                  {row.Branch_Code && (
                    <p style={{ fontSize: 10, color: "#94a3b8", marginTop: 1 }}>
                      {row.Branch_Code}
                    </p>
                  )}
                </td>

                {/* Collector */}
                <td
                  style={{
                    padding: "11px 10px",
                    fontSize: 12,
                    color: "#475569",
                  }}
                >
                  {truncate(row.Ref_Name, 10)}
                </td>

                {/* Action */}
                <td style={{ padding: "11px 10px" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <ViewButton onClick={() => handleView(row)} />
                    {isAdmin && (
                      <EditButton
                        onClick={() => handleOpenUpdateDialog(row)}
                      />
                    )}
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

  // ── Mobile Cards ───────────────────────────────────────────────────────────
  const MobileCards = () => (
    <div className="block md:hidden">
      {pageRows.length === 0 ? (
        <EmptyState search={search} />
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            padding: 12,
          }}
        >
          {pageRows.map((row, i) => (
            <PolicyCard
              key={`approved-card-${row.Policy_Id ?? "row"}-${i}`}
              row={row}
              index={i}
              onView={() => handleView(row)}
              onEdit={() => handleOpenUpdateDialog(row)}
              onDelete={() => onDelete(row)}
              isAdmin={isAdmin}
            />
          ))}
        </div>
      )}
    </div>
  );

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
              <div className="animate-spin rounded-full h-10 w-10 border-3 border-slate-200 border-t-emerald-500"></div>
              <p className="text-sm text-slate-700 font-semibold">
                Loading policies...
              </p>
            </div>
          </div>
        )} */}

        <DesktopTable />
        <MobileCards />
      </div>
      <PolicyViewDialog
        open={isViewDialogOpen}
        onClose={handleCloseViewDialog}
        policy={selectedPolicy}
        onGenerateReceipt={onGenerateReceipt}
      />
      <PolicyUpdateDialog
        open={updateDialogOpen}
        onClose={handleCloseUpdateDialog}
        policy={updatePolicy}
        onSubmit={handleUpdate}
        loadingUpdate={loadingUpdate}
        lockAmount={lockAmountAndDate}
        lockPolicyDate={lockAmountAndDate}
        policyDateCurrentMonth
        lockNotice="Policy Date and Amount can't be changed for this policy."
      />
    </>
  );
};

export default PoliciesTable;
