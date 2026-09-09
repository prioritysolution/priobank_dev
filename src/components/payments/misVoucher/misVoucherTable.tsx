import { ArrowUpDown } from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────
interface MisVoucherRow {
  Schl_Id: number;
  EMI_No: number;
  Policy_Amount: string;
  Due_Date: string;
  Policy_No: string;
  Name: string;
  Member_Code: string;
  Branch_Name: string;
  Branch_Code: string;
  Bank_Name?: string;
  Bank_IFSC?: string;
  Account_No?: string;
  Holder_Name?: string;
  Total_Rows?: number;
  Total_Pages?: number;
  Page_No?: number;
  Page_Size?: number;
  isActive?: boolean;
}

interface MisVoucherTableProps {
  rows: MisVoucherRow[];
  page: number;
  PAGE_SIZE: number;
  sortKey: string;
  sortDir: "asc" | "desc";
  onSort: (key: string) => void;
  onToggleActive: (id: number, isActive: boolean) => void;
  search: string;
}

// ── Column definitions ────────────────────────────────────────────────────────
const COLUMNS = [
  { label: "#", key: null, cls: "w-10" },
  { label: "Member", key: "Name", cls: "min-w-[180px]" },
  { label: "Installment", key: "EMI_No", cls: "min-w-[110px]" },
  { label: "Amount", key: "Policy_Amount", cls: "min-w-[110px] text-right" },
  { label: "Branch", key: "Branch_Name", cls: "min-w-[130px]" },
  { label: "Bank", key: "Bank_Name", cls: "min-w-[150px]" },
  { label: "Account Holder", key: "Holder_Name", cls: "min-w-[160px]" },
  { label: "Status", key: null, cls: "min-w-[80px] text-center" },
];

// ── Utils ─────────────────────────────────────────────────────────────────────
const formatCurrency = (amount: string | number): string => {
  const n = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n || 0);
};

const formatDate = (dateString: string): string => {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getInitials = (name: string) =>
  name
    ?.split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || "?";

const AVATAR_COLORS = [
  "bg-violet-100 text-violet-700",
  "bg-sky-100 text-sky-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-teal-100 text-teal-700",
];

const avatarColor = (name: string) =>
  AVATAR_COLORS[(name?.charCodeAt(0) || 0) % AVATAR_COLORS.length];

// ── Toggle Switch ─────────────────────────────────────────────────────────────
const Toggle = ({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) => (
  <button
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
      checked ? "bg-blue-500" : "bg-slate-200"
    }`}
  >
    <span
      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
        checked ? "translate-x-4" : "translate-x-0"
      }`}
    />
  </button>
);

