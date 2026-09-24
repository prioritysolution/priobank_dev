// // ─── JoiningRegisterTable.tsx ──────────────────────────────────────────────────
// // Component that renders the list of joined members with specific columns.
// // ─────────────────────────────────────────────────────────────────────────────

// import { ArrowUpDown } from "lucide-react";

// // ── Types ─────────────────────────────────────────────────────────────────────
// export interface MemberRow {
//   Assoc_Id: number;
//   Name: string;
//   Adm_Date: string;
//   Member_Code: string;
//   Guardian_Name: string;
//   Mobile: string;
//   Village: string | null;
//   Member_type: string;
//   Join_Fees: string;
//   Branch_Name: string;
// }

// interface JoiningRegisterTableProps {
//   rows: MemberRow[];
//   sortKey: string;
//   sortDir: "asc" | "desc";
//   onSort: (key: string) => void;
//   search: string;
// }

// const fmt = (v: string) =>
//   v
//     ? new Date(v).toLocaleDateString("en-IN", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//       })
//     : "—";

// const initials = (name: string) =>
//   name
//     ? name
//         .split(" ")
//         .slice(0, 2)
//         .map((w) => w[0])
//         .join("")
//         .toUpperCase()
//     : "?";

// const avatarBg = (name: string) => {
//   const palette = [
//     "bg-rose-100 text-rose-700",
//     "bg-amber-100 text-amber-700",
//     "bg-emerald-100 text-emerald-700",
//     "bg-sky-100 text-sky-700",
//     "bg-violet-100 text-violet-700",
//     "bg-teal-100 text-teal-700",
//     "bg-fuchsia-100 text-fuchsia-700",
//     "bg-orange-100 text-orange-700",
//   ];
//   let h = 0;
//   for (let i = 0; i < name.length; i++)
//     h = (h * 31 + name.charCodeAt(i)) & 0xff;
//   return palette[h % palette.length];
// };

// const MemberAvatar = ({ name }: { name?: string }) => {
//   const init = name ? initials(name) : "?";
//   return (
//     <div
//       className="h-8 w-8 rounded-2xl flex-shrink-0 flex items-center justify-center text-[13px] font-bold text-white select-none"
//       style={{
//         background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
//         boxShadow: "0 2px 8px rgba(59,130,246,0.35)",
//       }}
//     >
//       {init}
//     </div>
//   );
// };

// const MemberTypeBadge = ({ type }: { type: string }) => {
//   const isCollector = type?.toLowerCase() === "collector";
//   return (
//     <span
//       className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap border ${
//         isCollector
//           ? "bg-blue-50 border-blue-200 text-blue-700"
//           : "bg-violet-50 border-violet-200 text-violet-700"
//       }`}
//     >
//       {type}
//     </span>
//   );
// };

// // ── Column definitions ────────────────────────────────────────────────────────
// const COLUMNS = [
//   { label: "Sl", key: null, cls: "w-10 pl-6" },
//   { label: "Joining Date", key: "Adm_Date", cls: "min-w-[110px]" },
//   { label: "Member Code", key: "Member_Code", cls: "min-w-[120px]" },
//   { label: "Member Name", key: "Name", cls: "min-w-[180px]" },
//   { label: "Gurdain Name", key: "Guardian_Name", cls: "min-w-[150px]" },
//   { label: "Mobile No", key: "Mobile", cls: "min-w-[120px]" },
//   { label: "Address", key: "Village", cls: "min-w-[150px]" },
//   { label: "Member Type", key: "Member_type", cls: "min-w-[110px]" },
//   { label: "Joining Fees", key: "Join_Fees", cls: "min-w-[110px] text-right pr-4" },
//   { label: "Branch", key: "Branch_Name", cls: "min-w-[130px]" },
// ];

// const EmptyState = ({ search }: { search: string }) => (
//   <div className="flex flex-col items-center justify-center py-20 gap-2 text-slate-400">
//     <span className="text-4xl">🔍</span>
//     <p className="text-sm">
//       {search ? "No members match your search." : "No records found."}
//     </p>
//   </div>
// );

// const JoiningRegisterTable = ({
//   rows,
//   sortKey,
//   sortDir,
//   onSort,
//   search,
// }: JoiningRegisterTableProps) => {
//   const SortIcon = ({ k }: { k: string }) => (
//     <ArrowUpDown
//       className={`ml-1 h-3 w-3 flex-shrink-0 transition-opacity ${
//         sortKey === k ? "opacity-100 text-blue-500" : "opacity-25"
//       }`}
//     />
//   );

