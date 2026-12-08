import { Wallet } from "lucide-react";
import type { SavingsAcListRow } from "@/src/container/depositServices/savingsAcList/savingsAcListTypes";
import DeleteActionButton from "@/src/common/DeleteActionButton";
import EditActionButton from "@/src/common/EditActionButton";

type Props = {
  rows?: SavingsAcListRow[];
  loading?: boolean;
  isFiltered?: boolean;
  onEdit: (row: SavingsAcListRow) => void;
  onDelete: (row: SavingsAcListRow) => void;
};

const fmtDate = (value?: string | null) => {
  if (!value) return "—";
  const datePart = String(value).trim().split(" ")[0];
  const parsed = new Date(datePart);
  if (Number.isNaN(parsed.getTime())) return String(value);
  const dd = String(parsed.getDate()).padStart(2, "0");
  const mm = String(parsed.getMonth() + 1).padStart(2, "0");
  const yyyy = parsed.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
};

const fmtHolder = (code?: string | null, name?: string | null) => {
  const c = String(code || "").trim();
  const n = String(name || "").trim();
  if (c && n) return `${c} - ${n}`;
  return c || n || "—";
};

const EmptyState = ({ isFiltered = false }: { isFiltered?: boolean }) => (
  <div className="flex flex-col items-center justify-center gap-2 py-16 text-slate-400">
    <Wallet className="h-10 w-10 opacity-40" />
    {isFiltered ? (
      <>
        <p className="text-sm">No accounts match the selected filters.</p>
        <p className="text-xs">Change the filters or click Reset.</p>
      </>
    ) : (
      <p className="text-sm">No savings accounts found.</p>
    )}
  </div>
);

const SavingsAcListTable = ({
  rows = [],
  loading = false,
  isFiltered = false,
  onEdit,
  onDelete,
}: Props) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-slate-400">
        Loading savings accounts...
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[860px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              <th className="w-12 px-3 py-2.5 pl-5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Sl
              </th>
              <th className="px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Account No
              </th>
              <th className="px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Type
              </th>
              <th className="px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Opening Date
              </th>
              <th className="px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                First Joint Holder
              </th>
              <th className="px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Joint Holder
              </th>
              <th className="w-28 px-3 py-2.5 pr-5 text-center text-[10.5px] font-semibold uppercase tracking-widest text-slate-400">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <EmptyState isFiltered={isFiltered} />
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr
                  key={row.Account_Id ?? `${row.Account_No}-${index}`}
                  className="transition-colors hover:bg-amber-50/50"
                >
                  <td className="px-3 py-3.5 pl-5 font-mono text-xs text-slate-400">
                    {index + 1}
                  </td>
                  <td className="px-3 py-3.5 font-semibold text-slate-800">
                    {row.Account_No ?? "—"}
                  </td>
                  <td className="px-3 py-3.5 text-slate-700">
                    {row.Prod_Name || row.Short_Name || "—"}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">
                    {fmtDate(row.Open_Date)}
                  </td>
                  <td className="px-3 py-3.5 text-slate-700">
                    {row.Member_Code_Name ||
                      fmtHolder(row.Member_Code, row.Member_Name)}
                  </td>
                  <td className="px-3 py-3.5 text-slate-700">
                    {fmtHolder(row.Joint_Member_Code, row.Joint_Member_Name)}
                  </td>
                  <td className="px-3 py-3.5 pr-5 text-center">
                    <div className="inline-flex items-center gap-1.5">
                      <EditActionButton onClick={() => onEdit(row)} />
                      <DeleteActionButton onClick={() => onDelete(row)} />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 md:hidden">
        {rows.length === 0 ? (
          <div className="sm:col-span-2">
            <EmptyState isFiltered={isFiltered} />
          </div>
        ) : (
          rows.map((row, index) => (
            <div
              key={row.Account_Id ?? `${row.Account_No}-${index}`}
              className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
            >
              <div className="mb-3 min-w-0">
                <p className="truncate text-sm font-bold text-slate-800">
                  A/c {row.Account_No ?? "—"}
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  #{String(index + 1).padStart(2, "0")} ·{" "}
                  {row.Prod_Name || row.Short_Name || "—"}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Opening Date
                  </p>
                  <p className="mt-1 font-semibold text-slate-700">
                    {fmtDate(row.Open_Date)}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Type
                  </p>
                  <p className="mt-1 font-semibold text-slate-700">
                    {row.Prod_Name || row.Short_Name || "—"}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2 sm:col-span-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    First Joint Holder
                  </p>
                  <p className="mt-1 font-semibold text-slate-700">
                    {row.Member_Code_Name ||
                      fmtHolder(row.Member_Code, row.Member_Name)}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2 sm:col-span-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Joint Holder
                  </p>
                  <p className="mt-1 font-semibold text-slate-700">
                    {fmtHolder(row.Joint_Member_Code, row.Joint_Member_Name)}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex justify-end gap-2 border-t border-slate-100 pt-3">
                <EditActionButton showLabel onClick={() => onEdit(row)} />
                <DeleteActionButton showLabel onClick={() => onDelete(row)} />
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
};

export default SavingsAcListTable;
