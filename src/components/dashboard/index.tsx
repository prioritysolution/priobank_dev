"use client";

import {
  UserCheck,
  Users,
  UserPlus,
  IndianRupee,
  TrendingUp,
  RefreshCw,
  Lock,
  Monitor,
  Wallet,
  PiggyBank,
  CreditCard,
  HandCoins,
  FileText,
  Banknote,
  CalendarDays,
  Activity,
  ReceiptText,
  Inbox,
  type LucideIcon,
} from "lucide-react";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { RootState } from "@/src/app/redux/configureStore";

// ─── Types ────────────────────────────────────────────────────────────────────
interface StatCard {
  title: string;
  value: string | number;
  Icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  valueColor: string;
  redirectUrl: string;
  isCurrency?: boolean;
}

interface TransData {
  amount: number;
  type_name: string;
  data_count: number;
}

interface DashboardData {
  Pend_Appl: number;
  Act_Coll: number;
  Act_Mem: number;
  Pay_AMt: string;
  Branch: number;
  Daily_Acct: number;
  Rd_Acct: number;
  Fd_Acct: number;
  Mis_Acct: number;
  Trans_Data: TransData[];
  // Deposit services (optional — from GetDashboardItem)
  Sav_Acct?: number | string;
  Savings_Acct?: number | string;
  Sb_Acct?: number | string;
  Dep_Rcpt?: number | string;
  Sav_Rcpt?: number | string;
  Sav_Wdr?: number | string;
  Dep_Wdr?: number | string;
  Sav_Bal?: number | string;
  // Loan services (optional — from GetDashboardItem)
  Loan_Appl?: number | string;
  Pend_Loan?: number | string;
  Loan_Acct?: number | string;
  Act_Loan?: number | string;
  Loan_Disb?: number | string;
  Disb_Amt?: number | string;
  Loan_Coll?: number | string;
  Loan_Coll_Amt?: number | string;
  Loan_Outs?: number | string;
  [key: string]: any;
}

interface DashboardComponentProps {
  filterDate: string;
  onFilterDateChange: (date: string) => void;
  onRefresh: () => void;
  loading?: boolean;
}

