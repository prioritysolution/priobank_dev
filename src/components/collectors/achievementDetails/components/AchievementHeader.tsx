import * as React from "react";
import { Printer } from "lucide-react";
import { Button } from "@/src/components/ui/button";

interface AchievementHeaderProps {
  achievementData: any;
  overview: any;
  onPrint: () => void;
}

export default function AchievementHeader({
  achievementData,
  overview,
  onPrint,
}: AchievementHeaderProps) {
  return (
    <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border pb-2">
      <div className="min-w-0">
        <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-600">
          Collectors Management
        </p>
        <h1 className="truncate text-lg font-semibold leading-tight text-slate-800 sm:text-xl">
          Achievement Details
        </h1>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          Achievement and 60-40 eligibility analysis.
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onPrint}
        disabled={!achievementData || !overview}
        className="shrink-0 gap-2"
        title={
          !achievementData
            ? "Load achievement data first"
            : "Print achievement report"
        }
      >
        <Printer />
        Print Report
      </Button>
    </div>
  );
}