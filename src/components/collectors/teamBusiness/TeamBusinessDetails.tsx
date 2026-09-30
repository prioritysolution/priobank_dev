"use client";

import React, { useMemo, useRef } from "react";
import { format, parseISO } from "date-fns";
import {
  BriefcaseBusiness,
  CalendarDays,
  FileText,
  Loader2,
  User,
} from "lucide-react";

interface TeamBusinessDetailsProps {
  selectedAgent: any;
  teamBusinessData: any;
  mainPersonBusinessData?: any;
  detailsLoading?: boolean;
}

type TableTone = "blue" | "emerald";

const SUMMARY_VISIBLE_ROWS = 10;
const SUMMARY_ROW_HEIGHT = 32;
const SUMMARY_BODY_HEIGHT =
  SUMMARY_VISIBLE_ROWS * SUMMARY_ROW_HEIGHT;

const DETAILS_VISIBLE_ROWS = 10;
const DETAILS_ROW_HEIGHT = 34;
const DETAILS_BODY_HEIGHT =
  DETAILS_VISIBLE_ROWS * DETAILS_ROW_HEIGHT;

/* ============================================================
   HELPERS
============================================================ */

const toNumber = (value: unknown): number => {
  if (value === null || value === undefined || value === "") return 0;

  const numberValue =
    typeof value === "number"
      ? value
      : Number(String(value).replace(/,/g, ""));

  return Number.isFinite(numberValue) ? numberValue : 0;
};

const formatAmountTable = (amount: unknown): string =>
  toNumber(amount).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatAmountRupee = (amount: unknown): string =>
  `₹${formatAmountTable(amount)}`;

const formatDate = (
  dateValue: string | null | undefined,
): string => {
  if (!dateValue) return "—";

  try {
    return format(parseISO(dateValue), "dd MMM yyyy");
  } catch {
    return dateValue;
  }
};

const getPlanName = (item: any): string =>
  item?.Plan_Name ?? item?.plan_name ?? "—";

const getAmount = (item: any): unknown =>
  item?.Amount ?? item?.amount ?? 0;

const getCommission = (item: any): unknown =>
  item?.Commission ?? item?.commission ?? 0;

const getTransactionDate = (item: any): string =>
  item?.Trans_Date ?? item?.trans_date ?? "";

const getPolicyNumber = (item: any): string =>
  item?.Policy_No ?? item?.policy_no ?? "—";

const getMemberName = (item: any): string =>
  item?.Member_Name ?? item?.member_name ?? "—";

/* ============================================================
   EMPTY / LOADING
============================================================ */

const EmptyState = ({
  message,
}: {
  message: string;
}) => (
  <div className="flex min-h-[96px] items-center justify-center px-4 py-6 text-center">
    <div>
      <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-slate-100">
        <FileText className="h-4 w-4 text-slate-300" />
      </div>

      <p className="mt-2 text-[11px] font-medium text-slate-500">
        {message}
      </p>
    </div>
  </div>
);

const DetailsLoading = ({
  selectedAgent,
}: {
  selectedAgent: any;
}) => {
  const agentName =
    selectedAgent?.name ||
    selectedAgent?.Name ||
    "selected agent";

  return (
    <div className="flex min-h-[280px] w-full items-center justify-center rounded-xl border border-slate-200 bg-white">
      <div className="text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-blue-50">
          <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
        </div>

        <p className="mt-3 text-sm font-semibold text-slate-700">
          Loading business details
        </p>

        <p className="mt-1 max-w-[260px] text-[11px] leading-5 text-slate-400">
          Fetching business information for{" "}
          <span className="font-medium text-slate-500">
            {agentName}
          </span>
          .
        </p>
      </div>
    </div>
  );
};

/* ============================================================
   SUMMARY TABLE
   - Always visible
   - 10 rows visible
   - scroll after 10 rows
============================================================ */

