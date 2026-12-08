import { cn } from "@/src/lib/utils";
import { Checkbox } from "@/src/components/ui/checkbox";
import {
  formatCurrency,
  formatPercentage,
} from "@/src/components/collectors/achievementDetails/utils";
import { isSelectablePayoutRow } from "@/src/container/collectors/eligiblePayoutList/Hooks";
import {
  EligiblePayoutRow,
  EligiblePayoutStatus,
} from "@/src/container/collectors/eligiblePayoutList/eligiblePayoutTypes";

const STATUS_META: Record<EligiblePayoutStatus, { label: string; cls: string }> =
  {
    eligible: {
      label: "Eligible",
      cls: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    },
    generated: {
      label: "Generated",
      cls: "bg-violet-50 text-violet-700 ring-violet-200",
    },
    not_eligible: {
      label: "Not Eligible",
      cls: "bg-red-50 text-red-700 ring-red-200",
    },
  };

function StatusBadge({ status }: { status: EligiblePayoutStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1",
        meta.cls,
      )}
    >
      {meta.label}
    </span>
  );
}

function MaxLeg({ row }: { row: EligiblePayoutRow }) {
  const value = row.maxLegPercentage;
  if (value === null) return <span className="text-slate-400">—</span>;
  const withinLimit = value <= 60 && row.teamBusiness > 0;
  return (
    <span className="inline-flex flex-col items-end leading-tight">
      <span
        className={cn(
          "font-semibold",
          withinLimit ? "text-emerald-600" : "text-red-600",
        )}
      >
        {formatPercentage(value)}
      </span>
      {row.maxLegVolume !== null && (
        <span className="text-[10px] text-slate-500">
          {formatCurrency(row.maxLegVolume)}
        </span>
      )}
      {row.otherLegsPercentage !== null && (
        <span className="text-[10px] text-blue-600">
          Others {formatPercentage(row.otherLegsPercentage)}
        </span>
      )}
    </span>
  );
}

export default function EligiblePayoutTable({
  rows,
  selectedKeys,
  onToggleRow,
  onToggleAll,
}: {
  rows: EligiblePayoutRow[];
  selectedKeys: string[];
  onToggleRow: (key: string) => void;
  onToggleAll: (keys: string[], checked: boolean) => void;
}) {
  const selectable = rows.filter(isSelectablePayoutRow).map((r) => r.key);
  const selectedHere = selectable.filter((k) => selectedKeys.includes(k));
  const allChecked =
    selectable.length > 0 && selectedHere.length === selectable.length;
  const headerState: boolean | "indeterminate" = allChecked
    ? true
    : selectedHere.length > 0
      ? "indeterminate"
      : false;

  if (!rows.length) {
    return (
      <div className="px-4 py-12 text-center text-sm text-slate-500">
        No agents in this view.
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="w-10 px-3 py-2.5">
                <Checkbox
                  checked={headerState}
                  disabled={!selectable.length}
                  onCheckedChange={(v) => onToggleAll(selectable, v === true)}
                  aria-label="Select all eligible"
                />
              </th>
              <th className="px-3 py-2.5">Agent</th>
              <th className="px-3 py-2.5">Rank</th>
              <th className="px-3 py-2.5 text-right">Self Business</th>
              <th className="px-3 py-2.5 text-right">Team Business</th>
              <th className="px-3 py-2.5 text-right">Total Business</th>
              <th className="px-3 py-2.5 text-right">Max Leg</th>
              <th className="px-3 py-2.5 text-right">Rate</th>
              <th className="px-3 py-2.5 text-right">Commission</th>
              <th className="px-3 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const canSelect = isSelectablePayoutRow(row);
              const checked = selectedKeys.includes(row.key);
              return (
                <tr
                  key={row.key}
                  onClick={() => canSelect && onToggleRow(row.key)}
                  className={cn(
                    "border-t border-slate-100 text-slate-700 transition-colors",
                    canSelect && "cursor-pointer hover:bg-slate-50",
                    checked && "bg-emerald-50/60 hover:bg-emerald-50",
                    row.status === "not_eligible" && "text-slate-500",
                  )}
                >
                  <td
                    className="px-3 py-2.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Checkbox
                      checked={checked}
                      disabled={!canSelect}
                      onCheckedChange={() => onToggleRow(row.key)}
                      aria-label={`Select ${row.name}`}
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <p className="font-semibold text-slate-800">
                      {row.name || "—"}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500">
                      {row.agentCode || "—"}
                    </p>
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {row.rankName || "—"}
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    {formatCurrency(row.selfBusiness)}
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    {formatCurrency(row.teamBusiness)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-semibold whitespace-nowrap text-slate-800">
                    {formatCurrency(row.totalBusiness)}
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    <MaxLeg row={row} />
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    {row.commRate ? formatPercentage(row.commRate) : "—"}
                  </td>
                  <td className="px-3 py-2.5 text-right font-bold whitespace-nowrap text-slate-900">
                    {row.status === "not_eligible"
                      ? "—"
                      : formatCurrency(row.commissionAmount)}
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge status={row.status} />
                    {row.reason && (
                      <p className="mt-1 max-w-[220px] text-[11px] leading-snug text-slate-500">
                        {row.reason}
                      </p>
                    )}
                    {row.status === "eligible" && row.commissionAmount <= 0 && (
                      <p className="mt-1 text-[11px] text-amber-600">
                        No commission rate set for this rank
                      </p>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-slate-100 md:hidden">
        {selectable.length > 0 && (
          <label className="flex items-center gap-2 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600">
            <Checkbox
              checked={headerState}
              onCheckedChange={(v) => onToggleAll(selectable, v === true)}
            />
            Select all eligible ({selectable.length})
          </label>
        )}
        {rows.map((row) => {
          const canSelect = isSelectablePayoutRow(row);
          const checked = selectedKeys.includes(row.key);
          return (
            <div
              key={row.key}
              onClick={() => canSelect && onToggleRow(row.key)}
              className={cn(
                "flex gap-3 px-3 py-3",
                checked && "bg-emerald-50/60",
              )}
            >
              <div className="pt-0.5" onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={checked}
                  disabled={!canSelect}
                  onCheckedChange={() => onToggleRow(row.key)}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-800">
                      {row.name || "—"}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500">
                      {row.agentCode} · {row.rankName || "—"}
                    </p>
                  </div>
                  <StatusBadge status={row.status} />
                </div>
                <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                  <span className="text-slate-500">Total Business</span>
                  <span className="text-right font-semibold text-slate-800">
                    {formatCurrency(row.totalBusiness)}
                  </span>
                  <span className="text-slate-500">Max Leg</span>
                  <span className="text-right">
                    <MaxLeg row={row} />
                  </span>
                  <span className="text-slate-500">Commission</span>
                  <span className="text-right font-bold text-slate-900">
                    {row.status === "not_eligible"
                      ? "—"
                      : `${formatCurrency(row.commissionAmount)}${
                          row.commRate ? ` @ ${formatPercentage(row.commRate)}` : ""
                        }`}
                  </span>
                </div>
                {row.reason && (
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    {row.reason}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