//   // ── Desktop Table ──────────────────────────────────────────────────────────
//   const DesktopTable = () => (
//     <div className="hidden md:block overflow-x-auto w-full max-w-full">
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
//                   ${cls.includes("text-right") ? "text-right pr-4" : "text-left"}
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
//               <td colSpan={10}>
//                 <EmptyState search={search} />
//               </td>
//             </tr>
//           ) : (
//             rows.map((row, i) => (
//               <tr
//                 key={row.Assoc_Id ?? i}
//                 className="group hover:bg-blue-50/30 transition-colors duration-150"
//                 style={{ borderLeft: "3px solid transparent" }}
//                 onMouseEnter={(e) =>
//                   ((e.currentTarget as HTMLElement).style.borderLeftColor =
//                     "#3b82f6")
//                 }
//                 onMouseLeave={(e) =>
//                   ((e.currentTarget as HTMLElement).style.borderLeftColor =
//                     "transparent")
//                 }
//               >
//                 {/* Sl */}
//                 <td className="py-3.5 px-3 pl-6">
//                   <span className="font-mono text-xs text-slate-400 tabular-nums">
//                     {i + 1}
//                   </span>
//                 </td>

//                 {/* Joining Date */}
//                 <td className="py-3.5 px-3">
//                   <span className="font-mono text-xs text-slate-500 whitespace-nowrap">
//                     {fmt(row.Adm_Date)}
//                   </span>
//                 </td>

//                 {/* Member Code */}
//                 <td className="py-3.5 px-3">
//                   <span className="font-mono text-xs font-bold text-blue-600 whitespace-nowrap bg-blue-50 px-2 py-0.5 rounded-md">
//                     {row.Member_Code ?? "—"}
//                   </span>
//                 </td>

//                 {/* Member Name */}
//                 <td className="py-3.5 px-3">
//                   <div className="flex items-center gap-2.5 min-w-0">
//                     <MemberAvatar name={row.Name} />
//                     <span className="text-sm font-semibold text-slate-800 truncate max-w-[180px]">
//                       {row.Name ?? "—"}
//                     </span>
//                   </div>
//                 </td>

//                 {/* Gurdain Name */}
//                 <td className="py-3.5 px-3">
//                   <span className="text-xs text-slate-600 whitespace-nowrap">
//                     {row.Guardian_Name ?? "—"}
//                   </span>
//                 </td>

//                 {/* Mobile No */}
//                 <td className="py-3.5 px-3">
//                   <span className="font-mono text-xs text-slate-600 whitespace-nowrap">
//                     {row.Mobile ?? "—"}
//                   </span>
//                 </td>

//                 {/* Address */}
//                 <td className="py-3.5 px-3">
//                   <span className="text-xs text-slate-600 truncate max-w-[150px]">
//                     {row.Village ?? "—"}
//                   </span>
//                 </td>

//                 {/* Member Type */}
//                 <td className="py-3.5 px-3">
//                   <MemberTypeBadge type={row.Member_type} />
//                 </td>

//                 {/* Joining Fees */}
//                 <td className="py-3.5 px-3 text-right pr-4 font-mono text-slate-700 font-medium">
//                   {row.Join_Fees ? `₹ ${parseFloat(row.Join_Fees).toFixed(2)}` : "₹ 0.00"}
//                 </td>

//                 {/* Branch */}
//                 <td className="py-3.5 px-3">
//                   <span className="text-xs text-slate-600 whitespace-nowrap">
//                     {row.Branch_Name ?? "—"}
//                   </span>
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

//     const META = (row: MemberRow) => [
//       { label: "Member Code", val: row.Member_Code, mono: true, accent: true },
//       { label: "Joining Date", val: fmt(row.Adm_Date), mono: true, accent: false },
//       { label: "Gurdain Name", val: row.Guardian_Name, mono: false, accent: false },
//       { label: "Mobile No", val: row.Mobile, mono: true, accent: false },
//       { label: "Address", val: row.Village ?? "—", mono: false, accent: false },
//       { label: "Member Type", val: row.Member_type, mono: false, accent: false },
//       { label: "Joining Fees", val: row.Join_Fees ? `₹ ${parseFloat(row.Join_Fees).toFixed(2)}` : "₹ 0.00", mono: true, accent: false },
//       { label: "Branch", val: row.Branch_Name, mono: false, accent: false },
//     ];

