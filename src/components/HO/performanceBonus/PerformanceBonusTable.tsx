import { ArrowUpDown, Gift, Pencil } from "lucide-react";
import type { PerformanceBonusRow } from "@/src/container/HO/performanceBonus/performanceBonusTypes";
import DeleteActionButton from "@/src/common/DeleteActionButton";
import AdminOnly from "@/src/common/AdminOnly";

interface PerformanceBonusTableProps {
  rows: PerformanceBonusRow[];
  page: number;
  pageSize: number;
  sortKey: string;
  sortDir: "asc" | "desc";
  onSort: (key: string) => void;
  onEdit: (row: PerformanceBonusRow) => void;
  onDelete: (row: PerformanceBonusRow) => void;
  loading?: boolean;
}

const fmtRate = (value?: string | number | null) => {
  if (value === null || value === undefined || value === "") return "—";
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const SortIcon = ({ active }: { active: boolean }) => (
  <ArrowUpDown
    className={`ml-1 h-3 w-3 shrink-0 transition-opacity ${
      active ? "opacity-100 text-amber-500" : "opacity-25"
    }`}
  />
);

const EmptyState = () => (
  <div className="flex flex-col items-center justify-center gap-2 py-16 text-slate-400">
    <Gift className="h-10 w-10 opacity-40" />
    <p className="text-sm">No performance bonus records found.</p>
    <p className="text-xs">Click Add Bonus to create a new entry.</p>
  </div>
);

const PerformanceBonusTable = ({
  rows,
  page,
  pageSize,
  sortKey,
  onSort,
  onEdit,
  onDelete,
  loading = false,
}: PerformanceBonusTableProps) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-slate-400">
        Loading performance bonus...
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              <th className="w-12 px-3 py-2.5 pl-5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Sl
              </th>
              <th
                onClick={() => onSort("Rank_Name")}
                className="cursor-pointer px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400 hover:text-slate-600"
              >
                <span className="inline-flex items-center">
                  Rank
                  <SortIcon active={sortKey === "Rank_Name"} />
                </span>
              </th>
              <th
                onClick={() => onSort("Plan_Name")}
                className="cursor-pointer px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400 hover:text-slate-600"
              >
                <span className="inline-flex items-center">
                  Plan
                  <SortIcon active={sortKey === "Plan_Name"} />
                </span>
              </th>
              <th
                onClick={() => onSort("Comm_Rate")}
                className="cursor-pointer px-3 py-2.5 text-right text-[10.5px] font-semibold uppercase tracking-widest text-slate-400 hover:text-slate-600"
              >
                <span className="inline-flex items-center">
                  Comm Rate
                  <SortIcon active={sortKey === "Comm_Rate"} />
                </span>
              </th>
              <th
                onClick={() => onSort("Is_Active")}
                className="cursor-pointer px-3 py-2.5 text-center text-[10.5px] font-semibold uppercase tracking-widest text-slate-400 hover:text-slate-600"
              >
                <span className="inline-flex items-center">
                  Status
                  <SortIcon active={sortKey === "Is_Active"} />
                </span>
              </th>
              <th className="min-w-[100px] px-3 py-2.5 pr-5 text-center text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <EmptyState />
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr
                  key={row.Id}
                  className="transition-colors hover:bg-amber-50/50"
                >
                  <td className="px-3 py-3.5 pl-5 font-mono text-xs text-slate-400">
                    {(page - 1) * pageSize + index + 1}
                  </td>
                  <td className="px-3 py-3.5 font-medium text-slate-800">
                    {row.Rank_Name ||
                      (row.Rank_Id !== undefined && row.Rank_Id !== null
                        ? `Rank #${row.Rank_Id}`
                        : "—")}
                  </td>
                  <td className="px-3 py-3.5 font-medium text-slate-700">
                    {row.Plan_Name ||
                      (row.Plan_Id !== undefined && row.Plan_Id !== null
                        ? `Plan #${row.Plan_Id}`
                        : "—")}
                  </td>
                  <td className="px-3 py-3.5 text-right font-medium text-slate-700">
                    {fmtRate(row.Comm_Rate)}
                  </td>
                  <td className="px-3 py-3.5 text-center">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        Number(row.Is_Active) === 1
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {Number(row.Is_Active) === 1 ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-3 py-3.5 pr-5 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <AdminOnly>
                        <button
                          type="button"
                          onClick={() => onEdit(row)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-[11.5px] font-semibold text-blue-700 transition-all hover:bg-blue-100"
                        >
                          <Pencil className="h-3 w-3" />
                          Edit
                        </button>
                      </AdminOnly>
                      <DeleteActionButton onClick={() => onDelete(row)} />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 lg:hidden">
        {rows.length === 0 ? (
          <EmptyState />
        ) : (
          rows.map((row, index) => (
            <div
              key={row.Id}
              className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
            >
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-800">
                    {row.Rank_Name ||
                      (row.Rank_Id !== undefined && row.Rank_Id !== null
                        ? `Rank #${row.Rank_Id}`
                        : "—")}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    #
                    {((page - 1) * pageSize + index + 1)
                      .toString()
                      .padStart(2, "0")}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <AdminOnly>
                    <button
                      type="button"
                      onClick={() => onEdit(row)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-semibold text-blue-700"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>
                  </AdminOnly>
                  <DeleteActionButton showLabel onClick={() => onDelete(row)} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Plan
                  </p>
                  <p className="mt-1 font-semibold text-slate-700">
                    {row.Plan_Name ||
                      (row.Plan_Id !== undefined && row.Plan_Id !== null
                        ? `Plan #${row.Plan_Id}`
                        : "—")}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Comm Rate
                  </p>
                  <p className="mt-1 font-semibold text-slate-700">
                    {fmtRate(row.Comm_Rate)}
                  </p>
                </div>
                <div className="col-span-2 rounded-lg bg-slate-50 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Status
                  </p>
                  <p className="mt-1 font-semibold text-slate-700">
                    {Number(row.Is_Active) === 1 ? "Active" : "Inactive"}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
};

export default PerformanceBonusTable;
