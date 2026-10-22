// ─── ReceiptPaymentTable.tsx ─────────────────────────────────────────────────
// Buttery smooth Receipt & Payment table — responsive, clean, production-ready
// ─────────────────────────────────────────────────────────────────────────────
"use client";

import { useState } from "react";
import { Download, Printer } from "lucide-react";
import PreviewReport from "./PreviewReport";

// ── Types ─────────────────────────────────────────────────────────────────────
interface ReceiptPaymentRow {
  id: string;
  particulars: string;
  cash?: number;
  transfer?: number;
  type: "receipt" | "payment";
  /** Breakdown line (principal / interest) shown under its parent; excluded from totals. */
  isSub?: boolean;
}

interface ApiDataFormat {
  Purp_Name: string;
  Receipt_Cash: string;
  Receipt_Transfer: string;
  Payment_Cash: string;
  Payment_Transfer: string;
  Receipt_Cash_Prn?: string;
  Receipt_Cash_Intt?: string;
  Receipt_Transfer_Prn?: string;
  Receipt_Transfer_Intt?: string;
}

interface SummaryData {
  Opening: string;
  Receipt_Cash_Total: string;
  Receipt_Transfer_Total: string;
  Payment_Cash_Total: string;
  Payment_Transfer_Total: string;
  Closing: string;
}

interface CombinedData {
  details: ApiDataFormat[];
  summary: SummaryData;
}

interface ReceiptPaymentTableProps {
  receiptData?: ReceiptPaymentRow[];
  paymentData?: ReceiptPaymentRow[];
  apiData?: (CombinedData | { summary: SummaryData })[];
  openingBalance: number;
  closingBalance: number;
  onPrint?: () => void;
  onExport?: () => void;
  branchName?: string;
  date?: string;
}