const SummaryTable = ({
  title,
  data,
  tone = "blue",
}: {
  title: string;
  data: any[];
  tone?: TableTone;
}) => {
  const totalAmount = useMemo(
    () =>
      data.reduce(
        (sum, item) =>
          sum + toNumber(getAmount(item)),
        0,
      ),
    [data],
  );

  const totalCommission = useMemo(
    () =>
      data.reduce(
        (sum, item) =>
          sum + toNumber(getCommission(item)),
        0,
      ),
    [data],
  );

  const iconClass =
    tone === "emerald"
      ? "bg-emerald-50 text-emerald-700"
      : "bg-blue-50 text-blue-700";

  return (
    <section className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex min-h-12 items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconClass}`}
          >
            <FileText className="h-4 w-4" />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-[12px] font-bold text-slate-800">
              {title}
            </h3>

            <p className="mt-0.5 text-[9px] text-slate-400">
              Business by plan
            </p>
          </div>
        </div>

        <span className="shrink-0 rounded-md bg-white px-2 py-1 text-[9px] font-semibold text-slate-500 ring-1 ring-slate-200">
          {data.length}{" "}
          {data.length === 1 ? "Plan" : "Plans"}
        </span>
      </div>

      {/* Header */}
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(90px,120px)_minmax(90px,120px)] border-b border-slate-200 bg-white px-3 py-2 text-[10px] font-semibold text-slate-500">
        <span>Plan Name</span>
        <span className="text-right">Amount</span>
        <span className="text-right">Commission</span>
      </div>

      {/* Grows with rows, scrolls after 10 */}
      <div
        className="overflow-y-auto"
        style={{
          maxHeight: `${SUMMARY_BODY_HEIGHT}px`,
        }}
      >
        {data.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {data.map((item, index) => (
              <div
                key={`${getPlanName(item)}-${index}`}
                className="grid h-8 grid-cols-[minmax(0,1fr)_minmax(90px,120px)_minmax(90px,120px)] items-center px-3 text-[11px] transition hover:bg-slate-50"
              >
                <span className="min-w-0 truncate font-medium text-slate-700">
                  {getPlanName(item)}
                </span>

                <span className="whitespace-nowrap text-right font-mono text-slate-700">
                  ₹
                  {formatAmountTable(
                    getAmount(item),
                  )}
                </span>

                <span className="whitespace-nowrap text-right font-mono font-medium text-emerald-600">
                  ₹
                  {formatAmountTable(
                    getCommission(item),
                  )}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState message="No summary data available" />
        )}
      </div>

      {/* Total */}
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(90px,120px)_minmax(90px,120px)] border-t border-slate-200 bg-slate-50 px-3 py-2.5 text-[11px] font-semibold">
        <span className="text-slate-700">Total</span>

        <span className="text-right font-mono text-slate-800">
          ₹{formatAmountTable(totalAmount)}
        </span>

        <span className="text-right font-mono text-emerald-600">
          ₹{formatAmountTable(totalCommission)}
        </span>
      </div>
    </section>
  );
};

/* ============================================================
   DETAILS TABLE
   - Full width
   - 10 rows visible
   - scroll after 10 rows
============================================================ */

const DetailsTable = ({
  title,
  data,
  accent = "blue",
}: {
  title: string;
  data: any[];
  accent?: TableTone;
}) => {
  const totalAmount = useMemo(
    () =>
      data.reduce(
        (sum, item) =>
          sum + toNumber(getAmount(item)),
        0,
      ),
    [data],
  );

  const totalCommission = useMemo(
    () =>
      data.reduce(
        (sum, item) =>
          sum + toNumber(getCommission(item)),
        0,
      ),
    [data],
  );

  const iconClass =
    accent === "emerald"
      ? "bg-emerald-50 text-emerald-700"
      : "bg-blue-50 text-blue-700";

  return (
    <section className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex min-h-12 items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconClass}`}
          >
            <FileText className="h-4 w-4" />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-[12px] font-bold text-slate-800">
              {title}
            </h3>

            <p className="mt-0.5 text-[9px] text-slate-400">
              Policy-level transactions
            </p>
          </div>
        </div>

        <span className="shrink-0 rounded-md bg-white px-2 py-1 text-[9px] font-semibold text-slate-500 ring-1 ring-slate-200">
          {data.length}{" "}
          {data.length === 1 ? "Record" : "Records"}
        </span>
      </div>

      {/* Table heading */}
      <div className="grid grid-cols-[18%_13%_17%_24%_14%_14%] border-b border-slate-200 bg-white px-2.5 py-2 text-[10px] font-semibold text-slate-500">
        <span className="truncate">Plan</span>
        <span className="truncate">Date</span>
        <span className="truncate">Policy No.</span>
        <span className="truncate">Member</span>
        <span className="truncate text-right">Amount</span>
        <span className="truncate text-right">Commission</span>
      </div>

      {/* Grows with rows, scrolls after 10; only vertical scroll */}
      <div
        className="overflow-y-auto"
        style={{
          maxHeight: `${DETAILS_BODY_HEIGHT}px`,
        }}
      >
        {data.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {data.map((item, index) => (
              <div
                key={`${getPolicyNumber(item)}-${index}`}
                className="grid h-[34px] grid-cols-[18%_13%_17%_24%_14%_14%] items-center px-2.5 text-[10px] transition hover:bg-slate-50"
              >
                <span className="min-w-0 truncate pr-1 font-medium text-slate-700">
                  {getPlanName(item)}
                </span>

                <span className="min-w-0 truncate pr-1 text-slate-600">
                  <span className="inline-flex min-w-0 max-w-full items-center gap-1">
                    <CalendarDays className="h-3 w-3 shrink-0 text-slate-400" />
                    <span className="truncate">
                      {formatDate(getTransactionDate(item))}
                    </span>
                  </span>
                </span>

                <span className="min-w-0 truncate pr-1 font-mono text-[9px] text-slate-600">
                  {getPolicyNumber(item)}
                </span>

                <span className="min-w-0 truncate pr-1 font-medium text-slate-700">
                  {getMemberName(item)}
                </span>

                <span className="min-w-0 truncate text-right font-mono text-[9px] font-medium text-slate-700">
                  ₹{formatAmountTable(getAmount(item))}
                </span>

                <span className="min-w-0 truncate text-right font-mono text-[9px] font-medium text-emerald-600">
                  ₹{formatAmountTable(getCommission(item))}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState message="No business records available" />
        )}
      </div>

      {/* Total */}
      <div className="grid grid-cols-[18%_13%_17%_24%_14%_14%] border-t border-slate-200 bg-slate-50 px-2.5 py-2.5 text-[10px] font-semibold">
        <span className="col-span-4 text-slate-700">Total</span>

        <span className="truncate text-right font-mono text-slate-800">
          ₹{formatAmountTable(totalAmount)}
        </span>

        <span className="truncate text-right font-mono text-emerald-600">
          ₹{formatAmountTable(totalCommission)}
        </span>
      </div>
    </section>
  );
};