const formatDisplayDate = (ymd: string) => {
  const d = new Date(`${ymd}T00:00:00`);
  if (Number.isNaN(d.getTime())) return ymd;
  return d.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const isToday = (ymd: string) => {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return ymd === today;
};

const EmptyState = ({
  icon: Icon,
  title,
  hint,
  tone = "emerald",
}: {
  icon: LucideIcon;
  title: string;
  hint?: string;
  tone?: "emerald" | "violet";
}) => {
  const tones =
    tone === "violet"
      ? {
          wrap: "bg-violet-50 text-violet-500",
        }
      : {
          wrap: "bg-emerald-50 text-emerald-500",
        };

  return (
    <div className="flex flex-col items-center justify-center gap-2 px-4 py-12 text-center">
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tones.wrap}`}
      >
        <Icon className="h-5 w-5" strokeWidth={2} />
      </div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      {hint ? <p className="text-[11px] text-gray-400">{hint}</p> : null}
    </div>
  );
};

// ─── Row dot colors ───────────────────────────────────────────────────────────
const ROW_DOTS = [
  "bg-blue-500",
  "bg-emerald-500",
  "bg-violet-500",
  "bg-rose-500",
  "bg-amber-500",
  "bg-teal-500",
];

const pickValue = (
  row: DashboardData | Record<string, any>,
  keys: string[],
  fallback: string | number = 0,
) => {
  for (const key of keys) {
    if (
      row &&
      Object.prototype.hasOwnProperty.call(row, key) &&
      row[key] !== undefined &&
      row[key] !== null &&
      row[key] !== ""
    ) {
      return row[key] as string | number;
    }
  }
  return fallback;
};

const formatMoney = (value: string | number | null | undefined) => {
  const n = Number(String(value ?? 0).replace(/,/g, ""));
  if (Number.isNaN(n)) return String(value ?? "0");
  return n.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const receiptAmount = (row: any) => {
  const receiptCash = Number(row?.Receipt_Cash || 0);
  const receiptTransfer = Number(row?.Receipt_Transfer || 0);
  const paymentCash = Number(row?.Payment_Cash || 0);
  const paymentTransfer = Number(row?.Payment_Transfer || 0);
  const receiptTotal = receiptCash + receiptTransfer;
  const paymentTotal = paymentCash + paymentTransfer;
  if (receiptTotal > 0) return { side: "Receipt" as const, amount: receiptTotal };
  if (paymentTotal > 0) return { side: "Payment" as const, amount: paymentTotal };
  // Embedded history shapes
  if (row?.Amount != null || row?.amount != null) {
    const amt = Number(row.Amount ?? row.amount ?? 0);
    const sideRaw = String(row.Type || row.type || row.Trans_Type || "Receipt");
    return {
      side: /pay/i.test(sideRaw) ? ("Payment" as const) : ("Receipt" as const),
      amount: amt,
    };
  }
  return { side: "Receipt" as const, amount: 0 };
};

const receiptLabel = (row: any) =>
  row?.Purp_Name ||
  row?.Particulars ||
  row?.particulars ||
  row?.Type_Name ||
  row?.type_name ||
  row?.Rec_No ||
  row?.Receipt_No ||
  "—";

// ─── Stat Card — original horizontal layout ───────────────────────────────────
function StatCardItem({ card }: { card: StatCard }) {
  const { Icon } = card;
  const router = useRouter();

  const handleClick = () => {
    if (card.redirectUrl && card.redirectUrl.trim() !== "") {
      router.push(card.redirectUrl);
    }
  };

  return (
    <div
      className="group bg-white rounded-xl border border-gray-100 p-3.5 sm:p-4 flex items-center gap-3 sm:gap-3.5 cursor-pointer transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:border-gray-200"
      onClick={handleClick}
    >
      {/* Icon Box */}
      <div
        className={`w-11 h-11 sm:w-12 sm:h-12 min-w-[44px] sm:min-w-[48px] rounded-xl ${card.iconBg} flex items-center justify-center shrink-0`}
      >
        <Icon size={20} strokeWidth={2} className={card.iconColor} />
      </div>

      {/* Text */}
      <div className="min-w-0">
        <p className="text-[10px] sm:text-xs font-medium text-gray-500 leading-snug truncate">
          {card.title}
        </p>
        <p
          className={`text-lg sm:text-[22px] font-semibold mt-0.5 leading-none ${card.valueColor}`}
        >
          {card.isCurrency ? (
            <span className="inline-flex items-center gap-0.5">
              <IndianRupee
                size={16}
                strokeWidth={2.5}
                className="shrink-0 sm:size-[18px]"
              />
              {formatMoney(card.value)}
            </span>
          ) : typeof card.value === "number" ? (
            card.value.toLocaleString("en-IN")
          ) : (
            card.value
          )}
        </p>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function DashboardComponent({
  filterDate,
  onFilterDateChange,
  onRefresh,
  loading = false,
}: DashboardComponentProps) {
  const { DashboardData, ReceiptHistory, ReceiptSummary } = useSelector(
    (state: RootState) => state.dashboard,
  ) as {
    DashboardData: DashboardData[];
    ReceiptHistory: any[];
    ReceiptSummary: any;
  };

  const d = DashboardData?.[0] || ({} as DashboardData);
  const hasDashboardRow = Boolean(DashboardData?.[0]);
  const selectedIsToday = isToday(filterDate);

  const dynamicStatCards: StatCard[] = hasDashboardRow
    ? [
        {
          title: "Pending Applications",
          value: d.Pend_Appl,
          Icon: UserCheck,
          iconBg: "bg-amber-100",
          iconColor: "text-amber-600",
          valueColor: "text-amber-600",
          redirectUrl: "/collectionApproval/pendingList",
        },
        {
          title: "Active Collectors",
          value: d.Act_Coll,
          Icon: Users,
          iconBg: "bg-green-100",
          iconColor: "text-green-600",
          valueColor: "text-green-600",
          redirectUrl: "/collectors/approvedList",
        },
        {
          title: "Active Members",
          value: d.Act_Mem,
          Icon: UserPlus,
          iconBg: "bg-emerald-50",
          iconColor: "text-emerald-500",
          valueColor: "text-emerald-500",
          redirectUrl: "/members/approvedList",
        },
        {
          title: "Payment Received",
          value: d.Pay_AMt,
          Icon: IndianRupee,
          iconBg: "bg-orange-50",
          iconColor: "text-orange-500",
          valueColor: "text-orange-500",
          redirectUrl: "/collectionApproval/approvedList",
          isCurrency: true,
        },
        {
          title: "Daily Deposit",
          value: d.Daily_Acct,
          Icon: TrendingUp,
          iconBg: "bg-teal-50",
          iconColor: "text-teal-600",
          valueColor: "text-teal-600",
          redirectUrl: "/policies/approvedList?typeId=3",
        },
        {
          title: "Recurring Deposit",
          value: d.Rd_Acct,
          Icon: RefreshCw,
          iconBg: "bg-pink-50",
          iconColor: "text-pink-600",
          valueColor: "text-pink-600",
          redirectUrl: "/policies/approvedList?typeId=4",
        },
        {
          title: "Fixed Deposit",
          value: d.Fd_Acct,
          Icon: Lock,
          iconBg: "bg-rose-50",
          iconColor: "text-rose-600",
          valueColor: "text-rose-600",
          redirectUrl: "/policies/approvedList?typeId=5",
        },
        {
          title: "MIS Deposit",
          value: d.Mis_Acct,
          Icon: Monitor,
          iconBg: "bg-violet-50",
          iconColor: "text-violet-600",
          valueColor: "text-violet-600",
          redirectUrl: "/policies/approvedList?typeId=6",
        },
        // ── Deposit Services ──
        {
          title: "Savings Accounts",
          value: pickValue(d, ["Sav_Acct", "Savings_Acct", "Sb_Acct"]),
          Icon: PiggyBank,
          iconBg: "bg-sky-50",
          iconColor: "text-sky-600",
          valueColor: "text-sky-600",
          redirectUrl: "/depositServices/openSavingsAc",
        },
        {
          title: "Deposit Receipts",
          value: pickValue(d, ["Dep_Rcpt", "Sav_Rcpt", "Dep_Amt"]),
          Icon: Wallet,
          iconBg: "bg-cyan-50",
          iconColor: "text-cyan-600",
          valueColor: "text-cyan-600",
          redirectUrl: "/depositServices/depositReceipts",
        },
        {
          title: "Withdrawals",
          value: pickValue(d, ["Sav_Wdr", "Dep_Wdr", "Wdr_Amt"]),
          Icon: Banknote,
          iconBg: "bg-indigo-50",
          iconColor: "text-indigo-600",
          valueColor: "text-indigo-600",
          redirectUrl: "/depositServices/withdrawalPayments",
          isCurrency: true,
        },
        // ── Loan Services ──
        {
          title: "Loan Applications",
          value: pickValue(d, ["Loan_Appl", "Pend_Loan"]),
          Icon: FileText,
          iconBg: "bg-lime-50",
          iconColor: "text-lime-700",
          valueColor: "text-lime-700",
          redirectUrl: "/loanServices/newApplication",
        },
        {
          title: "Active Loans",
          value: pickValue(d, ["Loan_Acct", "Act_Loan"]),
          Icon: CreditCard,
          iconBg: "bg-fuchsia-50",
          iconColor: "text-fuchsia-600",
          valueColor: "text-fuchsia-600",
          redirectUrl: "/loanServices/loanDisbursement",
        },
        {
          title: "Loan Disbursement",
          value: pickValue(d, ["Loan_Disb", "Disb_Amt"]),
          Icon: HandCoins,
          iconBg: "bg-red-50",
          iconColor: "text-red-500",
          valueColor: "text-red-500",
          redirectUrl: "/loanServices/loanDisbursement",
        },
        {
          title: "Loan Collection",
          value: pickValue(d, ["Loan_Coll", "Loan_Coll_Amt"]),
          Icon: IndianRupee,
          iconBg: "bg-yellow-50",
          iconColor: "text-yellow-600",
          valueColor: "text-yellow-700",
          redirectUrl: "/loanServices/installmentCollection",
          isCurrency: true,
        },
        {
          title: "Loan Outstanding",
          value: pickValue(d, ["Loan_Outs", "Loan_Outs_Amt"]),
          Icon: CreditCard,
          iconBg: "bg-slate-100",
          iconColor: "text-slate-600",
          valueColor: "text-slate-700",
          redirectUrl: "/loanServices/accountStatement",
          isCurrency: true,
        },
      ]
    : [];

  const filteredTrans =
    d?.Trans_Data?.filter(
      (txn) =>
        txn.type_name != null &&
        txn.type_name !== "" &&
        txn.amount != null,
    ) ?? [];

  const receiptRows = Array.isArray(ReceiptHistory) ? ReceiptHistory : [];
  const receiptTotal = receiptRows.reduce((acc, row) => {
    const { amount } = receiptAmount(row);
    return acc + amount;
  }, 0);

  return (
    <div className="relative min-h-full bg-gray-100 p-4 sm:p-6 lg:p-8 font-sans">
      {loading && (
        <div className="absolute inset-0 z-10 flex items-start justify-center bg-gray-100/50 pt-24 backdrop-blur-[1px]">
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-emerald-500" />
            Loading dashboard…
          </div>
        </div>
      )}

      {/* ── Page Header ── */}
      <div className="mb-5 sm:mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800 tracking-tight">
            Dashboard
          </h1>
          <p className="text-[11px] text-gray-400 mt-0.5">
            {formatDisplayDate(filterDate)}
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 shadow-sm">
            <CalendarDays className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="sr-only">Filter date</span>
            <input
              type="date"
              value={filterDate}
              max={new Date().toISOString().split("T")[0]}
              onChange={(e) => onFilterDateChange(e.target.value)}
              className="h-7 min-w-[9.5rem] border-0 bg-transparent p-0 text-xs font-semibold text-slate-700 outline-none focus:ring-0"
            />
          </label>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            title="Refresh dashboard"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition-all hover:bg-slate-50 hover:text-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            <span className="sr-only">Refresh</span>
          </button>

          <span
            className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full border ${
              selectedIsToday
                ? "text-emerald-600 bg-emerald-50 border-emerald-200"
                : "text-amber-700 bg-amber-50 border-amber-200"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                selectedIsToday
                  ? "bg-emerald-500 animate-pulse"
                  : "bg-amber-500"
              }`}
            />
            {selectedIsToday ? "Live" : "Filtered"}
          </span>
        </div>
      </div>

      {/* ── Section Label ── */}
      <p className="text-[11px] font-medium uppercase tracking-widest text-gray-400 mb-3">
        Overview
      </p>

      {/* ── Stat Cards Grid ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-2.5 sm:gap-3 mb-6 sm:mb-7">
        {dynamicStatCards.map((card, i) => (
          <StatCardItem key={i} card={card} />
        ))}
      </div>

      {/* ── Section Label ── */}
      <p className="text-[11px] font-medium uppercase tracking-widest text-gray-400 mb-3">
        {selectedIsToday ? "Today's Transactions" : "Transactions"}
      </p>

      {/* ── Transaction Panel ── */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm mb-5 sm:mb-6">
        {/* Panel Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 border-b border-gray-100">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <Activity className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-gray-800">
                Transaction Summary
              </h2>
              <p className="text-[11px] text-gray-400 mt-0.5 hidden sm:block">
                {filteredTrans.length} transaction types
                {selectedIsToday ? " today" : ""}
              </p>
            </div>
          </div>
          <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-green-100 text-green-700">
            {selectedIsToday
              ? "Today"
              : new Date(`${filterDate}T00:00:00`).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
          </span>
        </div>

        {/* ── Mobile: stacked card rows ── */}
        <div className="sm:hidden divide-y divide-gray-50">
          {filteredTrans.length > 0 ? (
            filteredTrans.map((txn, i) => (
              <div
                key={i}
                className="px-4 py-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${ROW_DOTS[i % ROW_DOTS.length]}`}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate">
                      {txn.type_name || "Unknown"}
                    </p>
                    <p className="text-[11px] text-gray-400">
                      {(txn.data_count || 0).toLocaleString("en-IN")} entries
                    </p>
                  </div>
                </div>
                <p className="text-sm font-semibold text-green-600 shrink-0">
                  ₹ {(txn.amount || 0).toLocaleString("en-IN")}
                </p>
              </div>
            ))
          ) : (
            <EmptyState
              icon={Inbox}
              title={
                selectedIsToday
                  ? "No transactions today"
                  : "No transactions for this date"
              }
              hint="Deposit and loan activity will appear here"
            />
          )}
        </div>

        {/* ── Desktop: table ── */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50">
                {["Type", "Number", "Amount"].map((h, i) => (
                  <th
                    key={i}
                    className={`px-5 py-2.5 text-xs font-medium text-gray-400 tracking-wide border-b border-gray-100 ${
                      i === 2 ? "text-right" : "text-left"
                    }`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredTrans.length > 0 ? (
                filteredTrans.map((txn, i) => (
                  <tr
                    key={i}
                    className="border-b border-gray-50 last:border-0 hover:bg-gray-50/60 transition-colors"
                  >
                    <td className="px-5 py-3.5 text-sm">
                      <span
                        className={`inline-block w-2 h-2 rounded-full ${ROW_DOTS[i % ROW_DOTS.length]} mr-2 align-middle`}
                      />
                      <span className="font-medium text-gray-700">
                        {txn.type_name || "Unknown"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-sm font-medium text-gray-600">
                      {(txn.data_count || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-3.5 text-sm font-medium text-green-600 text-right">
                      ₹ {(txn.amount || 0).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="p-0">
                    <EmptyState
                      icon={Inbox}
                      title="No transaction data available"
                      hint="Deposit and loan activity will appear here"
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* ── Footer Total ── */}
        {filteredTrans.length > 0 ? (
          <div className="px-4 sm:px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
              Total
            </p>
            <p className="text-sm font-bold text-gray-800">
              ₹{" "}
              {filteredTrans
                .reduce((acc, t) => acc + (Number(t.amount) || 0), 0)
                .toLocaleString("en-IN")}
            </p>
          </div>
        ) : null}
      </div>

      {/* ── Receipt Transaction History ── */}
      <p className="text-[11px] font-medium uppercase tracking-widest text-gray-400 mb-3">
        Receipt Transaction History
      </p>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 border-b border-gray-100">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
              <ReceiptText className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-gray-800">
                {selectedIsToday
                  ? "Today's Receipts & Payments"
                  : "Receipts & Payments"}
              </h2>
              <p className="text-[11px] text-gray-400 mt-0.5 hidden sm:block">
                {receiptRows.length} entries
                {ReceiptSummary?.Opening != null
                  ? ` · Opening ₹ ${formatMoney(ReceiptSummary.Opening)}`
                  : ""}
              </p>
            </div>
          </div>
          <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-violet-100 text-violet-700">
            History
          </span>
        </div>

        {/* Mobile */}
        <div className="sm:hidden divide-y divide-gray-50">
          {receiptRows.length > 0 ? (
            receiptRows.map((row, i) => {
              const { side, amount } = receiptAmount(row);
              return (
                <div
                  key={i}
                  className="px-4 py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate">
                      {receiptLabel(row)}
                    </p>
                    <p className="text-[11px] text-gray-400">{side}</p>
                  </div>
                  <p
                    className={`text-sm font-semibold shrink-0 ${
                      side === "Receipt" ? "text-green-600" : "text-rose-600"
                    }`}
                  >
                    ₹ {formatMoney(amount)}
                  </p>
                </div>
              );
            })
          ) : (
            <EmptyState
              icon={ReceiptText}
              title={
                selectedIsToday
                  ? "No receipt transactions today"
                  : "No receipt transactions for this date"
              }
              hint="Receipt and payment entries will appear here"
              tone="violet"
            />
          )}
        </div>

        {/* Desktop */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50">
                {["Particulars", "Type", "Amount"].map((h, i) => (
                  <th
                    key={h}
                    className={`px-5 py-2.5 text-xs font-medium text-gray-400 tracking-wide border-b border-gray-100 ${
                      i === 2 ? "text-right" : "text-left"
                    }`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {receiptRows.length > 0 ? (
                receiptRows.map((row, i) => {
                  const { side, amount } = receiptAmount(row);
                  return (
                    <tr
                      key={i}
                      className="border-b border-gray-50 last:border-0 hover:bg-gray-50/60 transition-colors"
                    >
                      <td className="px-5 py-3.5 text-sm font-medium text-gray-700">
                        {receiptLabel(row)}
                      </td>
                      <td className="px-5 py-3.5 text-sm">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            side === "Receipt"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {side}
                        </span>
                      </td>
                      <td
                        className={`px-5 py-3.5 text-sm font-medium text-right ${
                          side === "Receipt"
                            ? "text-green-600"
                            : "text-rose-600"
                        }`}
                      >
                        ₹ {formatMoney(amount)}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={3} className="p-0">
                    <EmptyState
                      icon={ReceiptText}
                      title="No receipt transaction history available"
                      hint="Receipt and payment entries will appear here"
                      tone="violet"
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {receiptRows.length > 0 ? (
          <div className="px-4 sm:px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
              Total
            </p>
            <p className="text-sm font-bold text-gray-800">
              ₹ {formatMoney(receiptTotal)}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
