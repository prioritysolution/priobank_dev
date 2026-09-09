import * as React from "react";
import { Loader2, PieChart } from "lucide-react";

export function AchievementLoading() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-slate-100 bg-slate-50/50 py-20 text-slate-500">
      <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
      <p className="text-sm font-medium">Loading Achievement Details...</p>
    </div>
  );
}

export function AchievementEmpty() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-slate-100 bg-slate-50/50 py-20 text-slate-400">
      <PieChart className="h-12 w-12 text-slate-300" />
      <p className="text-sm font-semibold">No achievement data found</p>
      <p className="text-xs text-slate-400">
        Select an agent and date range, then click View.
      </p>
    </div>
  );
}