/* ============================================================
   SECTION NAVIGATION
============================================================ */

const SectionNav = ({
  refs,
}: {
  refs: {
    total: React.RefObject<HTMLDivElement | null>;
    newBusiness: React.RefObject<HTMLDivElement | null>;
    renewal: React.RefObject<HTMLDivElement | null>;
    newDetails: React.RefObject<HTMLDivElement | null>;
    renewalDetails: React.RefObject<HTMLDivElement | null>;
  };
}) => {
  const items = [
    ["total", "Total Business"],
    ["newBusiness", "New Business"],
    ["renewal", "Renewal Business"],
    ["newDetails", "New Details"],
    ["renewalDetails", "Renewal Details"],
  ] as const;

  const scrollTo = (
    key: (typeof items)[number][0],
  ) => {
    refs[key].current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="sticky top-0 z-30 -mx-1 overflow-x-auto border-y border-slate-200 bg-white/95 px-1 py-2 backdrop-blur">
      <div className="flex min-w-max items-center gap-1.5">
        {items.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => scrollTo(key)}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};

/* ============================================================
   MAIN
============================================================ */

export default function TeamBusinessDetails({
  selectedAgent,
  teamBusinessData,
  mainPersonBusinessData,
  detailsLoading = false,
}: TeamBusinessDetailsProps) {
  const totalRef = useRef<HTMLDivElement>(null);
  const newBusinessRef = useRef<HTMLDivElement>(null);
  const renewalRef = useRef<HTMLDivElement>(null);
  const newDetailsRef = useRef<HTMLDivElement>(null);
  const renewalDetailsRef =
    useRef<HTMLDivElement>(null);

  if (!selectedAgent) {
    return (
      <div className="flex min-h-[280px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-6 text-center">
        <div>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
            <User className="h-5 w-5 text-slate-300" />
          </div>

          <p className="mt-3 text-sm font-semibold text-slate-600">
            No Agent Selected
          </p>

          <p className="mx-auto mt-1 max-w-[260px] text-[11px] leading-5 text-slate-400">
            Select an agent from the hierarchy to
            view their business performance.
          </p>
        </div>
      </div>
    );
  }

  if (detailsLoading) {
    return (
      <DetailsLoading
        selectedAgent={selectedAgent}
      />
    );
  }

  const summaries =
    teamBusinessData?.business_summaries ?? {};

  const businessDetails =
    teamBusinessData?.business_details ?? {};

  const totalSummary =
    teamBusinessData?.total_summary ?? {};

  const totalSelfSummary =
    summaries?.total_self_summary ?? [];

  const totalTeamSummary =
    summaries?.total_team_summary ?? [];

  const newSelfSummary =
    summaries?.new_self_summary ?? [];

  const newTeamSummary =
    summaries?.new_team_summary ?? [];

  const renewalSelfSummary =
    summaries?.renewal_self_summary ?? [];

  const renewalTeamSummary =
    summaries?.renewal_team_summary ?? [];

  const newBusiness =
    businessDetails?.new_business ?? [];

  const renewalBusiness =
    businessDetails?.renewal_business ?? [];

  const totalBusiness =
    totalSummary?.Total_Business ?? 0;

  const selfCommission =
    totalSummary?.Self_Commission ?? 0;

  const teamCommission =
    totalSummary?.Total_Team_Commission ?? 0;

  const totalCommission =
    totalSummary?.Total_Commission ?? 0;

  const agentName =
    selectedAgent?.name ||
    selectedAgent?.Name ||
    "Unknown Agent";

  const agentCode =
    selectedAgent?.agent_code ||
    selectedAgent?.Agent_Code ||
    "—";

  const rank =
    selectedAgent?.rank ||
    selectedAgent?.Rank ||
    "—";

  return (
    <div
      id="team-business-details-top"
      className="flex w-full flex-col gap-3"
    >
      {/* ======================================================
          AGENT HEADER
      ====================================================== */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600 ring-1 ring-blue-100">
              <User className="h-4 w-4" />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h2 className="truncate text-sm font-bold text-slate-800">
                  {agentName}
                </h2>

                <span className="shrink-0 rounded-md bg-blue-50 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-blue-700">
                  {agentCode}
                </span>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] text-slate-500">
                <span>
                  Rank{" "}
                  <span className="font-semibold text-slate-700">
                    {rank}
                  </span>
                </span>

                {teamBusinessData?.from_date &&
                  teamBusinessData?.to_date && (
                    <span className="whitespace-nowrap text-slate-500">
                      {formatDate(
                        teamBusinessData.from_date,
                      )}{" "}
                      –{" "}
                      {formatDate(
                        teamBusinessData.to_date,
                      )}
                    </span>
                  )}
              </div>
            </div>
          </div>

          <div className="shrink-0 rounded-lg border border-emerald-100 bg-emerald-50/60 px-3 py-2">
            <p className="text-[8px] font-semibold uppercase tracking-wider text-emerald-600">
              Total Business
            </p>

            <p className="mt-0.5 font-mono text-sm font-bold text-emerald-700">
              {formatAmountRupee(totalBusiness)}
            </p>
          </div>
        </div>
      </section>

      {/* ======================================================
          COMMISSION SUMMARY
      ====================================================== */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-3.5 py-2.5">
          <h3 className="text-xs font-bold text-slate-800">
            Commission Summary
          </h3>

          <p className="mt-0.5 text-[10px] text-slate-400">
            Commission generated during the selected period
          </p>
        </div>

        <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="px-3 py-2.5">
            <p className="text-[8px] font-semibold uppercase tracking-wider text-slate-400">
              Self
            </p>

            <p className="mt-1 font-mono text-sm font-bold text-slate-700">
              {formatAmountRupee(
                selfCommission,
              )}
            </p>
          </div>

          <div className="px-3 py-2.5">
            <p className="text-[8px] font-semibold uppercase tracking-wider text-slate-400">
              Team
            </p>

            <p className="mt-1 font-mono text-sm font-bold text-slate-700">
              {formatAmountRupee(
                teamCommission,
              )}
            </p>
          </div>

          <div className="bg-emerald-50/40 px-3 py-2.5">
            <p className="text-[8px] font-semibold uppercase tracking-wider text-emerald-600">
              Total
            </p>

            <p className="mt-1 font-mono text-sm font-bold text-emerald-700">
              {formatAmountRupee(
                totalCommission,
              )}
            </p>
          </div>
        </div>
      </section>

      {/* ======================================================
          QUICK NAVIGATION
      ====================================================== */}

      <SectionNav
        refs={{
          total: totalRef,
          newBusiness: newBusinessRef,
          renewal: renewalRef,
          newDetails: newDetailsRef,
          renewalDetails: renewalDetailsRef,
        }}
      />

      {/* ======================================================
          TOTAL BUSINESS
          Self + Team side by side
      ====================================================== */}

      <section
        ref={totalRef}
        className="scroll-mt-3 rounded-xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="border-b border-slate-200 px-3.5 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <BriefcaseBusiness className="h-4 w-4" />
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-800">
                Total Business
              </h3>

              <p className="mt-0.5 text-[10px] text-slate-400">
                Self and team business shown together
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 p-3">
          <SummaryTable
            title="Total Self Business"
            data={totalSelfSummary}
            tone="blue"
          />

          <SummaryTable
            title="Total Team Business"
            data={totalTeamSummary}
            tone="blue"
          />
        </div>
      </section>

      {/* ======================================================
          NEW BUSINESS
          Self + Team side by side
      ====================================================== */}

      <section
        ref={newBusinessRef}
        className="scroll-mt-3 rounded-xl border border-blue-100 bg-white shadow-sm"
      >
        <div className="border-b border-blue-100 bg-blue-50/40 px-3.5 py-3">
          <h3 className="text-sm font-bold text-blue-800">
            New Business
          </h3>

          <p className="mt-0.5 text-[10px] text-blue-600/70">
            Self and team new business shown together
          </p>
        </div>

        <div className="flex flex-col gap-3 p-3">
          <SummaryTable
            title="New Self Business"
            data={newSelfSummary}
            tone="blue"
          />

          <SummaryTable
            title="New Team Business"
            data={newTeamSummary}
            tone="blue"
          />
        </div>
      </section>

      {/* ======================================================
          RENEWAL BUSINESS
          Self + Team side by side
      ====================================================== */}

      <section
        ref={renewalRef}
        className="scroll-mt-3 rounded-xl border border-emerald-100 bg-white shadow-sm"
      >
        <div className="border-b border-emerald-100 bg-emerald-50/40 px-3.5 py-3">
          <h3 className="text-sm font-bold text-emerald-800">
            Renewal Business
          </h3>

          <p className="mt-0.5 text-[10px] text-emerald-700/70">
            Self and team renewal business shown together
          </p>
        </div>

        <div className="flex flex-col gap-3 p-3">
          <SummaryTable
            title="Renewal Self Business"
            data={renewalSelfSummary}
            tone="emerald"
          />

          <SummaryTable
            title="Renewal Team Business"
            data={renewalTeamSummary}
            tone="emerald"
          />
        </div>
      </section>

      {/* ======================================================
          COMPLETE BUSINESS DETAILS
          Full width: New first, then Renewal
      ====================================================== */}

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-3.5 py-3">
          <h3 className="text-sm font-bold text-slate-800">
            Complete Business Details
          </h3>

          <p className="mt-0.5 text-[10px] text-slate-400">
            Complete policy-level transaction details
          </p>
        </div>

        <div className="flex flex-col gap-4 p-3">
          {/* NEW DETAILS */}
          <div
            ref={newDetailsRef}
            className="scroll-mt-3"
          >
            <div className="mb-2 flex items-start justify-between gap-3">
              <div>
                <h4 className="text-xs font-bold text-blue-800">
                  New Business Details
                </h4>

                <p className="mt-0.5 text-[10px] text-slate-400">
                  {newBusiness.length}{" "}
                  {newBusiness.length === 1
                    ? "record"
                    : "records"}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById(
                      "team-business-details-top",
                    )
                    ?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    })
                }
                className="text-[10px] font-semibold text-slate-400 transition hover:text-blue-600"
              >
                ↑ Top
              </button>
            </div>

            <DetailsTable
              title="New Business"
              data={newBusiness}
              accent="blue"
            />
          </div>

          {/* RENEWAL DETAILS */}
          <div
            ref={renewalDetailsRef}
            className="scroll-mt-3"
          >
            <div className="mb-2 flex items-start justify-between gap-3">
              <div>
                <h4 className="text-xs font-bold text-emerald-800">
                  Renewal Business Details
                </h4>

                <p className="mt-0.5 text-[10px] text-slate-400">
                  {renewalBusiness.length}{" "}
                  {renewalBusiness.length === 1
                    ? "record"
                    : "records"}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById(
                      "team-business-details-top",
                    )
                    ?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    })
                }
                className="text-[10px] font-semibold text-slate-400 transition hover:text-emerald-600"
              >
                ↑ Top
              </button>
            </div>

            <DetailsTable
              title="Renewal Business"
              data={renewalBusiness}
              accent="emerald"
            />
          </div>
        </div>
      </section>
    </div>
  );
}