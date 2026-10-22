"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Button } from "@/src/components/ui/button";
import { useReactToPrint } from "react-to-print";
import { Printer, X } from "lucide-react";
import getCookieData from "@/src/utils/getCookieData";

interface PreviewReportProps {
  openDialog: boolean;
  setOpenDialog: (open: boolean) => void;
  data?: {
    receiptData?: Array<{
      id: string;
      particulars: string;
      cash?: number;
      transfer?: number;
      type: "receipt" | "payment";
      isSub?: boolean;
    }>;
    paymentData?: Array<{
      id: string;
      particulars: string;
      cash?: number;
      transfer?: number;
      type: "receipt" | "payment";
    }>;
    openingBalance?: number;
    closingBalance?: number;
    date?: string;
    reportNumber?: string;
  };
  branchName?: string;
  date?: string;
}

const PreviewReport = ({
  openDialog,
  setOpenDialog,
  data,
  branchName,
  date,
}: PreviewReportProps) => {
  // ── Helpers ──────────────────────────────────────────────────────────────────
  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return "";
    return new Intl.NumberFormat("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const numberToWords = (amount: number): string => {
    if (amount === 0) return "Zero Rupees Only";
    const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
    const teens = ["Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    const tens = ["", "Ten", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    const cvt = (n: number): string => {
      let w = "";
      if (n >= 100) { w += ones[Math.floor(n / 100)] + " Hundred "; n %= 100; }
      if (n >= 20) { w += tens[Math.floor(n / 10)] + " "; n %= 10; }
      if (n >= 10) { w += teens[n - 10] + " "; n = 0; }
      if (n > 0) w += ones[n] + " ";
      return w.trim();
    };
    let whole = Math.floor(amount);
    const dec = Math.round((amount - whole) * 100);
    let w = "";
    if (whole >= 10000000) { w += cvt(Math.floor(whole / 10000000)) + " Crore "; whole %= 10000000; }
    if (whole >= 100000) { w += cvt(Math.floor(whole / 100000)) + " Lakh "; whole %= 100000; }
    if (whole >= 1000) { w += cvt(Math.floor(whole / 1000)) + " Thousand "; whole %= 1000; }
    if (whole > 0) { w += cvt(whole) + " "; }
    w = w.trim() + " Rupees";
    if (dec > 0) w += " and " + cvt(dec) + " Paise";
    return w + " Only";
  };

  const sumField = (arr: any[], field: "cash" | "transfer") =>
    arr.reduce((s, r) => (r.isSub ? s : s + (r[field] || 0)), 0);

  // ── Data ──────────────────────────────────────────────────────────────────────
  const finalReceiptData = data?.receiptData || [];
  const finalPaymentData = data?.paymentData || [];
  const maxRows = Math.max(finalReceiptData.length, finalPaymentData.length);

  const rcash = sumField(finalReceiptData, "cash");
  const rtrans = sumField(finalReceiptData, "transfer");
  const pcash = sumField(finalPaymentData, "cash");
  const ptrans = sumField(finalPaymentData, "transfer");

  const openingBalanceAmt = data?.openingBalance || 0;
  const closingBalanceAmt = data?.closingBalance || 0;
  const rgrand = rcash + rtrans + openingBalanceAmt;
  const pgrand = pcash + ptrans + closingBalanceAmt;

  // ── Org info ──────────────────────────────────────────────────────────────────
  const printRef = useRef<HTMLDivElement>(null);
  const [orgName, setOrgName] = useState<string | null>(null);
  const [orgAddress, setOrgAddress] = useState<string | null>(null);
  const [orgEmail, setOrgEmail] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrgName(getCookieData<string | null>("PriOrgName"));
      setOrgAddress(getCookieData<string | null>("PriOrgAdd"));
      setOrgEmail(getCookieData<string | null>("PriOrgMail"));
    }
  }, []);

  // ── Print ─────────────────────────────────────────────────────────────────────
  const generatePDF = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Receipt_Payment_Report_${data?.reportNumber || data?.date || "Unknown"}`,
    pageStyle: `
      @page { margin: 10mm 5mm 10mm 5mm; size: A4; }
      @media print {
        body { margin: 0; padding: 0; background: white !important; }
        .receipt-wrapper {
          border: none !important; box-shadow: none !important;
          border-radius: 0 !important; padding: 0 !important;
          margin-top: 10px !important;
          padding-right: 5px !important;
          padding-left: 5px !important;
          width: 100% !important; max-width: none !important;
        }
      
        * { color: black !important; -webkit-print-color-adjust: economy !important; print-color-adjust: economy !important; }
        .bg-teal-50, .bg-orange-50, .bg-slate-50, .bg-slate-100, .bg-white, .bg-gray-100 { background-color: transparent !important; }
        table { width: 100% !important; border-collapse: collapse !important; border: 1px solid #000 !important; table-layout: fixed !important; }
        th, td { border: 1px solid #000 !important; padding: 5px 7px !important; }
        .divider-bar { height: 1px !important; background-color: #000 !important; }
        tr.bg-slate-100, .bg-slate-100 { background-color: transparent !important; }
        .rounded-xl.border { border: 1px solid #000 !important; border-radius: 0 !important; }
        .mobile-receipt-card, .mobile-payment-card { display: none !important; }
        .desktop-table { display: block !important; width: 100% !important; overflow: visible !important; }
        .header-badges { display: none !important; }
        .statement-header { justify-content: center !important; }
      }
    `,
  });

  // ── Reusable amount cell ──────────────────────────────────────────────────────
  const NumCell = ({ value, className = "" }: { value?: number; className?: string }) => (
    <td className={`py-2 px-2 text-right text-xs font-mono tabular-nums ${className}`}>
      {value ? (
        <span className="text-slate-700">₹{formatCurrency(value)}</span>
      ) : (
        <span className="text-slate-300">—</span>
      )}
    </td>
  );

  // ── Mobile card components ────────────────────────────────────────────────────
  const MobileSection = ({
    label,
    items,
    subtitleCash,
    subtitleTransfer,
    accentClass,
    headerClass,
  }: {
    label: string;
    items: typeof finalReceiptData;
    subtitleCash: number;
    subtitleTransfer: number;
    accentClass: string;
    headerClass: string;
  }) => (
    <div className="rounded-lg border border-slate-200 overflow-hidden">
      <div className={`px-3 py-2 text-xs font-bold uppercase tracking-wider ${headerClass}`}>
        {label}
      </div>
      {items.length === 0 ? (
        <p className="px-3 py-4 text-xs text-slate-400 text-center">No entries</p>
      ) : (
        items.map((item, i) => (
          <div key={i} className="flex items-center justify-between px-3 py-2 border-t border-slate-100">
            <span
              className={
                item.isSub
                  ? "ml-2 flex-1 border-l-2 border-slate-300 pl-2 pr-2 text-[11px] text-slate-600"
                  : "flex-1 pr-2 text-xs text-slate-700"
              }
            >
              {item.particulars}
            </span>
            <div className="flex gap-3 shrink-0 text-right">
              {item.cash !== undefined && item.cash > 0 && (
                <div>
                  <div className="text-[10px] text-slate-400 leading-none mb-0.5">Cash</div>
                  <div className={`text-xs font-mono font-medium ${accentClass}`}>₹{formatCurrency(item.cash)}</div>
                </div>
              )}
              {item.transfer !== undefined && item.transfer > 0 && (
                <div>
                  <div className="text-[10px] text-slate-400 leading-none mb-0.5">Transfer</div>
                  <div className={`text-xs font-mono font-medium ${accentClass}`}>₹{formatCurrency(item.transfer)}</div>
                </div>
              )}
            </div>
          </div>
        ))
      )}
      <div className="flex justify-between items-center px-3 py-2 bg-slate-50 border-t border-slate-200">
        <span className="text-[10px] font-semibold uppercase text-slate-500">Sub Total</span>
        <div className="flex gap-4 text-right">
          <div>
            <div className="text-[10px] text-slate-400">Cash</div>
            <div className={`text-xs font-mono font-semibold ${accentClass}`}>₹{formatCurrency(subtitleCash)}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">Transfer</div>
            <div className={`text-xs font-mono font-semibold ${accentClass}`}>₹{formatCurrency(subtitleTransfer)}</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <Dialog open={openDialog}>
      <DialogContent
        showCloseButton={false}
        className="
          flex flex-col gap-0 p-0 rounded-xl overflow-hidden shadow-2xl border-0
          w-[calc(100vw-16px)] max-w-[calc(100vw-16px)]
          sm:w-[90vw] sm:max-w-2xl
          lg:max-w-4xl
          max-h-[95dvh]
        "
      >
        {/* ── Header ── */}
        <DialogHeader className="px-4 py-3 border-b bg-white shrink-0">
          <DialogTitle className="text-sm sm:text-base font-semibold text-gray-800 flex items-center gap-2">
            <span className="inline-block w-1.5 h-5 rounded bg-blue-600 shrink-0" />
            <span className="truncate">Preview — Receipt / Payment Report</span>
          </DialogTitle>
        </DialogHeader>

        {/* ── Scrollable Preview ── */}
        <div className="print-scroll-wrapper flex-1 overflow-y-auto bg-gray-100 p-2 sm:p-4 print:h-full">
          <div
            ref={printRef}
            className="receipt-wrapper print:h-full"
            style={{
              background: "#fff",
              width: "100%",
              maxWidth: 720,
              margin: "0 auto",
              borderRadius: 10,
              boxShadow: "0 4px 32px 0 rgba(30,58,95,0.13)",
              border: "1.5px solid #1a3a5c",
              padding: "clamp(12px, 3vw, 28px)",
              boxSizing: "border-box",
            }}
          >
            {/* ── Org Header ── */}
            <div className="flex items-start gap-3 pb-3 sm:pb-4">
              <div
                style={{
                  flexShrink: 0,
                  border: "1.5px solid #93c5fd",
                  borderRadius: "50%",
                  padding: 4,
                  background: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <img
                  src="/logo2.jpeg"
                  alt="Company Logo"
                  style={{
                    width: "clamp(40px, 8vw, 60px)",
                    height: "clamp(40px, 8vw, 60px)",
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  className="text-sm sm:text-base font-extrabold truncate"
                  style={{
                    color: "#1e3a5f",
                    letterSpacing: "0.03em",
                    fontFamily: "Georgia, serif",
                    lineHeight: 1.3,
                  }}
                >
                  {orgName}
                </div>
                <div className="text-[10px] sm:text-[11px] text-slate-500 mt-0.5 truncate">{orgAddress}</div>
                <div className="text-[10px] sm:text-[11px] text-slate-500 truncate">Email: {orgEmail}</div>
              </div>
            </div>

            {/* ── Branch & Date ── */}
            <div className="flex flex-wrap justify-between items-center gap-2 mb-3 px-3 py-2 bg-slate-50 border border-slate-200 rounded-md">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[10px] sm:text-[11px] text-slate-500 font-semibold shrink-0">Branch:</span>
                <span className="text-[11px] sm:text-xs text-slate-800 font-medium truncate">
                  {branchName || "All Branches"}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] sm:text-[11px] text-slate-500 font-semibold">Date:</span>
                <span className="text-[11px] sm:text-xs text-slate-800 font-medium">
                  {date || new Date().toLocaleDateString("en-IN")}
                </span>
              </div>
            </div>

            {/* ── Accent Dividers ── */}
            <div className="divider-bar h-1 bg-[#1e3a5f] rounded mb-0.5" />
            <div className="divider-bar h-0.5 bg-blue-300 rounded mb-3" />

            {/* ── Statement Card ── */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              {/* Card Header */}
              <div className="px-3 sm:px-5 py-2.5 border-b border-slate-200 flex flex-wrap items-center gap-2 statement-header">
                <h2 className="text-xs sm:text-sm font-semibold text-slate-800 statement-title">
                  Receipt &amp; Payment Statement
                </h2>
                <div className="flex gap-1.5 header-badges">
                  <span className="text-[10px] font-medium bg-teal-50 text-teal-700 border border-teal-200 rounded px-1.5 py-0.5">
                    Receipts
                  </span>
                  <span className="text-[10px] font-medium bg-orange-50 text-orange-700 border border-orange-200 rounded px-1.5 py-0.5">
                    Payments
                  </span>
                </div>
              </div>

              {/* ── MOBILE layout: stacked cards (hidden in print) ── */}
              <div className="block sm:hidden px-3 py-3 space-y-3 mobile-receipt-card">
                <MobileSection
                  label="Receipts"
                  items={finalReceiptData}
                  subtitleCash={rcash}
                  subtitleTransfer={rtrans}
                  accentClass="text-teal-700"
                  headerClass="bg-teal-50 text-teal-800"
                />
                <MobileSection
                  label="Payments"
                  items={finalPaymentData}
                  subtitleCash={pcash}
                  subtitleTransfer={ptrans}
                  accentClass="text-orange-700"
                  headerClass="bg-orange-50 text-orange-800"
                />

                {/* Opening / Closing on mobile */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-slate-200 px-3 py-2">
                    <div className="text-[10px] text-slate-500 font-semibold uppercase mb-1">Opening Balance</div>
                    <div className="text-sm font-mono font-bold text-slate-700">₹{formatCurrency(openingBalanceAmt)}</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 px-3 py-2">
                    <div className="text-[10px] text-slate-500 font-semibold uppercase mb-1">Closing Balance</div>
                    <div className="text-sm font-mono font-bold text-slate-700">₹{formatCurrency(closingBalanceAmt)}</div>
                  </div>
                </div>

                {/* Grand totals on mobile */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg border-2 border-teal-200 bg-teal-50 px-3 py-2">
                    <div className="text-[10px] text-teal-600 font-bold uppercase mb-1">Grand Total (R)</div>
                    <div className="text-sm font-mono font-bold text-teal-700">₹{formatCurrency(rgrand)}</div>
                  </div>
                  <div className="rounded-lg border-2 border-orange-200 bg-orange-50 px-3 py-2">
                    <div className="text-[10px] text-orange-600 font-bold uppercase mb-1">Grand Total (P)</div>
                    <div className="text-sm font-mono font-bold text-orange-700">₹{formatCurrency(pgrand)}</div>
                  </div>
                </div>

                {/* Closing balance in words */}
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-center">
                  <span className="text-[10px] font-semibold text-slate-600">Closing Balance (In Words): </span>
                  <span className="text-[10px] text-slate-700 capitalize">{numberToWords(closingBalanceAmt)}</span>
                </div>
              </div>

              {/* ── DESKTOP layout: side-by-side table (visible sm+) ── */}
              <div className="hidden sm:block overflow-x-auto desktop-table">
                <table className="w-full border-collapse text-xs sm:text-sm">
                  <colgroup>
                    <col style={{ width: "29.5%" }} />
                    <col style={{ width: "10%" }} />
                    <col style={{ width: "10%" }} />
                    <col style={{ width: "1%" }} />
                    <col style={{ width: "29.5%" }} />
                    <col style={{ width: "10%" }} />
                    <col style={{ width: "10%" }} />
                  </colgroup>
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th colSpan={3} className="py-2 px-3 text-center text-[10px] font-semibold uppercase tracking-wide text-slate-500 border-r-2 border-slate-600">
                        Receipts
                      </th>
                      <td className="p-0 bg-slate-600" />
                      <th colSpan={3} className="py-2 px-3 text-center text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                        Payments
                      </th>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <th className="py-2 px-3 text-left text-[10px] font-semibold uppercase tracking-wide text-slate-500">Particulars</th>
                      <th className="py-2 px-2 text-right text-[10px] font-semibold uppercase tracking-wide text-teal-700 bg-teal-50">Cash</th>
                      <th className="py-2 px-2 text-right text-[10px] font-semibold uppercase tracking-wide text-teal-700 bg-teal-50">Transfer</th>
                      <td className="p-0 bg-slate-600" />
                      <th className="py-2 px-3 text-left text-[10px] font-semibold uppercase tracking-wide text-slate-500">Particulars</th>
                      <th className="py-2 px-2 text-right text-[10px] font-semibold uppercase tracking-wide text-orange-700 bg-orange-50">Cash</th>
                      <th className="py-2 px-2 text-right text-[10px] font-semibold uppercase tracking-wide text-orange-700 bg-orange-50">Transfer</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {maxRows === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-xs text-slate-400">No entries available</td>
                      </tr>
                    ) : (
                      Array.from({ length: maxRows }).map((_, i) => {
                        const r = finalReceiptData[i];
                        const p = finalPaymentData[i];
                        return (
                          <tr key={i} className="hover:bg-slate-50/60 transition-colors">
                            <td
                              className={
                                r?.isSub
                                  ? "py-0.5 pl-5 pr-3 text-[11px] text-slate-600"
                                  : "py-2 px-3 text-xs text-slate-800"
                              }
                            >
                              {r?.isSub ? (
                                <span className="block border-l-2 border-slate-300 py-0.5 pl-2">
                                  {r.particulars}
                                </span>
                              ) : (
                                (r?.particulars ?? "")
                              )}
                            </td>
                            <NumCell value={r?.cash} />
                            <NumCell value={r?.transfer} />
                            <td className="p-0 bg-slate-600" />
                            <td className="py-2 px-3 text-xs text-slate-800">{p?.particulars ?? ""}</td>
                            <NumCell value={p?.cash} />
                            <NumCell value={p?.transfer} />
                          </tr>
                        );
                      })
                    )}

                    {/* Sub-total */}
                    <tr className="bg-slate-50 border-t border-slate-200">
                      <td className="py-2 px-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Sub total</td>
                      <td className="py-2 px-2 text-right text-xs font-mono font-semibold text-slate-600">₹{formatCurrency(rcash)}</td>
                      <td className="py-2 px-2 text-right text-xs font-mono font-semibold text-slate-600">₹{formatCurrency(rtrans)}</td>
                      <td className="p-0 bg-slate-600" />
                      <td className="py-2 px-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Sub total</td>
                      <td className="py-2 px-2 text-right text-xs font-mono font-semibold text-slate-600">₹{formatCurrency(pcash)}</td>
                      <td className="py-2 px-2 text-right text-xs font-mono font-semibold text-slate-600">₹{formatCurrency(ptrans)}</td>
                    </tr>

                    {/* Opening / Closing balance */}
                    <tr className="bg-slate-50">
                      <td className="py-2 px-3 text-xs font-semibold text-slate-700">Opening balance</td>
                      <td colSpan={2} className="py-2 px-2 text-center text-xs font-mono font-semibold text-slate-700">₹{formatCurrency(openingBalanceAmt)}</td>
                      <td className="p-0 bg-slate-600" />
                      <td className="py-2 px-3 text-xs font-semibold text-slate-700">Closing balance</td>
                      <td colSpan={2} className="py-2 px-2 text-center text-xs font-mono font-semibold text-slate-700">₹{formatCurrency(closingBalanceAmt)}</td>
                    </tr>

                    {/* Grand total */}
                    <tr className="border-t-2 border-slate-200 bg-slate-100">
                      <td className="py-2.5 px-3 text-xs font-bold text-slate-800">Total</td>
                      <td colSpan={2} className="py-2.5 px-2 text-center text-xs font-mono font-bold text-teal-700">₹{formatCurrency(rgrand)}</td>
                      <td className="p-0 bg-slate-600" />
                      <td className="py-2.5 px-3 text-xs font-bold text-slate-800">Total</td>
                      <td colSpan={2} className="py-2.5 px-2 text-center text-xs font-mono font-bold text-orange-700">₹{formatCurrency(pgrand)}</td>
                    </tr>

                    {/* Closing balance in words */}
                    <tr className="border-t-2 border-slate-300">
                      <td colSpan={7} className="py-3 px-4 text-center">
                        <span className="text-xs font-semibold text-slate-700">Closing Balance (In Words):— </span>
                        <span className="text-xs font-medium text-slate-600 capitalize">{numberToWords(closingBalanceAmt)}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* ── Footer ── */}
        <DialogFooter className="px-4 py-2.5 border-t bg-white shrink-0 flex flex-row gap-2 justify-end mb-3 mr-2">
          <Button
            variant="outline"
            onClick={() => setOpenDialog(false)}
            size="sm"
            className="gap-1.5 border-gray-300 text-gray-700 hover:bg-gray-50 text-xs sm:text-sm cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </Button>
          <Button
            onClick={() => generatePDF()}
            size="sm"
            className="gap-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PreviewReport; 