// // ─── DesignationTable.tsx ────────────────────────────────────────────────────────
// // Single component that renders:
// //   • Desktop: sortable <table> (md and above)
// //   • Mobile:  card list        (below md)
// // ─────────────────────────────────────────────────────────────────────────────

// import { ArrowUpDown, Pencil, Trash2 } from "lucide-react";

// // ── Designation Data Type ─────────────────────────────────────────────────────────────
// export interface DesignationRow {
//   Desig_Id: number;
//   Designation: string;
// }

// // ── Props ─────────────────────────────────────────────────────────────────────
// interface DesignationTableProps {
//   rows: DesignationRow[];
//   page: number;
//   PAGE_SIZE: number;
//   sortKey: string;
//   sortDir: "asc" | "desc";
//   onSort: (key: string) => void;
//   onUpdate: (row: DesignationRow) => void;
//   onDelete?: (row: DesignationRow) => void;
//   search: string;
// }

// // ── Column definitions ────────────────────────────────────────────────────────
// const COLUMNS = [
//   { label: "Sl", key: null, cls: "w-10 pl-6" },
//   { label: "Designation Name", key: "Designation", cls: "min-w-[200px]" },
//   { label: "Action", key: null, cls: "pr-6 min-w-[120px] text-center" },
// ];

// // ── Shared sub-elements ───────────────────────────────────────────────────────
// const UpdateBtn = ({ onClick }: { onClick: () => void }) => (
//   <button
//     onClick={onClick}
//     className="
//       inline-flex items-center justify-center gap-1.5
//       px-3 py-1.5 rounded-lg border text-[11.5px] font-semibold cursor-pointer whitespace-nowrap
//       bg-blue-50 text-blue-600 border-blue-200
//       hover:bg-blue-100 hover:shadow-sm hover:-translate-y-px
//       active:translate-y-0 transition-all duration-100
//     "
//   >
//     <Pencil className="h-3 w-3" />
//     <span className="md:hidden">Edit</span>
//   </button>
// );

// const DeleteBtn = ({ onClick }: { onClick: () => void }) => (
//   <button
//     onClick={onClick}
//     className="
//       inline-flex items-center justify-center gap-1.5
//       px-3 py-1.5 rounded-lg border text-[11.5px] font-semibold cursor-pointer whitespace-nowrap
//       bg-red-50 text-red-600 border-red-200
//       hover:bg-red-100 hover:shadow-sm hover:-translate-y-px
//       active:translate-y-0 transition-all duration-100
//     "
//   >
//     <Trash2 className="h-3 w-3" />
//     <span className="md:hidden">Delete</span>
//   </button>
// );

// // ── Empty state ───────────────────────────────────────────────────────────────
// const EmptyState = ({ search }: { search: string }) => (
//   <div className="flex flex-col items-center justify-center py-20 gap-2 text-slate-400">
//     <span className="text-4xl">👔</span>
//     <p className="text-sm">
//       {search ? "No designations match your search." : "No designations found."}
//     </p>
//   </div>
// );

// // ─────────────────────────────────────────────────────────────────────────────
// // Main export
// // ─────────────────────────────────────────────────────────────────────────────
// const DesignationTable = ({
//   rows,
//   page,
//   PAGE_SIZE,
//   sortKey,
//   sortDir,
//   onSort,
//   onUpdate,
//   onDelete,
//   search,
// }: DesignationTableProps) => {
//   const SortIcon = ({ k }: { k: string }) => (
//     <ArrowUpDown
//       className={`ml-1 h-3 w-3 shrink-0 transition-opacity ${
//         sortKey === k ? "opacity-100 text-amber-500" : "opacity-25"
//       }`}
//     />
//   );

//   // ── Desktop Table ──────────────────────────────────────────────────────────
//   const DesktopTable = () => (
//     <div className="hidden md:block overflow-x-auto w-full">
//       <table className="w-full border-collapse text-sm">
//         <thead>
//           <tr className="bg-slate-50/80 border-b border-slate-100">
//             {COLUMNS.map(({ label, key, cls }) => (
//               <th
//                 key={label}
//                 onClick={() => key && onSort(key)}
//                 className={`
//                   py-3 px-3 text-[10px] font-bold uppercase
//                   tracking-widest text-slate-400 whitespace-nowrap select-none
//                   ${key ? "cursor-pointer hover:text-slate-600 transition-colors" : ""}
//                   ${cls.includes("text-center") ? "text-center" : "text-left"}
//                 `}
//               >
//                 <span className="inline-flex items-center">
//                   {label}
//                   {key && <SortIcon k={key} />}
//                 </span>
//               </th>
//             ))}
//           </tr>
//         </thead>

