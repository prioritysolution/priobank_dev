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
import { ArrowUpDown, Pencil, Printer, UserPlus, Inbox, SearchX } from "lucide-react";
import getCookieData from "@/src/utils/getCookieData";
import DeleteActionButton from "@/src/common/DeleteActionButton";
// import { MemberRow, fmt, initials, avatarBg } from "./memberTypes";

// ── Props ─────────────────────────────────────────────────────────────────────
interface MembersTableProps {
  rows: MemberRow[];
  page: number;
  PAGE_SIZE: number;
  sortKey: string;
  sortDir: "asc" | "desc";
  onSort: (key: string) => void;
  onUpdate: (row: MemberRow) => void;
  // onApprove: (row: MemberRow) => void;
  search: string;
  onCollectReceipt: (row: MemberRow) => void;
  onMemberToCollector: (row: MemberRow) => void;
  onDelete: (row: MemberRow) => void;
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
  { label: "Date", key: "Adm_Date", cls: "min-w-[100px]" },
  { label: "Member No", key: "Member_Code", cls: "min-w-[110px]" },
  { label: "Name", key: "Name", cls: "min-w-[180px] text-center" },
  {
    label: "Branch",
    key: "Org_Br_Name",
    cls: " lg:table-cell min-w-[130px]",
  },
  { label: "Mobile", key: null, cls: " md:table-cell min-w-[120px]" },
  {
    label: "Reference",
    key: "Agent_Name",
    cls: " xl:table-cell min-w-[150px]",
  },
  { label: "Status", key: null, cls: "min-w-[90px]" },
  { label: "Action", key: null, cls: "pr-6 min-w-[200px] text-center" },
];

// ── Shared sub-elements ───────────────────────────────────────────────────────
const PendingBadge = () => (
  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold whitespace-nowrap">
    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
    Approved
  </span>
);

const UpdateBtn = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    title="Edit"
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

const CollectReceiptBtn = ({ onClick }: { onClick: () => void }) => (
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
    {/* <CheckCircle2 className="h-3 w-3" /> */}
    <Printer className="h-3 w-3" />
    <span className="md:hidden">Print</span>
  </button>
);

const MemberToCollectorBtn = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    title="Member to Collector"
    className="
      inline-flex items-center justify-center gap-1.5
      px-3 py-1.5 rounded-lg border text-[11.5px] font-semibold cursor-pointer whitespace-nowrap
      bg-violet-50 text-violet-600 border-violet-200
      hover:bg-violet-100 hover:shadow-sm hover:-translate-y-px
      active:translate-y-0 transition-all duration-100
    "
  >
    <UserPlus className="h-3 w-3" />
    <span className="md:hidden">To Collector</span>
  </button>
);

