// ─── BranchTable.tsx ────────────────────────────────────────────────────────
// Single component that renders:
//   • Desktop: sortable <table> (md and above)
//   • Mobile:  card list        (below md)
// ─────────────────────────────────────────────────────────────────────────────

import { ArrowUpDown, Pencil, Trash2, Building2, SearchX } from "lucide-react";

// ── Branch Data Type ─────────────────────────────────────────────────────────────
export interface BranchRow {
  Branch_Id: number;
  Branch_Code: string;
  Branch_Name: string;
  Branch_Address: string;
  Branch_Contact: string;
  Branch_Email: string;
  Open_Date: string;
  State_Id: number;
  District_Id: number;
  Is_Active: number;
}

// ── Props ─────────────────────────────────────────────────────────────────────
interface BranchTableProps {
  rows: BranchRow[];
  page: number;
  PAGE_SIZE: number;
  sortKey: string;
  sortDir: "asc" | "desc";
  onSort: (key: string) => void;
  onUpdate: (row: BranchRow) => void;
  onDelete?: (row: BranchRow) => void;
  search: string;
}

// ── Column definitions ────────────────────────────────────────────────────────
const COLUMNS = [
  { label: "Sl", key: null, cls: "w-10 pl-6" },
  { label: "Date", key: "Open_Date", cls: "min-w-[100px]" },
  { label: "Branch Code", key: "Branch_Code", cls: "min-w-[120px]" },
  { label: "Name", key: "Branch_Name", cls: "min-w-[200px]" },
  { label: "Contact", key: "Branch_Contact", cls: "min-w-[130px]" },
  { label: "Status", key: "Is_Active", cls: "min-w-[80px]" },
  { label: "Action", key: null, cls: "pr-6 min-w-[120px] text-center" },
];

// ── Shared sub-elements ───────────────────────────────────────────────────────
const UpdateBtn = ({ onClick }: { onClick: () => void }) => (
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
    <span className="md:hidden">Edit</span>
  </button>
);

const DeleteBtn = ({ onClick }: { onClick: () => void }) => (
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
    <Trash2 className="h-3 w-3" />
    <span className="md:hidden">Delete</span>
  </button>
);

// ── Empty state ───────────────────────────────────────────────────────────────
// ── Empty state ───────────────────────────────────────────────────────────────
const EmptyState = ({ search }: { search: string }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-2.5 text-slate-400">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
      {search ? (
        <SearchX className="h-5 w-5" strokeWidth={2} />
      ) : (
        <Building2 className="h-5 w-5" strokeWidth={2} />
      )}
    </div>
    <p className="text-sm font-medium text-slate-500">
      {search ? "No branches match your search." : "No branches found."}
    </p>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Main export
// ─────────────────────────────────────────────────────────────────────────────
const BranchTable = ({
  rows,
  page,
  PAGE_SIZE,
  sortKey,
  sortDir,
  onSort,
  onUpdate,
  onDelete,
  search,
}: BranchTableProps) => {
  // Format date
  const formatDate = (dateString: string) => {
    if (!dateString) return "—";
    try {
      return new Date(dateString).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch {
      return dateString;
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
              <td colSpan={7}>
                <EmptyState search={search} />
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr
                key={row.Branch_Id}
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
                    {formatDate(row.Open_Date)}
                  </span>
                </td>

                {/* Branch Code */}
                <td className="py-3.5 px-3">
                  <span className="font-mono text-xs font-bold text-amber-600 whitespace-nowrap bg-amber-50 px-2 py-0.5 rounded-md">
                    {row.Branch_Code ?? "—"}
                  </span>
                </td>

                {/* Name */}
                <td className="py-3.5 px-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate max-w-50">
                      {row.Branch_Name ?? "—"}
                    </p>
                    <p className="text-xs text-slate-400 truncate mt-0.5">
                      {row.Branch_Address ?? "—"}
                    </p>
                  </div>
                </td>

                {/* Contact */}
                <td className="py-3.5 px-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-mono text-xs text-slate-600 whitespace-nowrap">
                      {row.Branch_Contact ?? "—"}
                    </span>
                    {row.Branch_Email && (
                      <span className="text-[10px] text-slate-400 truncate max-w-30">
                        {row.Branch_Email}
                      </span>
                    )}
                  </div>
                </td>

                {/* Status */}
                <td className="py-3.5 px-3">
                  <span
                    className={`
                      inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
                      ${
                        row.Is_Active === 1
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }
                    `}
                  >
                    {row.Is_Active === 1 ? "Active" : "Inactive"}
                  </span>
                </td>

                {/* Action */}
                <td className="py-3.5 px-3 pr-6">
                  <div className="flex items-center gap-2">
                    <UpdateBtn onClick={() => onUpdate(row)} />
                    {onDelete && <DeleteBtn onClick={() => onDelete(row)} />}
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

    const META = (row: BranchRow) => [
      { label: "Branch Code", val: row.Branch_Code, mono: true, accent: true },
      {
        label: "Date",
        val: formatDate(row.Open_Date),
        mono: true,
        accent: false,
      },
      { label: "Contact", val: row.Branch_Contact, mono: true, accent: false },
      { label: "Email", val: row.Branch_Email, mono: false, accent: false },
      {
        label: "Status",
        val: row.Is_Active === 1 ? "Active" : "Inactive",
        mono: false,
        accent: row.Is_Active === 1,
      },
    ];

    return (
      <div className="flex flex-col gap-3 p-3">
        {rows.map((row, i) => (
          <div
            key={row.Branch_Id}
            className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
            style={{
              animation: "fadeUp 220ms ease both",
              animationDelay: `${i * 30}ms`,
            }}
          >
            <div className="flex justify-between gap-2">
              {/* Top row: branch code + name */}
              <div className="flex items-start gap-3 mb-3">
                <div className="h-10 w-10 rounded-full shrink-0 flex items-center justify-center text-sm font-bold bg-amber-100 text-amber-700">
                  {row.Branch_Code?.slice(0, 2) ?? "BR"}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-800 text-sm leading-tight truncate">
                    {row.Branch_Name ?? "—"}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {row.Branch_Address ?? "—"}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 ">
                <div className="flex-1">
                  <UpdateBtn onClick={() => onUpdate(row)} />
                </div>
                {onDelete && (
                  <div className="flex-1">
                    <DeleteBtn onClick={() => onDelete(row)} />
                  </div>
                )}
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
            {/* <div className="flex gap-2 pt-3 border-t border-slate-100">
              <div className="flex-1">
                <UpdateBtn onClick={() => onUpdate(row)} />
              </div>
              {onDelete && (
                <div className="flex-1">
                  <DeleteBtn onClick={() => onDelete(row)} />
                </div>
              )}
            </div> */}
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

export default BranchTable;
