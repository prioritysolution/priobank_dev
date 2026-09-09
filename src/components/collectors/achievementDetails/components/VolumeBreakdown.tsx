import * as React from "react";
import { PieChart } from "lucide-react";
import { formatPercentage } from "../utils";

interface VolumeBreakdownProps {
  overview: any;
  isEligible: boolean;
}

export default function VolumeBreakdown({
  overview,
  isEligible,
}: VolumeBreakdownProps) {
  const maxLeg = Math.min(
    Math.max(Number(overview?.Max_Leg_Percentage) || 0, 0),
    100,
  );
  const otherLeg = Math.min(
    Math.max(Number(overview?.Other_Legs_Percentage) || 0, 0),
    100,
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="mb-5 flex items-center gap-2 text-sm font-bold text-slate-800">
        <PieChart className="h-4 w-4 text-slate-400" />
        60-40 Volume Breakdown
      </h3>

      <div className="relative w-full pt-7">
        <div className="absolute left-[60%] top-0 z-20 h-full -translate-x-1/2 border-l-2 border-dashed border-slate-700">
          <span className="absolute -top-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-white px-1.5 text-[10px] font-semibold text-slate-600">
            60% Limit
          </span>
        </div>

        <div className="flex h-9 w-full overflow-hidden rounded-full bg-slate-100 shadow-inner">
          <div
            className={[
              "flex h-full items-center justify-center text-xs font-bold text-white transition-all duration-500",
              isEligible ? "bg-blue-600" : "bg-red-500",
            ].join(" ")}
            style={{ width: `${maxLeg}%` }}
          >
            {maxLeg >= 8 ? formatPercentage(maxLeg) : ""}
          </div>

          <div
            className="flex h-full items-center justify-center bg-emerald-500 text-xs font-bold text-white"
            style={{ width: `${otherLeg}%` }}
          >
            {otherLeg >= 8 ? formatPercentage(otherLeg) : ""}
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between text-[11px]">
          <span className="font-medium text-slate-600">
            Max Leg · {formatPercentage(maxLeg)}
          </span>
          <span className="font-medium text-emerald-700">
            Other Legs · {formatPercentage(otherLeg)}
          </span>
        </div>
      </div>
    </div>
  );
}