//     return (
//       <div className="flex flex-col gap-3 p-3">
//         {rows.map((row, i) => (
//           <div
//             key={row.Assoc_Id ?? i}
//             className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
//             style={{
//               animation: "fadeUp 220ms ease both",
//               animationDelay: `${i * 30}ms`,
//             }}
//           >
//             {/* Top row: avatar + name */}
//             <div className="flex items-start gap-3 mb-3">
//               <div
//                 className={`h-10 w-10 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold ${avatarBg(row.Name ?? "")}`}
//               >
//                 {initials(row.Name ?? "")}
//               </div>

//               <div className="flex-1 min-w-0">
//                 <p className="font-bold text-slate-800 text-sm leading-tight truncate">
//                   {row.Name ?? "—"}
//                 </p>
//                 {row.Guardian_Name && (
//                   <p className="text-[11px] text-slate-400 truncate mt-0.5">
//                     {row.Guardian_Name}
//                   </p>
//                 )}
//               </div>
//             </div>

//             {/* Meta grid */}
//             <div className="grid grid-cols-2 gap-x-4 gap-y-2">
//               {META(row).map(({ label, val, mono, accent }) =>
//                 val ? (
//                   <div key={label}>
//                     <p className="text-[9px] text-slate-400 uppercase tracking-widest font-bold mb-0.5">
//                       {label}
//                     </p>
//                     <p
//                       className={`text-xs font-semibold truncate
//                         ${mono ? "font-mono" : ""}
//                         ${accent ? "text-blue-600" : "text-slate-700"}
//                       `}
//                     >
//                       {val}
//                     </p>
//                   </div>
//                 ) : null,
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

//   return (
//     <>
//       <DesktopTable />
//       <div className="block md:hidden">
//         <MobileCards />
//       </div>
//     </>
//   );
// };

// export default JoiningRegisterTable;

// ─── JoiningRegisterTable.tsx ──────────────────────────────────────────────────
// Component that renders the list of joined members with specific columns.
// ─────────────────────────────────────────────────────────────────────────────

import { ArrowUpDown, Users, SearchX } from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────
export interface MemberRow {
  Assoc_Id: number;
  Name: string;
  Adm_Date: string;
  Member_Code: string;
  Guardian_Name: string;
  Mobile: string;
  Village: string | null;
  Member_type: string;
  Join_Fees: string;
  Branch_Name: string;
}

interface JoiningRegisterTableProps {
  rows: MemberRow[];
  sortKey: string;
  sortDir: "asc" | "desc";
  onSort: (key: string) => void;
  search: string;
}

const fmt = (v: string) =>
  v
    ? new Date(v).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

const initials = (name: string) =>
  name
    ? name
        .split(" ")
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
    : "?";

const avatarBg = (name: string) => {
  const palette = [
    "bg-rose-100 text-rose-700",
    "bg-amber-100 text-amber-700",
    "bg-emerald-100 text-emerald-700",
    "bg-sky-100 text-sky-700",
    "bg-violet-100 text-violet-700",
    "bg-teal-100 text-teal-700",
    "bg-fuchsia-100 text-fuchsia-700",
    "bg-orange-100 text-orange-700",
  ];
  let h = 0;
  for (let i = 0; i < name.length; i++)
    h = (h * 31 + name.charCodeAt(i)) & 0xff;
  return palette[h % palette.length];
};

const MemberAvatar = ({ name }: { name?: string }) => {
  const init = name ? initials(name) : "?";
  return (
    <div
      className="h-8 w-8 rounded-2xl flex-shrink-0 flex items-center justify-center text-[13px] font-bold text-white select-none"
      style={{
        background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
        boxShadow: "0 2px 8px rgba(59,130,246,0.35)",
      }}
    >
      {init}
    </div>
  );
};