//         <tbody className="divide-y divide-slate-50">
//           {rows.length === 0 ? (
//             <tr>
//               <td colSpan={3}>
//                 <EmptyState search={search} />
//               </td>
//             </tr>
//           ) : (
//             rows.map((row, i) => (
//               <tr
//                 key={row.Desig_Id}
//                 className="group hover:bg-amber-50/50 transition-colors duration-150"
//                 style={{ borderLeft: "3px solid transparent" }}
//                 onMouseEnter={(e) =>
//                   ((e.currentTarget as HTMLElement).style.borderLeftColor =
//                     "#f59e0b")
//                 }
//                 onMouseLeave={(e) =>
//                   ((e.currentTarget as HTMLElement).style.borderLeftColor =
//                     "transparent")
//                 }
//               >
//                 {/* Sl */}
//                 <td className="py-3.5 px-3 pl-6">
//                   <span className="font-mono text-xs text-slate-400 tabular-nums">
//                     {(page - 1) * PAGE_SIZE + i + 1}
//                   </span>
//                 </td>

//                 {/* Designation Name */}
//                 <td className="py-3.5 px-3">
//                   <div className="min-w-0">
//                     <p className="text-sm font-semibold text-slate-800 truncate max-w-50">
//                       {row.Designation ?? "—"}
//                     </p>
//                   </div>
//                 </td>

//                 {/* Action */}
//                 <td className="py-3.5 px-3 pr-6">
//                   <div className="flex items-center gap-2">
//                     <UpdateBtn onClick={() => onUpdate(row)} />
//                     {onDelete && <DeleteBtn onClick={() => onDelete(row)} />}
//                   </div>
//                 </td>
//               </tr>
//             ))
//           )}
//         </tbody>
//       </table>
//     </div>
//   );

//   // ── Mobile Cards ───────────────────────────────────────────────────────────
//   const MobileCards = () => {
//     if (rows.length === 0) return <EmptyState search={search} />;

//     return (
//       <div className="flex flex-col gap-3 p-3">
//         {rows.map((row, i) => (
//           <div
//             key={row.Desig_Id}
//             className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
//             style={{
//               animation: "fadeUp 220ms ease both",
//               animationDelay: `${i * 30}ms`,
//             }}
//           >
//             {/* Top row: designation icon + name */}
//             <div className="flex items-start gap-3 mb-3">
//               <div className="h-10 w-10 rounded-full shrink-0 flex items-center justify-center text-sm font-bold bg-blue-100 text-blue-700">
//                 {row.Designation?.slice(0, 2) ?? "DE"}
//               </div>

//               <div className="flex-1 min-w-0">
//                 <p className="font-bold text-slate-800 text-sm leading-tight truncate">
//                   {row.Designation ?? "—"}
//                 </p>
//               </div>
//             </div>

//             {/* Actions */}
//             <div className="flex gap-2 pt-3 border-t border-slate-100">
//               <div className="flex-1">
//                 <UpdateBtn onClick={() => onUpdate(row)} />
//               </div>
//               {onDelete && (
//                 <div className="flex-1">
//                   <DeleteBtn onClick={() => onDelete(row)} />
//                 </div>
//               )}
//             </div>
//           </div>
//         ))}

//         <style>{`
//           @keyframes fadeUp {
//             from { opacity: 0; transform: translateY(8px); }
//             to   { opacity: 1; transform: translateY(0); }
//           }
//         `}</style>
//       </div>
//     );
//   };

//   // ── Render both; CSS controls visibility ──────────────────────────────────
//   return (
//     <>
//       <DesktopTable />
//       <div className="block md:hidden">
//         <MobileCards />
//       </div>
//     </>
//   );
// };

// export default DesignationTable;

// ─── DesignationTable.tsx ────────────────────────────────────────────────────
// Single component that renders:
//   • Desktop: sortable <table> (sm and above)
//   • Mobile:  animated card list (below sm)
// ─────────────────────────────────────────────────────────────────────────────

import { ArrowUpDown, Pencil, Trash2, Briefcase, SearchX } from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────
export interface DesignationRow {
  Desig_Id: number;
  Designation: string;
}

