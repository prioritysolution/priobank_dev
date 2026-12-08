import { ArrowUpDown, Pencil, Landmark } from "lucide-react";
import type { DepositeSchemeRow } from "@/src/container/HO/depositeScheme/depositeSchemeTypes";
import DeleteActionButton from "@/src/common/DeleteActionButton";
import AdminOnly from "@/src/common/AdminOnly";

interface DepositeSchemeTableProps {
  rows: DepositeSchemeRow[];
  page: number;
  pageSize: number;
  sortKey: string;
  sortDir: "asc" | "desc";
  onSort: (key: string) => void;
  onEdit: (row: DepositeSchemeRow) => void;
  onDelete: (row: DepositeSchemeRow) => void;
  loading?: boolean;
}

const fmtMoney = (value?: string | number | null) => {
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
  <div className="flex flex-col items-center justify-center py-16 gap-2.5 text-slate-400">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
      <Landmark className="h-5 w-5" strokeWidth={2} />
    </div>
    <p className="text-sm font-medium text-slate-500">
      No deposit schemes found.
    </p>
  </div>
);

const DepositeSchemeTable = ({
  rows,
  page,
  pageSize,
  sortKey,
  onSort,
  onEdit,
  onDelete,
  loading = false,
}: DepositeSchemeTableProps) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-slate-400">
        Loading deposit schemes...
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              <th className="w-12 px-3 py-2.5 pl-5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Sl
              </th>
              <th
                onClick={() => onSort("Prod_Name")}
                className="cursor-pointer px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400 hover:text-slate-600"
              >
                <span className="inline-flex items-center">
                  Product Name
                  <SortIcon active={sortKey === "Prod_Name"} />
                </span>
              </th>
              <th
                onClick={() => onSort("Short_Name")}
                className="cursor-pointer px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400 hover:text-slate-600"
              >
                <span className="inline-flex items-center">
                  Short Name
                  <SortIcon active={sortKey === "Short_Name"} />
                </span>
              </th>
              <th
                onClick={() => onSort("RoI")}
                className="cursor-pointer px-3 py-2.5 text-right text-[10.5px] font-semibold uppercase tracking-widest text-slate-400 hover:text-slate-600"
              >
                <span className="inline-flex items-center">
                  RoI
                  <SortIcon active={sortKey === "RoI"} />
                </span>
              </th>
              <th
                onClick={() => onSort("Min_Amount")}
                className="cursor-pointer px-3 py-2.5 text-right text-[10.5px] font-semibold uppercase tracking-widest text-slate-400 hover:text-slate-600"
              >
                <span className="inline-flex items-center">
                  Min Amount
                  <SortIcon active={sortKey === "Min_Amount"} />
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
                <td colSpan={7}>
                  <EmptyState />
                </td>
              </tr>
            ) : (
              rows.map((row, index) => {
                const isActive =
                  row.Is_Active === 1 ||
                  row.Is_Active === "1" ||
                  row.Is_Active === undefined ||
                  row.Is_Active === null;

                return (
                  <tr
                    key={row.Product_Id}
                    className="transition-colors hover:bg-amber-50/50"
                  >
                    <td className="px-3 py-3.5 pl-5 font-mono text-xs text-slate-400">
                      {(page - 1) * pageSize + index + 1}
                    </td>
                    <td className="px-3 py-3.5 font-medium text-slate-800">
                      {row.Prod_Name || "—"}
                    </td>
                    <td className="px-3 py-3.5 text-slate-700">
                      {row.Short_Name || "—"}
                    </td>
                    <td className="px-3 py-3.5 text-right font-medium text-slate-700">
                      {row.RoI ?? "—"}%
                    </td>
                    <td className="px-3 py-3.5 text-right font-medium text-slate-700">
                      ₹ {fmtMoney(row.Min_Amount)}
                    </td>
                    <td className="px-3 py-3.5 text-center">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {isActive ? "Active" : "Inactive"}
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
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 md:hidden">
        {rows.length === 0 ? (
          <EmptyState />
        ) : (
          rows.map((row, index) => (
            <div
              key={row.Product_Id}
              className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
            >
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-800">
                    {row.Prod_Name || "—"}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    #{((page - 1) * pageSize + index + 1).toString().padStart(2, "0")}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <AdminOnly>
                    <button
                      type="button"
                      onClick={() => onEdit(row)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-700"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </AdminOnly>
                  <DeleteActionButton showLabel onClick={() => onDelete(row)} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Short Name
                  </p>
                  <p className="mt-1 font-semibold text-slate-700">
                    {row.Short_Name || "—"}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    RoI
                  </p>
                  <p className="mt-1 font-semibold text-slate-700">
                    {row.RoI ?? "—"}%
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Min Amount
                  </p>
                  <p className="mt-1 font-semibold text-slate-700">
                    ₹ {fmtMoney(row.Min_Amount)}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Status
                  </p>
                  <p className="mt-1 font-semibold text-slate-700">
                    {row.Is_Active === 0 || row.Is_Active === "0"
                      ? "Inactive"
                      : "Active"}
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

export default DepositeSchemeTable;