// ── Badge ─────────────────────────────────────────────────────────────────────
const Badge = ({
  children,
  variant = "default",
}: {
  children: React.ReactNode;
  variant?: "default" | "success" | "info";
}) => {
  const styles = {
    default: "bg-slate-100 text-slate-600",
    success: "bg-emerald-50 text-emerald-700",
    info: "bg-blue-50 text-blue-700",
  };
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium ${styles[variant]}`}
    >
      {children}
    </span>
  );
};

// ── Empty State ───────────────────────────────────────────────────────────────
const EmptyState = ({ search }: { search: string }) => (
  <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
    <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center">
      <svg
        className="w-5 h-5 text-slate-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M9 12h6m-3-3v6M3 12a9 9 0 1118 0 9 9 0 01-18 0z"
        />
      </svg>
    </div>
    <p className="text-sm font-medium text-slate-500">
      {search ? `No results for "${search}"` : "No vouchers found"}
    </p>
    {search && (
      <p className="text-xs text-slate-400">Try adjusting your search</p>
    )}
  </div>
);

// ── Sort Icon ─────────────────────────────────────────────────────────────────
const SortIcon = ({
  active,
  dir,
}: {
  active: boolean;
  dir: "asc" | "desc";
}) => (
  <ArrowUpDown
    className={`ml-1.5 h-3 w-3 shrink-0 transition-all ${
      active
        ? "opacity-100 text-blue-500"
        : "opacity-0 group-hover/th:opacity-40"
    }`}
  />
);

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────
const MisVoucherTable = ({
  rows = [],
  page = 1,
  PAGE_SIZE = 10,
  sortKey = "",
  sortDir = "asc",
  onSort = () => {},
  onToggleActive = () => {},
  search = "",
}: MisVoucherTableProps) => {
  const safeRows = Array.isArray(rows) ? rows : [];

  // ── Desktop ──────────────────────────────────────────────────────────────
  const DesktopTable = () => (
    <div className="hidden md:block w-full overflow-x-auto rounded-xl border border-slate-100 shadow-sm">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-100">
            {COLUMNS.map(({ label, key, cls }) => (
              <th
                key={label}
                onClick={() => key && onSort(key)}
                className={`
                  group/th py-3 px-4 text-[11px] font-semibold uppercase tracking-wider
                  text-slate-400 whitespace-nowrap select-none text-left
                  first:pl-5 last:pr-5
                  ${key ? "cursor-pointer hover:text-slate-600 hover:bg-slate-100/60 transition-colors" : ""}
                  ${cls.includes("text-right") ? "text-right" : ""}
                  ${cls.includes("text-center") ? "text-center" : ""}
                `}
              >
                <span className="inline-flex items-center">
                  {label}
                  {key && <SortIcon active={sortKey === key} dir={sortDir} />}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50 bg-white">
          {safeRows.length === 0 ? (
            <tr>
              <td colSpan={COLUMNS.length}>
                <EmptyState search={search} />
              </td>
            </tr>
          ) : (
            safeRows.map((row, i) => (
              <tr
                key={row.Schl_Id}
                className="group hover:bg-blue-50/40 transition-colors duration-100"
              >
                {/* # */}
                <td className="py-3.5 px-4 pl-5">
                  <span className="font-mono text-[11px] text-slate-300 tabular-nums">
                    {String((page - 1) * PAGE_SIZE + i + 1).padStart(2, "0")}
                  </span>
                </td>

                {/* Member */}
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0 ${avatarColor(row.Name)}`}
                    >
                      {getInitials(row.Name)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-slate-800 truncate max-w-[140px] leading-tight">
                        {row.Name || "—"}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono truncate max-w-[140px] leading-tight mt-0.5">
                        {row.Policy_No || "—"}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Installment */}
                <td className="py-3.5 px-4">
                  <Badge variant="info">EMI #{row.EMI_No ?? "—"}</Badge>
                  <p className="text-[11px] text-slate-400 mt-1 whitespace-nowrap">
                    {formatDate(row.Due_Date)}
                  </p>
                </td>

                {/* Amount */}
                <td className="py-3.5 px-4 text-right">
                  <span className="font-mono text-[13px] font-bold text-slate-800 whitespace-nowrap">
                    ₹{formatCurrency(row.Policy_Amount || 0)}
                  </span>
                </td>

                {/* Branch */}
                <td className="py-3.5 px-4">
                  <span className="text-[13px] text-slate-600 whitespace-nowrap">
                    {row.Branch_Name || "—"}
                  </span>
                  <p className="text-[11px] text-slate-400 font-mono">
                    {row.Branch_Code || ""}
                  </p>
                </td>

                {/* Bank */}
                <td className="py-3.5 px-4">
                  <span className="text-[13px] text-slate-700 font-medium whitespace-nowrap">
                    {row.Bank_Name || "—"}
                  </span>
                  <p className="text-[11px] text-slate-400 font-mono truncate max-w-[140px]">
                    {row.Bank_IFSC || "—"}
                  </p>
                </td>

                {/* Account Holder */}
                <td className="py-3.5 px-4">
                  <span className="text-[13px] text-slate-700 whitespace-nowrap">
                    {row.Holder_Name || "—"}
                  </span>
                  <p className="text-[11px] text-slate-400 font-mono truncate max-w-[140px]">
                    {row.Account_No || "—"}
                  </p>
                </td>

                {/* Status */}
                <td className="py-3.5 px-4 pr-5">
                  <div className="flex items-center justify-center gap-2">
                    <Toggle
                      checked={row.isActive ?? false}
                      onChange={(v) => onToggleActive(row.Schl_Id, v)}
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

  // ── Mobile Cards ──────────────────────────────────────────────────────────
  const MobileCards = () => {
    if (safeRows.length === 0) return null;

    return (
      <div className="flex flex-col gap-3 p-3 md:hidden">
        {safeRows.map((row, i) => (
          <div
            key={row.Schl_Id}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
          >
            {/* Card Header */}
            <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-slate-50">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-[12px] font-semibold shrink-0 ${avatarColor(row.Name)}`}
                >
                  {getInitials(row.Name)}
                </div>
                <div>
                  <p className="text-[14px] font-semibold text-slate-800 leading-tight">
                    {row.Name || "—"}
                  </p>
                  <p className="text-[11px] text-slate-400 font-mono leading-tight mt-0.5">
                    {row.Policy_No || "—"}
                  </p>
                </div>
              </div>
              <Toggle
                checked={row.isActive ?? false}
                onChange={(v) => onToggleActive(row.Schl_Id, v)}
              />
            </div>

            {/* Amount Banner */}
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-4 py-2.5 flex items-center justify-between">
              <span className="text-[11px] text-blue-100 font-medium uppercase tracking-wide">
                Policy Amount
              </span>
              <span className="font-mono text-white font-bold text-[15px]">
                ₹{formatCurrency(row.Policy_Amount || 0)}
              </span>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-px bg-slate-100">
              {[
                {
                  label: "Branch",
                  value: row.Branch_Name || "—",
                  sub: row.Branch_Code,
                },
                {
                  label: "Installment",
                  value: `EMI #${row.EMI_No ?? "—"}`,
                  sub: formatDate(row.Due_Date),
                },
                {
                  label: "Bank",
                  value: row.Bank_Name || "—",
                  sub: row.Bank_IFSC,
                },
                {
                  label: "Account Holder",
                  value: row.Holder_Name || "—",
                  sub: row.Account_No,
                },
              ].map(({ label, value, sub }) => (
                <div key={label} className="bg-white px-3.5 py-2.5">
                  <p className="text-[9px] text-slate-400 uppercase tracking-widest font-semibold mb-0.5">
                    {label}
                  </p>
                  <p className="text-[12px] font-semibold text-slate-700 truncate">
                    {value}
                  </p>
                  {sub && (
                    <p className="text-[10px] font-mono text-slate-400 truncate">
                      {sub}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50">
              <span className="text-[11px] text-slate-400 font-mono">
                #{String((page - 1) * PAGE_SIZE + i + 1).padStart(3, "0")} ·{" "}
                {row.Member_Code || "—"}
              </span>
              <Badge variant={row.isActive ? "success" : "default"}>
                {row.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      <DesktopTable />
      <MobileCards />
    </>
  );
};

export default MisVoucherTable;