// ── Empty state ───────────────────────────────────────────────────────────────
const EmptyState = ({ search }: { search: string }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-2.5 text-slate-400">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
      {search ? (
        <SearchX className="h-5 w-5" strokeWidth={2} />
      ) : (
        <Inbox className="h-5 w-5" strokeWidth={2} />
      )}
    </div>
    <p className="text-sm font-medium text-slate-500">
      {search ? "No members match your search." : "No approved members found."}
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
  // onApprove,
  search,
  onCollectReceipt,
  onMemberToCollector,
  onDelete,
}: MembersTableProps) => {
  const isAdmin = Number(getCookieData<number | string | null>("PrioBankIsAdmin")) === 1;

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
            rows.map((row, i) => (
              <tr
                key={row.Assoc_Id ?? i}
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
                    {fmt(row.Adm_Date)}
                  </span>
                </td>

                {/* Member No */}
                <td className="py-3.5 px-3">
                  <span className="font-mono text-xs font-bold text-amber-600 whitespace-nowrap bg-amber-50 px-2 py-0.5 rounded-md">
                    {row.Member_Code ?? "—"}
                  </span>
                </td>

                {/* Name */}
                <td className="py-3.5 px-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {/* <div
                      className={`h-8 w-8 rounded-full shrink-0 flex items-center justify-center text-[11px] font-bold ${avatarBg(row.Name ?? "")}`}
                    >
                      {initials(row.Name ?? "")}
                    </div> */}
                    <MemberAvatar name={row.Name} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate max-w-40">
                        {row.Name ?? "—"}
                      </p>
                      {row.Guardian_Name && (
                        <p className="text-[11px] text-slate-400 truncate max-w-40">
                          {row.Guardian_Name}
                        </p>
                      )}
                    </div>
                  </div>
                </td>

                {/* Branch */}
                <td className="py-3.5 px-3  lg:table-cell">
                  <span className="text-xs text-slate-600 whitespace-nowrap">
                    {row.Org_Br_Name ?? "—"}
                  </span>
                </td>

                {/* Mobile */}
                <td className="py-3.5 px-3  md:table-cell">
                  <span className="font-mono text-xs text-slate-600 whitespace-nowrap">
                    {row.Mobile ?? "—"}
                  </span>
                </td>

                {/* Reference */}
                <td className="py-3.5 px-3  xl:table-cell">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs text-slate-700 truncate max-w-35">
                      {row.Agent_Name ?? "—"}
                    </span>
                    {row.Agent_Code && (
                      <span className="font-mono text-[10px] text-slate-400">
                        {row.Agent_Code}
                      </span>
                    )}
                  </div>
                </td>

                {/* Status */}
                <td className="py-3.5 px-3">
                  <PendingBadge />
                </td>

                {/* Action */}
                <td className="py-3.5 px-3 pr-6">
                  <div className="flex items-center gap-2 justify-center">
                    <CollectReceiptBtn onClick={() => onCollectReceipt(row)} />
                    {isAdmin && (
                      <UpdateBtn onClick={() => onUpdate(row)} />
                    )}
                    <MemberToCollectorBtn
                      onClick={() => onMemberToCollector(row)}
                    />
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
  const MobileCards = () => {
    if (rows.length === 0) return <EmptyState search={search} />;

    const META = (row: MemberRow) => [
      { label: "Member No", val: row.Member_Code, mono: true, accent: true },
      { label: "Date", val: fmt(row.Adm_Date), mono: true, accent: false },
      { label: "Branch", val: row.Org_Br_Name, mono: false, accent: false },
      { label: "Mobile", val: row.Mobile, mono: true, accent: false },
      {
        label: "Reference",
        val: row.Agent_Name ?? undefined,
        mono: false,
        accent: false,
      },
      {
        label: "Ref Code",
        val: row.Agent_Code ?? undefined,
        mono: true,
        accent: false,
      },
    ];

    return (
      <div className="flex flex-col gap-3 p-3">
        {rows.map((row, i) => (
          <div
            key={row.Assoc_Id ?? i}
            className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
            style={{
              animation: "fadeUp 220ms ease both",
              animationDelay: `${i * 30}ms`,
            }}
          >
            {/* Top row: avatar + name + badge */}
            <div className="flex items-start gap-3 mb-3">
              <div
                className={`h-10 w-10 rounded-full shrink-0 flex items-center justify-center text-sm font-bold ${avatarBg(row.Name ?? "")}`}
              >
                {initials(row.Name ?? "")}
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-800 text-sm leading-tight truncate">
                  {row.Name ?? "—"}
                </p>
                {row.Guardian_Name && (
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {row.Guardian_Name}
                  </p>
                )}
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

            {/* Actions */}
            <div className="flex gap-2 pt-3 border-t border-slate-100">
              <div className="flex-1">
                <CollectReceiptBtn onClick={() => onCollectReceipt(row)} />
              </div>
              {isAdmin && (
                <div className="flex-1">
                  <UpdateBtn onClick={() => onUpdate(row)} />
                </div>
              )}
              <div className="flex-1">
                <MemberToCollectorBtn
                  onClick={() => onMemberToCollector(row)}
                />
              </div>
              <DeleteActionButton showLabel onClick={() => onDelete(row)} />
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

export default MembersTable;
