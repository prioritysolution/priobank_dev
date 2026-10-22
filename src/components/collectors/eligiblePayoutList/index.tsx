"use client";

import { useMemo, useState } from "react";
import { Loader2, Search, Sparkles, X } from "lucide-react";

import {
  PageHeader,
  PageSection,
  PageShell,
  PageShellContent,
} from "@/src/components/shared";
import { Button } from "@/src/components/ui/button";
import { cn } from "@/src/lib/utils";
import { formatCurrency } from "@/src/components/collectors/achievementDetails/utils";
import { EligiblePayoutListState } from "@/src/container/collectors/eligiblePayoutList/Hooks";
import { EligiblePayoutTab } from "@/src/container/collectors/eligiblePayoutList/eligiblePayoutTypes";

import EligiblePayoutFilters, { MONTH_NAMES } from "./EligiblePayoutFilters";
import EligiblePayoutSummary from "./EligiblePayoutSummary";
import EligiblePayoutTable from "./EligiblePayoutTable";
import GenerateCommissionDialog from "./GenerateCommissionDialog";

const TABS: { id: EligiblePayoutTab; label: string }[] = [
  { id: "eligible", label: "Eligible" },
  { id: "generated", label: "Generated" },
  { id: "not_eligible", label: "Not Eligible" },
  { id: "all", label: "All" },
];

export default function EligiblePayoutListComponent({
  state,
}: {
  state: EligiblePayoutListState;
}) {
  const {
    rows,
    loading,
    hasSearched,
    period,
    selectedKeys,
    selectedRows,
    toggleRow,
    toggleAll,
    clearSelection,
    openConfirm,
  } = state;

  const [tab, setTab] = useState<EligiblePayoutTab>("eligible");

  const counts = useMemo(
    () => ({
      all: rows.length,
      eligible: rows.filter((r) => r.status === "eligible").length,
      generated: rows.filter((r) => r.status === "generated").length,
      not_eligible: rows.filter((r) => r.status === "not_eligible").length,
    }),
    [rows],
  );

  const visibleRows = useMemo(
    () => (tab === "all" ? rows : rows.filter((r) => r.status === tab)),
    [rows, tab],
  );

  const selectedCommission = selectedRows.reduce(
    (t, r) => t + r.commissionAmount,
    0,
  );

  const periodLabel = period
    ? `${MONTH_NAMES[period.month - 1] ?? ""} ${period.year}`
    : "";

  return (
    <PageShell className="h-full min-w-0 max-w-full overflow-hidden">
      <PageHeader
        eyebrow="Collectors Management"
        title="Eligible Payout List"
        description="Review business achievement eligibility and generate monthly commission."
      />

      <PageShellContent className="min-w-0 max-w-full">
        <PageSection
          title="Payout Period"
          description="Choose the branch and month to evaluate agent achievement."
          padding="md"
        >
          <EligiblePayoutFilters state={state} />
        </PageSection>

        {loading && (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-16">
            <Loader2 className="h-7 w-7 animate-spin text-slate-400" />
            <p className="text-sm text-slate-500">
              Calculating achievement for {periodLabel || "selected period"}...
            </p>
          </div>
        )}

        {!loading && !hasSearched && (
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <p className="text-sm font-semibold text-slate-700">
              Select a month and click View List
            </p>
            <p className="max-w-sm text-xs text-slate-500">
              Agents who meet the business target and 60-40 ratio will be
              listed here for commission generation.
            </p>
          </div>
        )}

        {!loading && hasSearched && (
          <>
            <EligiblePayoutSummary rows={rows} />

            <PageSection
              title={`Agents — ${periodLabel}`}
              description="Only eligible agents with a pending commission can be selected."
              padding="none"
              action={
                <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
                  {TABS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTab(t.id)}
                      className={cn(
                        "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors",
                        tab === t.id
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-slate-500 hover:text-slate-800",
                      )}
                    >
                      {t.label}
                      <span
                        className={cn(
                          "rounded-full px-1.5 text-[10px]",
                          tab === t.id
                            ? "bg-slate-900 text-white"
                            : "bg-slate-200 text-slate-600",
                        )}
                      >
                        {counts[t.id]}
                      </span>
                    </button>
                  ))}
                </div>
              }
            >
              <EligiblePayoutTable
                rows={visibleRows}
                selectedKeys={selectedKeys}
                onToggleRow={toggleRow}
                onToggleAll={toggleAll}
              />
            </PageSection>

            {selectedRows.length > 0 && (
              <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/95 px-4 py-3 shadow-lg backdrop-blur">
                <div className="flex items-center gap-3 text-sm">
                  <span className="font-bold text-emerald-800">
                    {selectedRows.length} agent(s) selected
                  </span>
                  <span className="text-emerald-700">
                    Commission{" "}
                    <strong>{formatCurrency(selectedCommission)}</strong>
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={clearSelection}
                    className="gap-1.5 bg-white"
                  >
                    <X className="h-4 w-4" />
                    Clear
                  </Button>
                  <Button
                    type="button"
                    onClick={openConfirm}
                    className="gap-2 bg-emerald-600 hover:bg-emerald-700"
                  >
                    <Sparkles className="h-4 w-4" />
                    Generate Commission
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </PageShellContent>

      <GenerateCommissionDialog state={state} />
    </PageShell>
  );
}