const MemberTypeBadge = ({ type }: { type: string }) => {
  const isCollector = type?.toLowerCase() === "collector";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap border ${
        isCollector
          ? "bg-blue-50 border-blue-200 text-blue-700"
          : "bg-violet-50 border-violet-200 text-violet-700"
      }`}
    >
      {type}
    </span>
  );
};

// ── Column definitions ────────────────────────────────────────────────────────
const COLUMNS = [
  { label: "Sl", key: null, cls: "w-10 pl-6" },
  { label: "Joining Date", key: "Adm_Date", cls: "min-w-[110px]" },
  { label: "Member Name", key: "Name", cls: "min-w-[180px]" },
  { label: "Gurdain Name", key: "Guardian_Name", cls: "min-w-[150px]" },
  { label: "Address", key: "Village", cls: "min-w-[150px]" },
  { label: "Member Type", key: "Member_type", cls: "min-w-[110px]" },
  {
    label: "Joining Fees",
    key: "Join_Fees",
    cls: "min-w-[110px] text-right pr-4",
  },
  { label: "Branch", key: "Branch_Name", cls: "min-w-[130px]" },
];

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
      {search ? "No members match your search." : "No records found."}
    </p>
  </div>
);

const JoiningRegisterTable = ({
  rows,
  sortKey,
  sortDir,
  onSort,
  search,
}: JoiningRegisterTableProps) => {
  const SortIcon = ({ k }: { k: string }) => (
    <ArrowUpDown
      className={`ml-1 h-3 w-3 flex-shrink-0 transition-opacity ${
        sortKey === k ? "opacity-100 text-blue-500" : "opacity-25"
      }`}
    />
  );

  // ── Desktop Table ──────────────────────────────────────────────────────────
  const DesktopTable = () => (
    // KEY FIX: overflow-x-auto allows horizontal scroll; no overflow-hidden clipping
    <div className="hidden md:block w-full overflow-x-auto">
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
                  ${cls.includes("text-right") ? "text-right pr-4" : "text-left"}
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
                key={row.Assoc_Id ?? i}
                className="group hover:bg-blue-50/30 transition-colors duration-150"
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
                    {i + 1}
                  </span>
                </td>

                {/* Joining Date */}
                <td className="py-3.5 px-3">
                  <span className="font-mono text-xs text-slate-500 whitespace-nowrap">
                    {fmt(row.Adm_Date)}
                  </span>
                </td>

                {/* Member Name */}
                <td className="py-3.5 px-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MemberAvatar name={row.Name} />
                    <div className="min-w-0 flex flex-col gap-0.5">
                      <span className="text-sm font-semibold text-slate-800 truncate max-w-[180px] block">
                        {row.Name ?? "—"}
                      </span>
                      <div className="flex gap-0.5 text-[10px] text-slate-400 font-medium">
                        <span className="font-mono text-blue-600 bg-blue-50/80 px-1.5 py-0.5 rounded-md max-w-max text-[9px] font-bold">
                          {row.Member_Code}
                        </span>
                        <span className="font-mono text-slate-500 px-1.5 py-0.5 rounded-md max-w-max text-[9px] font-bold">
                          {row.Mobile}
                        </span>
                      </div>
                    </div>
                  </div>
                </td>

                {/* Gurdain Name */}
                <td className="py-3.5 px-3">
                  <span className="text-xs text-slate-600 whitespace-nowrap">
                    {row.Guardian_Name ?? "—"}
                  </span>
                </td>

                {/* Address */}
                <td className="py-3.5 px-3">
                  <span className="text-xs text-slate-600 truncate max-w-[150px] block">
                    {row.Village ?? "—"}
                  </span>
                </td>

                {/* Member Type */}
                <td className="py-3.5 px-3">
                  <MemberTypeBadge type={row.Member_type} />
                </td>

                {/* Joining Fees */}
                <td className="py-3.5 px-3 text-right pr-4 font-mono text-slate-700 font-medium whitespace-nowrap">
                  {row.Join_Fees
                    ? `₹ ${parseFloat(row.Join_Fees).toFixed(2)}`
                    : "₹ 0.00"}
                </td>

                {/* Branch */}
                <td className="py-3.5 px-3">
                  <span className="text-xs text-slate-600 whitespace-nowrap">
                    {row.Branch_Name ?? "—"}
                  </span>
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
      { label: "Member Code", val: row.Member_Code, mono: true, accent: true },
      {
        label: "Joining Date",
        val: fmt(row.Adm_Date),
        mono: true,
        accent: false,
      },
      {
        label: "Gurdain Name",
        val: row.Guardian_Name,
        mono: false,
        accent: false,
      },
      { label: "Mobile No", val: row.Mobile, mono: true, accent: false },
      { label: "Address", val: row.Village ?? "—", mono: false, accent: false },
      {
        label: "Member Type",
        val: row.Member_type,
        mono: false,
        accent: false,
      },
      {
        label: "Joining Fees",
        val: row.Join_Fees
          ? `₹ ${parseFloat(row.Join_Fees).toFixed(2)}`
          : "₹ 0.00",
        mono: true,
        accent: false,
      },
      { label: "Branch", val: row.Branch_Name, mono: false, accent: false },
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
            {/* Top row: avatar + name */}
            <div className="flex items-start gap-3 mb-3">
              <div
                className={`h-10 w-10 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold ${avatarBg(row.Name ?? "")}`}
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
            </div>

            {/* Meta grid */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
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

  return (
    <>
      <DesktopTable />
      <div className="block md:hidden">
        <MobileCards />
      </div>
    </>
  );
};

export default JoiningRegisterTable;