// ── Utility Functions ─────────────────────────────────────────────────────────
const formatCurrency = (amount: number | undefined): string => {
  if (amount === undefined || amount === null) return "";
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

const sumField = (data: ReceiptPaymentRow[], field: "cash" | "transfer") =>
  data.reduce((s, r) => (r.isSub ? s : s + (r[field] || 0)), 0);

const grandTotal = (data: ReceiptPaymentRow[]) =>
  data.reduce(
    (s, r) => (r.isSub ? s : s + (r.cash || 0) + (r.transfer || 0)),
    0,
  );

const hasSplitValue = (value?: string) =>
  value !== undefined && value !== null && value !== "";

// Transform API data to component format
const transformApiData = (
  apiData: ApiDataFormat[],
): { receipts: ReceiptPaymentRow[]; payments: ReceiptPaymentRow[] } => {
  const receipts: ReceiptPaymentRow[] = [];
  const payments: ReceiptPaymentRow[] = [];

  if (!apiData || !Array.isArray(apiData)) {
    return { receipts, payments };
  }

  apiData.forEach((item, index) => {
    // Add receipt entry if there are receipt amounts
    if (
      parseFloat(item.Receipt_Cash) > 0 ||
      parseFloat(item.Receipt_Transfer) > 0
    ) {
      receipts.push({
        id: `receipt-${index}`,
        particulars: item.Purp_Name,
        cash: parseFloat(item.Receipt_Cash) || 0,
        transfer: parseFloat(item.Receipt_Transfer) || 0,
        type: "receipt",
      });

      const hasSplit = [
        item.Receipt_Cash_Prn,
        item.Receipt_Cash_Intt,
        item.Receipt_Transfer_Prn,
        item.Receipt_Transfer_Intt,
      ].some(hasSplitValue);

      if (hasSplit) {
        receipts.push(
          {
            id: `receipt-${index}-prn`,
            particulars: "Principal",
            cash: parseFloat(item.Receipt_Cash_Prn ?? "") || 0,
            transfer: parseFloat(item.Receipt_Transfer_Prn ?? "") || 0,
            type: "receipt",
            isSub: true,
          },
          {
            id: `receipt-${index}-intt`,
            particulars: "Interest",
            cash: parseFloat(item.Receipt_Cash_Intt ?? "") || 0,
            transfer: parseFloat(item.Receipt_Transfer_Intt ?? "") || 0,
            type: "receipt",
            isSub: true,
          },
        );
      }
    }

    // Add payment entry if there are payment amounts
    if (
      parseFloat(item.Payment_Cash) > 0 ||
      parseFloat(item.Payment_Transfer) > 0
    ) {
      payments.push({
        id: `payment-${index}`,
        particulars: item.Purp_Name,
        cash: parseFloat(item.Payment_Cash) || 0,
        transfer: parseFloat(item.Payment_Transfer) || 0,
        type: "payment",
      });
    }
  });

  return { receipts, payments };
};

// ── Principal / Interest breakdown helpers ────────────────────────────────────
const BreakdownPill = ({ label }: { label: string }) => {
  const isInterest = /interest/i.test(label);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
        isInterest
          ? "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
          : "bg-sky-50 text-sky-700 ring-1 ring-sky-200"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isInterest ? "bg-amber-500" : "bg-sky-500"
        }`}
      />
      {label}
    </span>
  );
};

const SubNumCell = ({ value }: { value?: number }) => (
  <td className="py-1.5 px-3 text-right font-mono text-[13px] tabular-nums">
    {value ? (
      <span className="text-slate-600">₹{formatCurrency(value)}</span>
    ) : (
      <span className="text-slate-300">—</span>
    )}
  </td>
);

// ── Mobile Card Section ───────────────────────────────────────────────────────
const MobileSection = ({
  title,
  data,
  type,
}: {
  title: string;
  data: ReceiptPaymentRow[];
  type: "receipt" | "payment";
}) => {
  const isReceipt = type === "receipt";
  const cashTotal = sumField(data, "cash");
  const transferTotal = sumField(data, "transfer");
  const total = grandTotal(data);

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden mb-3">
      {/* Section Header */}
      <div
        className={`px-4 py-2.5 border-b border-slate-200 flex items-center gap-2 ${
          isReceipt ? "bg-teal-50" : "bg-orange-50"
        }`}
      >
        <span
          className={`inline-block w-2 h-2 rounded-full ${
            isReceipt ? "bg-teal-500" : "bg-orange-500"
          }`}
        />
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      </div>

      <div className="divide-y divide-slate-100">
        {data.length === 0 ? (
          <p className="text-center text-slate-400 text-sm py-6">No entries</p>
        ) : (
          data.map((row) =>
            row.isSub ? (
              <div
                key={row.id}
                className="border-t-0! bg-teal-50/40 px-4 pb-2 pt-0"
              >
                <div className="ml-1 flex items-center justify-between gap-3 border-l-2 border-teal-300 py-1.5 pl-3">
                  <BreakdownPill label={row.particulars} />
                  <div className="flex gap-4 text-right font-mono text-[13px] tabular-nums text-slate-600">
                    {row.cash ? (
                      <span>
                        <span className="mr-1 font-sans text-[10px] uppercase text-slate-400">
                          Cash
                        </span>
                        ₹{formatCurrency(row.cash)}
                      </span>
                    ) : null}
                    {row.transfer ? (
                      <span>
                        <span className="mr-1 font-sans text-[10px] uppercase text-slate-400">
                          Trf
                        </span>
                        ₹{formatCurrency(row.transfer)}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : (
            <div key={row.id} className="px-4 py-3">
              <p className="mb-2 text-sm font-medium text-slate-800">
                {row.particulars}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-50 rounded-lg px-3 py-1.5">
                  <p className="text-[10px] uppercase tracking-wide text-slate-400 mb-0.5">
                    Cash
                  </p>
                  <p className="text-sm font-mono font-semibold text-slate-700">
                    {row.cash ? `₹${formatCurrency(row.cash)}` : "—"}
                  </p>
                </div>
                <div className="bg-slate-50 rounded-lg px-3 py-1.5">
                  <p className="text-[10px] uppercase tracking-wide text-slate-400 mb-0.5">
                    Transfer
                  </p>
                  <p className="text-sm font-mono font-semibold text-slate-700">
                    {row.transfer ? `₹${formatCurrency(row.transfer)}` : "—"}
                  </p>
                </div>
              </div>
            </div>
            ),
          )
        )}
      </div>

      {/* Totals Footer */}
      <div className="bg-slate-50 border-t border-slate-200 px-4 py-3 space-y-1.5">
        <div className="flex justify-between text-xs text-slate-500">
          <span>Cash sub-total</span>
          <span className="font-mono">₹{formatCurrency(cashTotal)}</span>
        </div>
        <div className="flex justify-between text-xs text-slate-500">
          <span>Transfer sub-total</span>
          <span className="font-mono">₹{formatCurrency(transferTotal)}</span>
        </div>
        <div
          className={`flex justify-between text-sm font-semibold pt-1.5 border-t border-slate-200 ${
            isReceipt ? "text-teal-700" : "text-orange-700"
          }`}
        >
          <span>Grand total</span>
          <span className="font-mono">₹{formatCurrency(total)}</span>
        </div>
      </div>
    </div>
  );
};

// ── Main Component ─────────────────────────────────────────────────────────────
const ReceiptPaymentTable = ({
  receiptData,
  paymentData,
  apiData,
  openingBalance,
  closingBalance,
  onPrint,
  onExport,
  branchName,
  date,
}: ReceiptPaymentTableProps) => {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedReceiptData, setSelectedReceiptData] = useState<any>(null);

  // Transform API data if provided, otherwise use existing data
  let finalReceiptData = receiptData || [];
  let finalPaymentData = paymentData || [];
  let summaryData: SummaryData | null = null;

  console.log("apiData", apiData);

  if (apiData && Array.isArray(apiData) && apiData.length >= 2) {
    // apiData is an array where [0] has details and [1] has summary
    const detailsData = apiData[0] as CombinedData;
    const summaryDataElement = apiData[1] as { summary: SummaryData };

    const transformed = transformApiData(detailsData?.details || []);
    finalReceiptData = transformed.receipts;
    finalPaymentData = transformed.payments;
    summaryData = summaryDataElement?.summary || null;
  }
  // Use summary data if available, otherwise calculate from transformed data
  const rcash = summaryData
    ? parseFloat(summaryData.Receipt_Cash_Total)
    : sumField(finalReceiptData, "cash");
  const rtrans = summaryData
    ? parseFloat(summaryData.Receipt_Transfer_Total)
    : sumField(finalReceiptData, "transfer");
  const pcash = summaryData
    ? parseFloat(summaryData.Payment_Cash_Total)
    : sumField(finalPaymentData, "cash");
  const ptrans = summaryData
    ? parseFloat(summaryData.Payment_Transfer_Total)
    : sumField(finalPaymentData, "transfer");

  // Calculate grand totals using summary data if available
  const openingBalanceAmt = summaryData
    ? parseFloat(summaryData.Opening)
    : openingBalance;
  const closingBalanceAmt = summaryData
    ? parseFloat(summaryData.Closing)
    : closingBalance;

  const rgrand = rcash + rtrans + openingBalanceAmt;
  const pgrand = pcash + ptrans + closingBalanceAmt;

  const handlePrint = () => {
    // Prepare table data for the preview with actual calculated values
    const tableData = {
      receiptData: finalReceiptData,
      paymentData: finalPaymentData,
      openingBalance: openingBalanceAmt,
      closingBalance: closingBalanceAmt,
      date: new Date().toISOString().split("T")[0], // Current date
      reportNumber: `RPT-${Date.now()}`,
    };

    setSelectedReceiptData(tableData);
    setIsPreviewOpen(true);
  };

  const maxRows = Math.max(finalReceiptData.length, finalPaymentData.length);

  // ── Empty cell helper ────────────────────────────────────────────────────────
  const NumCell = ({
    value,
    className = "",
  }: {
    value?: number;
    className?: string;
  }) => (
    <td
      className={`py-2.5 px-3 text-right text-sm font-mono tabular-nums ${className}`}
    >
      {value ? (
        <span className="text-slate-700">₹{formatCurrency(value)}</span>
      ) : (
        <span className="text-slate-300">—</span>
      )}
    </td>
  );

  return (
    <>
      {/* ── Desktop View (lg+) ───────────────────────────────────────────────── */}
      <div className="hidden lg:block">
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="text-sm font-semibold text-slate-800">
                Receipt &amp; payment statement
              </h2>
              <span className="text-[11px] font-medium bg-teal-50 text-teal-700 border border-teal-200 rounded px-2 py-0.5">
                Receipts
              </span>
              <span className="text-[11px] font-medium bg-orange-50 text-orange-700 border border-orange-200 rounded px-2 py-0.5">
                Payments
              </span>
            </div>
            <div className="flex gap-2">
              {onExport && (
                <button
                  onClick={onExport}
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg px-3 py-1.5 transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export
                </button>
              )}
              {onPrint && (
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg px-3 py-1.5 transition-colors"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </button>
              )}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <colgroup>
                <col className="w-[28%]" />
                <col className="w-[10%]" />
                <col className="w-[10%]" />
                <col className="w-px" />
                <col className="w-[28%]" />
                <col className="w-[10%]" />
                <col className="w-[10%]" />
              </colgroup>
              <thead>
                {/* First row - Main headers */}
                <tr className="border-b border-slate-200">
                  <th
                    colSpan={3}
                    className="py-2.5 px-3 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500"
                  >
                    Receipts
                  </th>
                  <td className="p-0 bg-slate-200 w-px" />
                  <th
                    colSpan={3}
                    className="py-2.5 px-3 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500"
                  >
                    Payments
                  </th>
                </tr>
                {/* Second row - Column headers */}
                <tr className="border-b border-slate-200">
                  {/* Receipt side */}
                  <th className="py-2.5 px-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Particulars
                  </th>
                  <th className="py-2.5 px-3 text-right text-[11px] font-semibold uppercase tracking-wide text-teal-700 bg-teal-50">
                    Cash
                  </th>
                  <th className="py-2.5 px-3 text-right text-[11px] font-semibold uppercase tracking-wide text-teal-700 bg-teal-50">
                    Transfer
                  </th>
                  {/* Divider */}
                  <td className="p-0 bg-slate-200 w-px" />
                  {/* Payment side */}
                  <th className="py-2.5 px-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Particulars
                  </th>
                  <th className="py-2.5 px-3 text-right text-[11px] font-semibold uppercase tracking-wide text-orange-700 bg-orange-50">
                    Cash
                  </th>
                  <th className="py-2.5 px-3 text-right text-[11px] font-semibold uppercase tracking-wide text-orange-700 bg-orange-50">
                    Transfer
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {/* Data rows */}
                {maxRows === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-10 text-center text-sm text-slate-400"
                    >
                      No entries available
                    </td>
                  </tr>
                ) : (
                  Array.from({ length: maxRows }).map((_, i) => {
                    const r = finalReceiptData[i];
                    const p = finalPaymentData[i];
                    const isLastSub = r?.isSub && !finalReceiptData[i + 1]?.isSub;
                    const blankPayment = r?.isSub && !p;
                    return (
                      <tr
                        key={i}
                        className={`transition-colors ${
                          r?.isSub
                            ? "border-t-0! bg-teal-50/40"
                            : "hover:bg-slate-50/60"
                        }`}
                      >
                        {r?.isSub ? (
                          <>
                            <td className={`py-0 pl-5 pr-3 ${isLastSub ? "pb-1.5" : ""}`}>
                              <div className="flex items-center gap-2 border-l-2 border-teal-300 py-1.5 pl-3">
                                <BreakdownPill label={r.particulars} />
                              </div>
                            </td>
                            <SubNumCell value={r.cash} />
                            <SubNumCell value={r.transfer} />
                          </>
                        ) : (
                          <>
                            <td className="py-2.5 px-3 text-sm text-slate-800">
                              {r?.particulars ?? ""}
                            </td>
                            <NumCell value={r?.cash} />
                            <NumCell value={r?.transfer} />
                          </>
                        )}
                        <td className="p-0 bg-slate-100 w-px" />
                        {blankPayment ? (
                          <td colSpan={3} />
                        ) : (
                          <>
                            <td className="py-2.5 px-3 text-sm text-slate-800">
                              {p?.particulars ?? ""}
                            </td>
                            <NumCell value={p?.cash} />
                            <NumCell value={p?.transfer} />
                          </>
                        )}
                      </tr>
                    );
                  })
                )}

                {/* Sub-total row */}
                <tr className="bg-slate-50 border-t border-slate-200">
                  <td className="py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Sub total
                  </td>
                  <td className="py-2.5 px-3 text-right text-sm font-mono font-semibold text-slate-600 tabular-nums">
                    ₹{formatCurrency(rcash)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-sm font-mono font-semibold text-slate-600 tabular-nums">
                    ₹{formatCurrency(rtrans)}
                  </td>
                  <td className="p-0 bg-slate-200 w-px" />
                  <td className="py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Sub total
                  </td>
                  <td className="py-2.5 px-3 text-right text-sm font-mono font-semibold text-slate-600 tabular-nums">
                    ₹{formatCurrency(pcash)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-sm font-mono font-semibold text-slate-600 tabular-nums">
                    ₹{formatCurrency(ptrans)}
                  </td>
                </tr>

                {/* Opening / Closing balance */}
                <tr className="bg-slate-50">
                  <td className="py-2.5 px-3 text-sm font-semibold text-slate-700">
                    Opening balance
                  </td>
                  <td
                    colSpan={2}
                    className="py-2.5 px-3 text-center text-sm font-mono font-semibold text-slate-700 tabular-nums"
                  >
                    ₹{formatCurrency(openingBalanceAmt)}
                  </td>
                  <td className="p-0 bg-slate-200 w-px" />
                  <td className="py-2.5 px-3 text-sm font-semibold text-slate-700">
                    Closing balance
                  </td>
                  <td
                    colSpan={2}
                    className="py-2.5 px-3 text-center text-sm font-mono font-semibold text-slate-700 tabular-nums"
                  >
                    ₹{formatCurrency(closingBalanceAmt)}
                  </td>
                </tr>

                {/* Grand total row */}
                <tr className="border-t-2 border-slate-200 bg-slate-100">
                  <td className="py-3 px-3 text-sm font-bold text-slate-800">
                    Total
                  </td>
                  <td
                    colSpan={2}
                    className="py-3 px-3 text-center text-sm font-mono font-bold text-teal-700 tabular-nums"
                  >
                    ₹{formatCurrency(rgrand)}
                  </td>
                  <td className="p-0 bg-slate-300 w-px" />
                  <td className="py-3 px-3 text-sm font-bold text-slate-800">
                    Total
                  </td>
                  <td
                    colSpan={2}
                    className="py-3 px-3 text-center text-sm font-mono font-bold text-orange-700 tabular-nums"
                  >
                    ₹{formatCurrency(pgrand)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── Mobile View (<lg) ────────────────────────────────────────────────── */}
      <div className="lg:hidden space-y-3">
        {/* Mobile Header */}
        <div className="bg-white rounded-xl border border-slate-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-slate-800 mb-2.5">
            Receipt &amp; payment statement
          </h2>
          <div className="flex gap-2">
            {onExport && (
              <button
                onClick={onExport}
                className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg px-3 py-2 transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                Export
              </button>
            )}
            {onPrint && (
              <button
                onClick={handlePrint}
                className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg px-3 py-2 transition-colors"
              >
                <Printer className="h-3.5 w-3.5" />
                Print
              </button>
            )}
          </div>
        </div>

        {/* Receipt & Payment Cards */}
        <MobileSection
          title="Receipts"
          data={finalReceiptData}
          type="receipt"
        />
        <MobileSection
          title="Payments"
          data={finalPaymentData}
          type="payment"
        />

        {/* Balance Summary */}
        <div className="bg-white rounded-xl border border-slate-200 px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-2">
            Balance summary
          </p>
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-600">Opening balance</span>
              <span className="font-mono font-semibold text-slate-800">
                ₹{formatCurrency(openingBalanceAmt)}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-600">Closing balance</span>
              <span className="font-mono font-semibold text-slate-800">
                ₹{formatCurrency(closingBalanceAmt)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <PreviewReport
        openDialog={isPreviewOpen}
        setOpenDialog={setIsPreviewOpen}
        data={selectedReceiptData}
        branchName={branchName}
        date={date}
      />
    </>
  );
};

export default ReceiptPaymentTable;
