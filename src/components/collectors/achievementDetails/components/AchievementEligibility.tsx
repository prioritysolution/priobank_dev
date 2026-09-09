import * as React from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { formatPercentage } from "../utils";

interface AchievementEligibilityProps {
  overview: any;
  isEligible: boolean;
}

export default function AchievementEligibility({
  overview,
  isEligible,
}: AchievementEligibilityProps) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border p-4",
        isEligible
          ? "border-emerald-200 bg-emerald-50"
          : "border-red-200 bg-red-50",
      )}
    >
      {isEligible ? (
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
      ) : (
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
      )}

      <div>
        <h4
          className={cn(
            "text-sm font-bold",
            isEligible ? "text-emerald-800" : "text-red-800",
          )}
        >
          {isEligible
            ? "Achievement Eligible"
            : "Achievement Not Eligible"}
        </h4>

        <p
          className={cn(
            "mt-1 text-xs",
            isEligible ? "text-emerald-700" : "text-red-700",
          )}
        >
          Maximum leg percentage is{" "}
          <strong>{formatPercentage(overview?.Max_Leg_Percentage)}</strong>{" "}
          and other legs contribute{" "}
          <strong>{formatPercentage(overview?.Other_Legs_Percentage)}</strong>.
        </p>
      </div>
    </div>
  );
}