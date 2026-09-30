import { ArrowUpDown, Eye, FileText, SearchX } from "lucide-react";
import { useState } from "react";
import PolicyViewDialog from "../approvedList/PolicyViewDialog";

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
}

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

interface PoliciesTableProps {
  rows: any[];
  page: number;
  PAGE_SIZE: number;
  sortKey: string;
  sortDir: "asc" | "desc";
  onSort: (key: string) => void;
  search: string;
  onGenerateReceipt?: (paidId: number | string) => void;
  loading?: boolean;
}

const EmptyState = ({ search }: { search: string }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-2.5 text-slate-400">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-500">
      {search ? (
        <SearchX className="h-5 w-5" strokeWidth={2} />
      ) : (
        <FileText className="h-5 w-5" strokeWidth={2} />
      )}
    </div>
    <p className="text-sm font-medium text-slate-500">
      {search ? "No policies match your search." : "No matured policies found."}
    </p>
  </div>
);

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

const PolicyAvatar = ({ name }: { name?: string }) => (
  <div
    style={{
      width: 32,
      height: 32,
      borderRadius: 10,
      background: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)",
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

const MaturedBadge = () => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 5,
      padding: "3px 9px",
      borderRadius: 99,
      background: "#f0f9ff",
      border: "0.5px solid #bae6fd",
      color: "#075985",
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
        background: "#0ea5e9",
      }}
    />
    Matured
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
      border: "0.5px solid #bae6fd",
      background: "#f0f9ff",
      color: "#075985",
      fontSize: 11,
      fontWeight: 600,
      cursor: "pointer",
      whiteSpace: "nowrap",
      transition: "all 0.1s",
    }}
    onMouseEnter={(e) => {
      (e.currentTarget as HTMLElement).style.background = "#e0f2fe";
      (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
    }}
    onMouseLeave={(e) => {
      (e.currentTarget as HTMLElement).style.background = "#f0f9ff";
      (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
    }}
  >
    <Eye size={11} />
    View
  </button>
);

const COLUMNS: {
  label: string;
  key: keyof Policy | null;
}[] = [
  { label: "Sl", key: null },
  { label: "Policy Type", key: "Type_Name" },
  { label: "Plan", key: "Plan_Name" },
  { label: "Maturity Date", key: "Maturity_Date" },
  { label: "Policy No", key: "Policy_No" },
  { label: "Maturity Amt", key: "Maturity_Amount" },
  { label: "Member Name", key: "Name" },
  { label: "Branch", key: "Branch_Name" },
  { label: "Collector", key: "Ref_Name" },
  { label: "Action", key: null },
];

const PolicyCard = ({
  row,
  index,
  onView,
}: {
  row: Policy;
  index: number;
  onView: () => void;
}) => {
  const fields: [string, string, boolean][] = [
    ["Policy Type", row.Type_Name ?? "—", false],
    ["Plan", row.Plan_Name ?? "—", false],
    ["Maturity Date", formatDate(row.Maturity_Date), true],
    ["Policy No", row.Policy_No ?? "—", true],
    ["Maturity Amt", formatCurrency(row.Maturity_Amount), true],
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
        <MaturedBadge />
      </div>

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
                  color: label === "Maturity Amt" ? "#0284c7" : "#334155",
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

      <div
        style={{
          paddingTop: 10,
          borderTop: "0.5px solid #f1f5f9",
          display: "flex",
          gap: 8,
        }}
      >
        <ViewButton onClick={onView} />
      </div>
    </div>
  );
};

const PoliciesTable = ({
  rows,
  page,
  PAGE_SIZE,
  sortKey,
  onSort,
  search,
  onGenerateReceipt,
  loading,
}: PoliciesTableProps) => {
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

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

  const safePage = Math.max(1, page);
  const pageRows = rows;

  return (
    <>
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
                    color: sortKey === key ? "#0ea5e9" : "#94a3b8",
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
                      <div className="w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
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
                  key={`matured-${row.Policy_Id ?? "row"}-${i}`}
                  style={{ borderBottom: "0.5px solid #f8fafc" }}
                >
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
                  <td style={{ padding: "11px 10px", color: "#475569" }}>
                    {row.Type_Name ?? "—"}
                  </td>
                  <td style={{ padding: "11px 10px", color: "#475569" }}>
                    {row.Plan_Name ?? "—"}
                  </td>
                  <td style={{ padding: "11px 10px" }}>
                    <span
                      style={{
                        fontVariantNumeric: "tabular-nums",
                        fontSize: 11,
                        color: "#0369a1",
                        fontWeight: 600,
                      }}
                    >
                      {formatDate(row.Maturity_Date)}
                    </span>
                    {row.Policy_Date && (
                      <p style={{ fontSize: 10, color: "#94a3b8", marginTop: 1 }}>
                        Open: {formatDate(row.Policy_Date)}
                      </p>
                    )}
                  </td>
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
                  <td style={{ padding: "11px 10px" }}>
                    <span
                      style={{
                        fontVariantNumeric: "tabular-nums",
                        fontSize: 11,
                        fontWeight: 600,
                        color: "#0284c7",
                      }}
                    >
                      {formatCurrency(row.Maturity_Amount)}
                    </span>
                    {row.Policy_Amount && (
                      <p style={{ fontSize: 10, color: "#94a3b8", marginTop: 1 }}>
                        Prin: {formatCurrency(row.Policy_Amount)}
                      </p>
                    )}
                  </td>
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
                  <td
                    style={{
                      padding: "11px 10px",
                      fontSize: 12,
                      color: "#475569",
                    }}
                  >
                    {truncate(row.Ref_Name, 10)}
                  </td>
                  <td style={{ padding: "11px 10px" }}>
                    <ViewButton onClick={() => handleView(row)} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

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
                key={`matured-card-${row.Policy_Id ?? "row"}-${i}`}
                row={row}
                index={i}
                onView={() => handleView(row)}
              />
            ))}
          </div>
        )}
      </div>

      {selectedPolicy && (
        <PolicyViewDialog
          open={isViewDialogOpen}
          onClose={handleCloseViewDialog}
          policy={selectedPolicy}
          onGenerateReceipt={onGenerateReceipt}
        />
      )}
    </>
  );
};

export default PoliciesTable;
