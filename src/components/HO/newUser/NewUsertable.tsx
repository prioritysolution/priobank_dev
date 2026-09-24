// ─── NewUserTable.tsx ────────────────────────────────────────────────────────
// Single component that renders:
//   • Desktop: sortable <table> (md and above)
//   • Mobile:  card list        (below md)
// ─────────────────────────────────────────────────────────────────────────────

import { ArrowUpDown, Pencil, Trash2, Users, SearchX } from "lucide-react";
import { NewUserRow } from "./NewUserTypes";

// ── Props ─────────────────────────────────────────────────────────────────────
interface NewUserTableProps {
  rows: NewUserRow[];
  page: number;
  PAGE_SIZE: number;
  sortKey: string;
  sortDir: "asc" | "desc";
  onSort: (key: string) => void;
  onEdit: (row: NewUserRow) => void;
  onDelete: (row: NewUserRow) => void;
  search: string;
}

const UserAvatar = ({ name }: { name?: string }) => {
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
      className="h-8 w-8 rounded-2xl flex-shrink-0 flex items-center justify-center text-[13px] font-bold text-white select-none"
      style={{
        background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
        boxShadow: "0 2px 8px rgba(59,130,246,0.35)",
      }}
    >
      {initials}
    </div>
  );
};

const StatusBadge = ({ isActive }: { isActive: boolean }) => (
  <span
    className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${
      isActive
        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
        : "border-red-200 bg-red-50 text-red-700"
    }`}
  >
    {isActive ? "Active" : "Inactive"}
  </span>
);

// ── Column definitions ────────────────────────────────────────────────────────
const COLUMNS = [
  { label: "Sl", key: null, cls: "w-10 pl-6" },
  { label: "User Name", key: "User_Name", cls: "min-w-[180px]" },
  { label: "Employee Name", key: "Emp_Name", cls: "min-w-[180px]" },
  { label: "Branch", key: "Branch_Name", cls: "min-w-[150px]" },
  { label: "Under Group", key: "UGrp_Name", cls: "min-w-[150px]" },
  { label: "Status", key: "Is_Active", cls: "min-w-[110px]" },
  { label: "Action", key: null, cls: "pr-6 min-w-[120px] text-center" },
];

// ── Shared sub-elements ───────────────────────────────────────────────────────
const EditBtn = ({ onClick }: { onClick: () => void }) => (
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
const EmptyState = ({ search }: { search: string }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-2.5 text-slate-400">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
      {search ? (
        <SearchX className="h-5 w-5" strokeWidth={2} />
      ) : (
        <Users className="h-5 w-5" strokeWidth={2} />
      )}
    </div>
    <p className="text-sm font-medium text-slate-500">
      {search ? "No users match your search." : "No users found."}
    </p>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Main export
// ─────────────────────────────────────────────────────────────────────────────
const NewUserTable = ({
  rows,
  page,
  PAGE_SIZE,
  sortKey,
  sortDir,
  onSort,
  onEdit,
  onDelete,
  search,
}: NewUserTableProps) => {
  const SortIcon = ({ k }: { k: string }) => (
    <ArrowUpDown
      className={`ml-1 h-3 w-3 flex-shrink-0 transition-opacity ${
        sortKey === k ? "opacity-100 text-blue-500" : "opacity-25"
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
                key={row.User_Id ?? i}
                className="group hover:bg-blue-50/50 transition-colors duration-150"
                style={{ borderLeft: "3px solid transparent" }}
                onMouseEnter={(e) =>
                  ((e.currentTarget as HTMLElement).style.borderLeftColor =
                    "#3b82f6")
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

                {/* User Name */}
                <td className="py-3.5 px-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <UserAvatar name={row.User_Name ?? ""} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate max-w-[160px]">
                        {row.User_Name ?? "—"}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Employee Name */}
                <td className="py-3.5 px-3">
                  <span className="text-xs text-slate-600 whitespace-nowrap">
                    {row.Emp_Name ?? "—"}
                  </span>
                </td>

                {/* Branch */}
                <td className="py-3.5 px-3">
                  <span className="text-xs text-slate-600 whitespace-nowrap">
                    {row.Branch_Name ?? `Branch ${row.Branch_Id ?? "—"}`}
                  </span>
                </td>

                {/* Under Group */}
                <td className="py-3.5 px-3">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-semibold whitespace-nowrap">
                    {row.UGrp_Name ?? "—"}
                  </span>
                </td>

                {/* Status */}
                <td className="py-3.5 px-3">
                  <StatusBadge isActive={Number(row.Is_Active) === 1} />
                </td>

                {/* Action */}
                <td className="py-3.5 px-3 pr-6">
                  <div className="flex items-center gap-2 justify-center">
                    <EditBtn onClick={() => onEdit(row)} />
                    {/* <DeleteBtn onClick={() => onDelete(row)} /> */}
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

    const META = (row: NewUserRow) => [
      { label: "User Name", val: row.User_Name, mono: false, accent: false },
      { label: "Employee Name", val: row.Emp_Name, mono: false, accent: false },
      {
        label: "Branch",
        val: row.Branch_Name ?? `Branch ${row.Branch_Id}`,
        mono: false,
        accent: false,
      },
      { label: "Under Group", val: row.UGrp_Name, mono: false, accent: true },
      {
        label: "Status",
        val: Number(row.Is_Active) === 1 ? "Active" : "Inactive",
        mono: false,
        accent: Number(row.Is_Active) === 1,
      },
    ];

    return (
      <div className="flex flex-col gap-3 p-3">
        {rows.map((row, i) => (
          <div
            key={row.User_Id ?? i}
            className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
            style={{
              animation: "fadeUp 220ms ease both",
              animationDelay: `${i * 30}ms`,
            }}
          >
            {/* Top row: avatar + name */}
            <div className="flex items-start gap-3 mb-3">
              <UserAvatar name={row.User_Name ?? ""} />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-800 text-sm leading-tight truncate">
                  {row.User_Name ?? "—"}
                </p>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">
                  {row.Emp_Name ?? "No employee assigned"}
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
                        ${accent ? "text-blue-600" : "text-slate-700"}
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
              <div className="flex-1">
                <EditBtn onClick={() => onEdit(row)} />
              </div>
              {/* <div className="flex-1">
                <DeleteBtn onClick={() => onDelete(row)} />
              </div> */}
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

export default NewUserTable;
