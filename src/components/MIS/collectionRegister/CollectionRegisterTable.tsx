import { ArrowUpDown, Receipt, SearchX } from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────
export interface CollectionRow {
  Receipt_Id: number;
  Rec_Date: string;
  Policy_Type: string;
  Plan_Name: string;
  Policy_No: string;
  Name: string | null;
  EMI_Count: number | null;
  Recpt_Amount: string;
  Trans_Mode: string;
  Branch_Name?: string;
}

interface CollectionRegisterTableProps {
  rows: CollectionRow[];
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

// ── Column definitions ────────────────────────────────────────────────────────
const COLUMNS = [
  { label: "Sl", key: null, cls: "w-10 pl-6" },
  { label: "Collection Date", key: "Rec_Date", cls: "min-w-[120px]" },
  { label: "Policy Type", key: "Policy_Type", cls: "min-w-[180px]" },
  { label: "Member Name", key: "Name", cls: "min-w-[180px]" },
  {
    label: "Installment No",
    key: "EMI_Count",
    cls: "min-w-[100px] text-center",
  },
  { label: "Amount", key: "Recpt_Amount", cls: "min-w-[110px] text-right" },
  {
    label: "Collection Mode",
    key: "Trans_Mode",
    cls: "min-w-[130px] text-center",
  },
  { label: "Branch", key: "Branch_Name", cls: "min-w-[130px]" },
];

const EmptyState = ({ search }: { search: string }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-2.5 text-slate-400">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
      {search ? (
        <SearchX className="h-5 w-5" strokeWidth={2} />
      ) : (
        <Receipt className="h-5 w-5" strokeWidth={2} />
      )}
    </div>
    <p className="text-sm font-medium text-slate-500">
      {search ? "No records match your search." : "No records found."}
    </p>
  </div>
);

const CollectionRegisterTable = ({
  rows,
  sortKey,
  sortDir,
  onSort,
  search,
}: CollectionRegisterTableProps) => {
  const SortIcon = ({ k }: { k: string }) => (
    <ArrowUpDown
      className={`ml-1 h-3 w-3 flex-shrink-0 transition-opacity ${
        sortKey === k ? "opacity-100 text-blue-500" : "opacity-25"
      }`}
    />
  );

  // ── Desktop Table ──────────────────────────────────────────────────────────
  const DesktopTable = () => (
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
                  ${cls.includes("text-right") ? "text-right pr-4" : cls.includes("text-center") ? "text-center" : "text-left"}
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
                key={row.Receipt_Id ?? i}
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

                {/* Collection Date */}
                <td className="py-3.5 px-3">
                  <span className="font-mono text-xs text-slate-500 whitespace-nowrap">
                    {fmt(row.Rec_Date)}
                  </span>
                </td>

                {/* Policy Type, Plan and Policy No merged */}
                <td className="py-3.5 px-3">
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="text-xs text-slate-700 font-semibold truncate max-w-[180px] block">
                      {row.Policy_Type ?? "—"}
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium truncate max-w-[180px] block">
                      plan:- {row.Plan_Name ?? "—"}
                    </span>
                    <span className="font-mono text-blue-600 bg-blue-50/80 rounded-md text-[9px] font-bold max-w-max">
                      policy no:- {row.Policy_No}
                    </span>
                  </div>
                </td>

                {/* Member Name */}
                <td className="py-3.5 px-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MemberAvatar name={row.Name ?? ""} />
                    <span className="text-sm font-semibold text-slate-800 truncate max-w-[180px] block">
                      {row.Name ?? "—"}
                    </span>
                  </div>
                </td>

                {/* Installment No */}
                <td className="py-3.5 px-3 text-center font-mono text-xs text-slate-600">
                  {row.EMI_Count !== null && row.EMI_Count !== undefined
                    ? row.EMI_Count
                    : "—"}
                </td>

                {/* Amount */}
                <td className="py-3.5 px-3 text-right font-mono text-slate-700 font-medium">
                  {row.Recpt_Amount
                    ? `₹ ${parseFloat(row.Recpt_Amount).toFixed(2)}`
                    : "₹ 0.00"}
                </td>

                {/* Collection Mode */}
                <td className="py-3.5 px-3 text-center">
                  <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
                    {row.Trans_Mode ?? "—"}
                  </span>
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

    const META = (row: CollectionRow) => [
      { label: "Policy No", val: row.Policy_No, mono: true, accent: true },
      {
        label: "Collection Date",
        val: fmt(row.Rec_Date),
        mono: true,
        accent: false,
      },
      {
        label: "Policy Type",
        val: row.Policy_Type,
        mono: false,
        accent: false,
      },
      { label: "Plan", val: row.Plan_Name, mono: false, accent: false },
      {
        label: "Installment No",
        val:
          row.EMI_Count !== null && row.EMI_Count !== undefined
            ? row.EMI_Count.toString()
            : "—",
        mono: true,
        accent: false,
      },
      {
        label: "Amount",
        val: row.Recpt_Amount
          ? `₹ ${parseFloat(row.Recpt_Amount).toFixed(2)}`
          : "₹ 0.00",
        mono: true,
        accent: false,
      },
      {
        label: "Collection Mode",
        val: row.Trans_Mode ?? "—",
        mono: false,
        accent: false,
      },
      {
        label: "Branch",
        val: row.Branch_Name ?? "—",
        mono: false,
        accent: false,
      },
    ];

    return (
      <div className="flex flex-col gap-3 p-3">
        {rows.map((row, i) => (
          <div
            key={row.Receipt_Id ?? i}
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

export default CollectionRegisterTable;