interface DesignationTableProps {
  rows: DesignationRow[];
  page: number;
  PAGE_SIZE: number;
  sortKey: string;
  sortDir: "asc" | "desc";
  onSort: (key: string) => void;
  onUpdate: (row: DesignationRow) => void;
  onDelete?: (row: DesignationRow) => void;
  search: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function getInitials(name: string): string {
  const words = name.trim().split(" ");
  return (words[0][0] + (words[1]?.[0] ?? "")).toUpperCase();
}

// ── Avatar ────────────────────────────────────────────────────────────────────
const Avatar = ({
  name,
  size = "sm",
}: {
  name: string;
  size?: "sm" | "md";
}) => {
  const sizeClass =
    size === "md"
      ? "h-10 w-10 rounded-xl text-xs"
      : "h-[30px] w-[30px] rounded-lg text-[10px]";
  return (
    <div
      className={`
        ${sizeClass} flex-shrink-0 flex items-center justify-center
        font-bold tracking-wide
        bg-amber-100 text-amber-800
      `}
    >
      {getInitials(name)}
    </div>
  );
};

// ── Buttons ───────────────────────────────────────────────────────────────────
const EditBtn = ({
  onClick,
  full,
}: {
  onClick: () => void;
  full?: boolean;
}) => (
  <button
    onClick={onClick}
    className={`
      inline-flex items-center justify-center gap-1.5
      px-3 py-[5px] rounded-lg border-[1.5px] cursor-pointer whitespace-nowrap
      text-[11.5px] font-semibold
      bg-blue-50 text-blue-700 border-blue-200
      hover:bg-blue-100 hover:-translate-y-px hover:shadow-[0_2px_6px_rgba(59,130,246,0.2)]
      active:translate-y-0 transition-all duration-100
      ${full ? "w-full" : ""}
    `}
  >
    <Pencil className="h-3 w-3 flex-shrink-0" />
    Edit
  </button>
);

const DeleteBtn = ({
  onClick,
  full,
}: {
  onClick: () => void;
  full?: boolean;
}) => (
  <button
    onClick={onClick}
    className={`
      inline-flex items-center justify-center gap-1.5
      px-3 py-[5px] rounded-lg border-[1.5px] cursor-pointer whitespace-nowrap
      text-[11.5px] font-semibold
      bg-red-50 text-red-700 border-red-200
      hover:bg-red-100 hover:-translate-y-px hover:shadow-[0_2px_6px_rgba(239,68,68,0.2)]
      active:translate-y-0 transition-all duration-100
      ${full ? "w-full" : ""}
    `}
  >
    <Trash2 className="h-3 w-3 flex-shrink-0" />
    Delete
  </button>
);

// ── Empty State ───────────────────────────────────────────────────────────────
const EmptyState = ({ search }: { search: string }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-2.5 text-slate-400">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
      {search ? (
        <SearchX className="h-5 w-5" strokeWidth={2} />
      ) : (
        <Briefcase className="h-5 w-5" strokeWidth={2} />
      )}
    </div>
    <p className="text-sm font-medium text-slate-500">
      {search ? "No designations match your search." : "No designations found."}
    </p>
  </div>
);

// ── Sort Icon ─────────────────────────────────────────────────────────────────
const SortIcon = ({ active }: { active: boolean }) => (
  <ArrowUpDown
    className={`ml-1 h-3 w-3 shrink-0 transition-opacity ${
      active ? "opacity-100 text-amber-500" : "opacity-25"
    }`}
  />
);

// ─────────────────────────────────────────────────────────────────────────────
// Desktop Table
// ─────────────────────────────────────────────────────────────────────────────
const DesktopTable = ({
  rows,
  page,
  PAGE_SIZE,
  sortKey,
  sortDir,
  onSort,
  onUpdate,
  onDelete,
  search,
}: DesignationTableProps) => (
  <div className="hidden sm:block overflow-x-auto w-full">
    <table className="w-full border-collapse text-sm">
      <thead>
        <tr className="bg-slate-50/80 border-b border-slate-100">
          {/* Sl */}
          <th className="py-2.5 px-3 pl-5 text-[10.5px] font-semibold uppercase tracking-widest text-slate-400 text-left w-12">
            Sl
          </th>

          {/* Designation Name */}
          <th
            onClick={() => onSort("Designation")}
            className="py-2.5 px-3 text-[10.5px] font-semibold uppercase tracking-widest text-slate-400 text-left cursor-pointer select-none hover:text-slate-600 transition-colors"
          >
            <span className="inline-flex items-center">
              Designation Name
              <SortIcon active={sortKey === "Designation"} />
            </span>
          </th>

          {/* Actions */}
          <th className="py-2.5 px-3 pr-5 text-[10.5px] font-semibold uppercase tracking-widest text-slate-400 text-center min-w-[140px]">
            Actions
          </th>
        </tr>
      </thead>

      <tbody className="divide-y divide-slate-50">
        {rows.length === 0 ? (
          <tr>
            <td colSpan={3}>
              <EmptyState search={search} />
            </td>
          </tr>
        ) : (
          rows.map((row, i) => (
            <tr
              key={row.Desig_Id}
              className="group hover:bg-amber-50/60 transition-colors duration-150"
              style={{ borderLeft: "3px solid transparent" }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLElement).style.borderLeftColor =
                  "#F59E0B")
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLElement).style.borderLeftColor =
                  "transparent")
              }
            >
              {/* Sl */}
              <td className="py-3 px-3 pl-5">
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {(page - 1) * PAGE_SIZE + i + 1}
                </span>
              </td>

              {/* Designation */}
              <td className="py-3 px-3">
                <div className="flex items-center gap-2.5">
                  <Avatar name={row.Designation ?? "DE"} size="sm" />
                  <span className="text-[13.5px] font-medium text-slate-800 truncate max-w-xs">
                    {row.Designation ?? "—"}
                  </span>
                </div>
              </td>

              {/* Actions */}
              <td className="py-3 px-3 pr-5">
                <div className="flex items-center justify-center gap-2">
                  <EditBtn onClick={() => onUpdate(row)} />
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

// ─────────────────────────────────────────────────────────────────────────────
// Mobile Cards
// ─────────────────────────────────────────────────────────────────────────────
const MobileCards = ({
  rows,
  page,
  PAGE_SIZE,
  onUpdate,
  onDelete,
  search,
}: Pick<
  DesignationTableProps,
  "rows" | "page" | "PAGE_SIZE" | "onUpdate" | "onDelete" | "search"
>) => {
  if (rows.length === 0) return <EmptyState search={search} />;

  return (
    <div className="grid grid-cols-2 gap-2.5 p-3">
      {rows.map((row, i) => (
        <div
          key={row.Desig_Id}
          className="flex items-center gap-3 bg-white rounded-2xl border-[1.5px] border-slate-100 px-4 py-3 hover:border-slate-200 hover:shadow-sm transition-all duration-150"
          style={{
            animation: "fadeUp 200ms ease both",
            animationDelay: `${i * 25}ms`,
          }}
        >
          {/* Avatar */}
          <Avatar name={row.Designation ?? "DE"} size="md" />

          {/* Name + serial */}
          <div className="flex-1 min-w-0">
            <p className="text-[13.5px] font-semibold text-slate-800 truncate leading-snug">
              {row.Designation ?? "—"}
            </p>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">
              #{(page - 1) * PAGE_SIZE + i + 1}
            </p>
          </div>

          {/* Actions — icon-only on the right */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={() => onUpdate(row)}
              className="h-8 w-8 flex items-center justify-center rounded-lg border-[1.5px] bg-blue-50 border-blue-200 text-blue-600 hover:bg-blue-100 hover:shadow-sm hover:-translate-y-px active:translate-y-0 transition-all duration-100 cursor-pointer"
              title="Edit"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>

            {onDelete && (
              <button
                onClick={() => onDelete(row)}
                className="h-8 w-8 flex items-center justify-center rounded-lg border-[1.5px] bg-red-50 border-red-200 text-red-600 hover:bg-red-100 hover:shadow-sm hover:-translate-y-px active:translate-y-0 transition-all duration-100 cursor-pointer"
                title="Delete"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      ))}

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Main Export
// ─────────────────────────────────────────────────────────────────────────────
const DesignationTable = (props: DesignationTableProps) => {
  const {
    rows,
    page,
    PAGE_SIZE,
    sortKey,
    sortDir,
    onSort,
    onUpdate,
    onDelete,
    search,
  } = props;

  return (
    <>
      {/* Desktop */}
      <DesktopTable
        rows={rows}
        page={page}
        PAGE_SIZE={PAGE_SIZE}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={onSort}
        onUpdate={onUpdate}
        onDelete={onDelete}
        search={search}
      />

      {/* Mobile */}
      <div className="block sm:hidden">
        <MobileCards
          rows={rows}
          page={page}
          PAGE_SIZE={PAGE_SIZE}
          onUpdate={onUpdate}
          onDelete={onDelete}
          search={search}
        />
      </div>
    </>
  );
};

export default DesignationTable;
