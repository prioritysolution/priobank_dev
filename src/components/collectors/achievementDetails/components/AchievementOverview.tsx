import * as React from "react";
import { CheckCircle2, User, XCircle } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { formatCurrency, formatPercentage } from "../utils";

interface AchievementOverviewProps {
  overview: any;
  isEligible: boolean;
}

export default function AchievementOverview({
  overview,
  isEligible,
}: AchievementOverviewProps) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="flex flex-col justify-center rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
              <User className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-base font-bold leading-tight text-slate-800">
                {overview?.Name || "Branch Overview"}
              </h3>
              <p className="mt-0.5 font-mono text-xs text-slate-500">
                {overview?.Agent_Code || "ALL AGENTS"}
              </p>
            </div>
          </div>
        </div>

        <div
          className={cn(
            "flex flex-col justify-center rounded-xl border p-4 shadow-sm",
            isEligible
              ? "border-emerald-200 bg-emerald-50"
              : "border-red-200 bg-red-50",
          )}
        >
          <p className="mb-1 text-xs font-bold uppercase tracking-wider opacity-70">
            Eligibility Status
          </p>

          <div className="flex items-center gap-3">
            {isEligible ? (
              <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-600" />
            ) : (
              <XCircle className="h-8 w-8 shrink-0 text-red-600" />
            )}

            <div>
              <h3
                className={cn(
                  "text-xl font-black leading-none",
                  isEligible ? "text-emerald-700" : "text-red-700",
                )}
              >
                {isEligible ? "ELIGIBLE" : "NOT ELIGIBLE"}
              </h3>
              <p
                className={cn(
                  "mt-1 text-[11px] font-medium",
                  isEligible ? "text-emerald-600" : "text-red-600",
                )}
              >
                Max Leg: {formatPercentage(overview?.Max_Leg_Percentage)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center rounded-xl border border-slate-200 bg-slate-800 p-4 text-white shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Total Group Volume
          </p>
          <h3 className="mt-1 text-3xl font-black text-emerald-400">
            {formatCurrency(overview?.Total_Group_Volume)}
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <MetricCard
          label="Max Leg Volume"
          value={formatCurrency(overview?.Max_Leg_Volume)}
        />
        <MetricCard
          label="Max Leg Percentage"
          value={formatPercentage(overview?.Max_Leg_Percentage)}
          valueClassName={
            Number(overview?.Max_Leg_Percentage) <= 60
              ? "text-emerald-600"
              : "text-red-600"
          }
        />
        <MetricCard
          label="Other Legs Percentage"
          value={formatPercentage(overview?.Other_Legs_Percentage)}
          valueClassName="text-blue-600"
        />
      </div>
    </>
  );
}

function MetricCard({
  label,
  value,
  valueClassName = "text-slate-800",
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className={cn("mt-1 text-xl font-black", valueClassName)}>
        {value}
      </p>
    </div>
  );
}