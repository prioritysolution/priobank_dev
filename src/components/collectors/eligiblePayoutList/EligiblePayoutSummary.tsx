import { BadgeCheck, CircleSlash, IndianRupee, Users, Wallet } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { formatCurrency } from "@/src/components/collectors/achievementDetails/utils";
import { EligiblePayoutRow } from "@/src/container/collectors/eligiblePayoutList/eligiblePayoutTypes";

export default function EligiblePayoutSummary({
  rows,
}: {
  rows: EligiblePayoutRow[];
}) {
  const eligible = rows.filter((r) => r.status === "eligible");
  const generated = rows.filter((r) => r.status === "generated");
  const notEligible = rows.filter((r) => r.status === "not_eligible");
  const sum = (list: EligiblePayoutRow[], key: keyof EligiblePayoutRow) =>
    list.reduce((t, r) => t + (Number(r[key]) || 0), 0);

  const cards = [
    {
      label: "Total Agents",
      value: String(rows.length),
      sub: `${formatCurrency(sum(rows, "totalBusiness"))} business`,
      icon: Users,
      tone: "bg-blue-50 text-blue-600",
    },
    {
      label: "Eligible (Pending)",
      value: String(eligible.length),
      sub: `${formatCurrency(sum(eligible, "commissionAmount"))} payable`,
      icon: BadgeCheck,
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Already Generated",
      value: String(generated.length),
      sub: `${formatCurrency(sum(generated, "commissionAmount"))} generated`,
      icon: Wallet,
      tone: "bg-violet-50 text-violet-600",
    },
    {
      label: "Not Eligible",
      value: String(notEligible.length),
      sub: "60-40 rule or target not met",
      icon: CircleSlash,
      tone: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map(({ label, value, sub, icon: Icon, tone }) => (
        <div
          key={label}
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
        >
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
              tone,
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              {label}
            </p>
            <p className="text-lg font-black leading-tight text-slate-800">
              {value}
            </p>
            <p className="truncate text-[11px] text-slate-500">{sub}</p>
          </div>
        </div>
      ))}

      <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-800 p-3.5 text-white shadow-sm sm:col-span-2 xl:col-span-1">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-emerald-400">
          <IndianRupee className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Total Commission
          </p>
          <p className="truncate text-lg font-black leading-tight text-emerald-400">
            {formatCurrency(
              sum(eligible, "commissionAmount") +
                sum(generated, "commissionAmount"),
            )}
          </p>
          <p className="text-[11px] text-slate-400">Eligible + generated</p>
        </div>
      </div>
    </div>
  );
}
