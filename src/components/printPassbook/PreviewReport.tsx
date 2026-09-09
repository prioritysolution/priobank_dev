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
import { format } from "date-fns";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
interface PreviewReportProps {
  openDialog: boolean;
  setOpenDialog: (open: boolean) => void;
  data?: {
    Error_No?: number;
    Message?: string | null;
    Policy_Id?: number;
    Branch_Code?: string;
    Branch_Name?: string;
    Branch_Address?: string;
    Branch_Contact?: string;
    Name?: string;
    Member_Code?: string;
    Pol_Type?: string;
    Policy_Amount?: string;
    Policy_Date?: string;
    Maturity_Amount?: string;
    Maturity_Date?: string;
    Duration?: string;
    Interest_Rate?: string;
    Joint_Name?: string | null;
    Nominee_Name?: string | null;
    Policy_No?: string;
    Type_Cd?: number;
  };
}

interface ReceiptData {
  receiptNo: string;
  Policy_No: string;
  Type_Cd: number | string;
  date: string;
  memberName: string;
  memberId: string;
  mobileNo: string;
  depositBranch: string;
  branchCode: string;
  branchAddress: string;
  paymentMode: string;
  remarks: string;
  policyType: string;
  jointHolder: string;
  nomineeName: string;
  totalAmount: number;
  maturityAmount: number;
  maturityDate: string;
  duration: string;
  interestRate: string;
  amountInWords: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Number → words  (Indian system: Lakh / Crore)
// ─────────────────────────────────────────────────────────────────────────────
const numberToWords = (num: number): string => {
  if (num === 0) return "Zero";
  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
  ];
  const teens = [
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  const lt1k = (n: number): string => {
    if (!n) return "";
    if (n < 10) return ones[n];
    if (n < 20) return teens[n - 10];
    if (n < 100)
      return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
    return (
      ones[Math.floor(n / 100)] +
      " Hundred" +
      (n % 100 ? " " + lt1k(n % 100) : "")
    );
  };

  if (num < 1000) return lt1k(num);
  if (num < 100000)
    return (
      lt1k(Math.floor(num / 1000)) +
      " Thousand" +
      (num % 1000 ? " " + numberToWords(num % 1000) : "")
    );
  if (num < 10000000)
    return (
      lt1k(Math.floor(num / 100000)) +
      " Lakh" +
      (num % 100000 ? " " + numberToWords(num % 100000) : "")
    );
  return (
    numberToWords(Math.floor(num / 10000000)) +
    " Crore" +
    (num % 10000000 ? " " + numberToWords(num % 10000000) : "")
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Shared cell styles  (px values — safe for both screen & print)
// ─────────────────────────────────────────────────────────────────────────────
const CELL = {
  lbl: {
    background: "#dbeafe",
    color: "#1e3a5f",
    fontWeight: 700,
    border: "1px solid #93c5fd",
    whiteSpace: "nowrap" as const,
    fontSize: 10,
    padding: "4px 7px",
    letterSpacing: "0.02em",
    fontFamily: "Georgia, serif",
  },
  val: {
    border: "1px solid #93c5fd",
    color: "#1e293b",
    fontSize: 10,
    padding: "4px 7px",
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Item row type
// ─────────────────────────────────────────────────────────────────────────────
interface ItemRow {
  slNo: number;
  particular: string;
  amount: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// CERTIFICATE PAGE
// One full A4-sized page: certificate image as background, data in white space.
// ─────────────────────────────────────────────────────────────────────────────
interface CertPageProps {
  receipt: {
    receiptNo: string;
    Policy_No: string;
    Type_Cd: number | string;
    date: string;
    memberName: string;
    memberId: string;
    mobileNo: string;
    depositBranch: string;
    branchCode: string;
    branchAddress: string;
    paymentMode: string;
    remarks: string;
    amountInWords: string;
    totalAmount: number;
    policyType: string;
    jointHolder: string;
    nomineeName: string;
    maturityAmount: number;
    maturityDate: string;
    duration: string;
    interestRate: string;
  };
  items: ItemRow[]; // rows for THIS page only
  isLastPage: boolean; // show footer (total / sig) only on last page
  pageNum: number;
  totalPages: number;
}

const tableHeaders = [
  "Policy No.",
  "Policy Date",
  "Duration",
  "Rate of Interest (% p.a.)",
  "Maturity Date",
  "Maturity Amount (₹)",
];

const CertPage = ({
  receipt,
  items,
  isLastPage,
  pageNum,
  totalPages,
}: CertPageProps) => {
  /*
   * Layout strategy
   * ───────────────
   * The certificate image is 794 × 1123 px (A4 at 96 dpi).
   * The navy banner + CERTIFICATE title occupy roughly the top 41.5 %.
   * We use the image as a CSS background on a fixed-size container.
   * All content is rendered in normal document flow — NO absolute positioning.
   * This means the page never overflows: the items are pre-split by the parent.
   */

  console.log("receipt=", receipt);

  return (
    <div
      className={`cert-page ${pageNum === 1 ? "has-bg" : ""}`}
      style={{
        /* A4 at 96 dpi */
        width: 794,
        height: 1123,
        position: "relative",
        backgroundImage: pageNum === 1 ? "url('/certificateImg.jpeg')" : "none",
        backgroundSize: "100% 100%",
        backgroundRepeat: "no-repeat",
        overflow: "hidden",
        boxSizing: "border-box",
        backgroundColor: "#ffffff",
      }}
    >
      {/* ── Content sits in normal flow, top-padded to skip the banner ── */}
      <div
        style={{
          /* 41.5 % of 1123 px ≈ 466 px — skips banner + CERTIFICATE title */
          paddingTop: pageNum === 1 ? 466 : 60,
          /* 8.5 % horizontal ≈ 67 px — aligns with cert inner border */
          paddingLeft: 67,
          paddingRight: 67,
          /* bottom padding keeps content off the decorative footer border */
          paddingBottom: pageNum === 1 ? 70 : 60,
          height: "100%",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Branch Info */}
        <div style={{ textAlign: "center", marginBottom: 10 }}>
          <div
            style={{
              background: "#dbeafe",
              color: "#1e3a5f",
              // border: "2px solid #93c5fd",
              borderRadius: 6,
              // fontFamily: "Georgia, serif",
              fontWeight: 700,
              fontSize: 11,
              padding: "10px 16px",
              display: "inline-block",
              minWidth: "380px",
              // boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            <div
              style={{
                fontSize: 10,
                fontWeight: 400,
                color: "#1e293b",
                lineHeight: "1.4",
              }}
            >
              <div style={{ marginBottom: "3px" }} className="text-lg">
                <strong>{receipt.depositBranch}</strong>{" "}
                <span className="font-bold">({receipt.branchCode})</span>
              </div>
              <div style={{ marginBottom: "3px" }} className="text-[14px]">
                {receipt.branchAddress}
              </div>
              <div style={{ marginBottom: "3px" }} className="text-[14px]">
                Phone: {receipt.mobileNo}
              </div>
              {/* <div
                style={{ fontStyle: "italic", color: "#1e3a5f", fontSize: 12 }}
                className="border-b-[1.5px] border-[#1e3a5f] text-[11px] py-1"
              >
                {receipt.policyType}
              </div> */}
            </div>
          </div>
        </div>

        {/* ── Info section (first page only) ── */}
        <div className=" overflow-hidden font-sans">
          {/* Member Fields */}
          <div className="flex items-baseline gap-1.5 px-3 py-1.5">
            <span className="text-sm font-bold text-[#1a1a1a] whitespace-nowrap shrink-0">
              MEMBER NAME:
            </span>
            <span className="text-sm font-bold text-[#1a1a1a] border-b-[1.5px] border-[#1a1a1a] flex-1 pb-px">
              {receipt.memberName}
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 px-3 py-1.5">
            <span className="text-sm font-bold text-[#1a1a1a] whitespace-nowrap shrink-0">
              MEMBER ID/FOLIO NO:
            </span>
            <span className="text-sm font-bold text-[#1a1a1a] border-b-[1.5px] border-[#1a1a1a] flex-1 pb-px">
              {receipt.memberId}
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 px-3 py-1.5">
            <span className="text-sm font-bold text-[#1a1a1a] whitespace-nowrap shrink-0">
              JOINT HOLDER (if any):
            </span>
            <span className="text-sm font-bold text-[#1a1a1a] border-b-[1.5px] border-[#1a1a1a] flex-1 pb-px">
              {receipt.jointHolder}
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 px-3 py-1.5">
            <span className="text-sm font-bold text-[#1a1a1a] whitespace-nowrap shrink-0">
              NOMINEE NAME:
            </span>
            <span className="text-sm font-bold text-[#1a1a1a] border-b-[1.5px] border-[#1a1a1a] flex-1 pb-px">
              {receipt.nomineeName}
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 px-3 py-1.5">
            <span className="text-sm font-bold text-[#1a1a1a] whitespace-nowrap shrink-0">
              POLICY TYPE:
            </span>
            <span className="text-sm font-bold text-[#1a1a1a] border-b-[1.5px] border-[#1a1a1a] flex-1 pb-px">
              {receipt.policyType}
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 px-3 py-1.5">
            <span className="text-sm font-bold text-[#1a1a1a] whitespace-nowrap shrink-0">
              PRINCIPAL AMOUNT (IN WORDS):
            </span>
            <span className="text-sm font-bold text-[#1a1a1a] border-b-[1.5px] border-[#1a1a1a] flex-1 pb-px">
              {receipt.amountInWords}
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 px-3 py-1.5">
            <span className="text-sm font-bold text-[#1a1a1a] whitespace-nowrap shrink-0">
              AMOUNT (Figures):
            </span>
            <span className="text-sm font-bold text-[#1a1a1a] border-b-[1.5px] border-[#1a1a1a] flex-1 pb-px">
              ₹ {receipt.totalAmount.toLocaleString("en-IN")}
            </span>
          </div>

          {/* Policy Details Header */}
          <div className=" text-xs font-bold px-3 py-[5px] tracking-widest">
            POLICY DETAILS :-
          </div>

          {/* Table */}
          <div className="overflow-x-auto border border-[#1a1a1a] mr-2">
            <table className="w-full border-collapse table-fixed text-xs">
              <thead>
                <tr>
                  {tableHeaders.map((h) => (
                    <th
                      key={h}
                      className="bg-[#1a3a6b]  text-white font-semibold px-1 py-1.5 text-center border border-[#1a1a1a] leading-tight"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-[#1a1a1a] py-4 px-1 bg-[#faf7f0] text-center font-bold text-[12px]">
                    {receipt.Policy_No}
                  </td>
                  <td className="border border-[#1a1a1a] py-4 px-1 bg-[#faf7f0] text-center font-bold text-[12px]">
                    {receipt.date}
                  </td>
                  <td className="border border-[#1a1a1a] py-4 px-1 bg-[#faf7f0] text-center font-bold text-[12px]">
                    {receipt.duration}
                  </td>
                  <td className="border border-[#1a1a1a] py-4 px-1 bg-[#faf7f0] text-center font-bold text-[12px]">
                    {receipt.interestRate}
                  </td>
                  <td className="border border-[#1a1a1a] py-4 px-1 bg-[#faf7f0] text-center font-bold text-[12px]">
                    {receipt.maturityDate}
                  </td>
                  <td className="border border-[#1a1a1a] py-4 px-1 bg-[#faf7f0] text-right font-bold text-[12px]">
                    ₹ {receipt.maturityAmount.toLocaleString("en-IN")}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          {receipt.Type_Cd === 6 && (
            <div className="text-[12px] text-[#1a1a1a] ">
              * Extra 3% Bonus On Maturity
            </div>
          )}

          {/* Footer */}
          <div className="flex justify-end  items-stretch min-h-22.5">
            <div className="">
              <div className="px-4 pt-2.5 pb-1.5 ">
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-[11px] font-bold text-[#1a1a1a] whitespace-nowrap">
                    DATE OF ISSUE:
                  </span>
                  <span className="text-[12px] text-[#1a1a1a] border-b border-[#1a1a1a] flex-1 pb-px font-bold">
                    {/* {new Date().toLocaleDateString("en-GB")} */}
                    {format(new Date(), "dd-MM-yyyy HH:mm:ss")}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-center gap-0.5 flex-1 mt-12 mr-16">
                <span className="font-serif italic text-[16px] text-[#2a2a2a]">
                  Authorized Signatory
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Helper: split flat item rows into page-sized chunks
//
// Page 1 fits fewer rows because it also shows the info tables.
// Subsequent pages have more room for rows.
// ─────────────────────────────────────────────────────────────────────────────
const ROWS_PAGE_1 = 7; // rows that fit on page 1 (with info tables above)
const ROWS_OTHER = 30; // rows that fit on pages 2+

const chunkItems = (items: ItemRow[]): ItemRow[][] => {
  if (items.length === 0) return [[]];
  const pages: ItemRow[][] = [];
  let remaining = [...items];

  // page 1
  pages.push(remaining.splice(0, ROWS_PAGE_1));

  // subsequent pages
  while (remaining.length > 0) {
    pages.push(remaining.splice(0, ROWS_OTHER));
  }
  return pages;
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN DIALOG COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
const PreviewReport = ({
  openDialog,
  setOpenDialog,
  data,
}: PreviewReportProps) => {
  // ── Data mapping ─────────────────────────────────────────────
  const totalAmount = parseFloat(data?.Policy_Amount ?? "0");

  // console.log("data=", data);

  const receipt: ReceiptData = {
    receiptNo: data?.Policy_Id?.toString() ?? "",
    Policy_No: data?.Policy_No?.toString() ?? "",
    Type_Cd: data?.Type_Cd ?? "",
    date: data?.Policy_Date ? format(data?.Policy_Date, "dd-MM-yyyy") : "",
    memberName: data?.Name ?? "",
    memberId: data?.Member_Code ?? "",
    mobileNo: data?.Branch_Contact ?? "",
    depositBranch: data?.Branch_Name ?? "",
    branchCode: data?.Branch_Code ?? "",
    branchAddress: data?.Branch_Address ?? "",
    paymentMode: "N/A",
    remarks: data?.Message ?? "",
    policyType: data?.Pol_Type ?? "",
    jointHolder: data?.Joint_Name ?? "-",
    nomineeName: data?.Nominee_Name ?? "-",
    totalAmount,
    maturityAmount: parseFloat(data?.Maturity_Amount ?? "0"),
    maturityDate: data?.Maturity_Date
      ? format(data?.Maturity_Date, "dd-MM-yyyy")
      : "",
    duration: data?.Duration ?? "",
    interestRate: data?.Interest_Rate ?? "",
    amountInWords:
      totalAmount > 0 ? `Rupees ${numberToWords(totalAmount)} Only.` : "",
  };

  // Create single page since policy data is simple
  const pages = [[]]; // Single page with no item rows
  const totalPages = 1;

  // ── Org cookies ────────────────────────────────────────────────────────
  const [, setOrgName] = useState<string | null>(null);
  const [, setOrgAddress] = useState<string | null>(null);
  const [, setOrgEmail] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrgName(getCookieData<string | null>("PriOrgName"));
      setOrgAddress(getCookieData<string | null>("PriOrgAdd"));
      setOrgEmail(getCookieData<string | null>("PriOrgMail"));
    }
  }, []);

  // ── Print ──────────────────────────────────────────────────────────────
  const printRef = useRef<HTMLDivElement>(null);

  const generatePDF = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Policy_Certificate_${receipt.receiptNo}`,
    pageStyle: `
      @page {
        size: A4 portrait;
        margin: 0;
      }
      @media print {
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        /* Remove all colors in print */
        * {
          color: black !important;
          background-color: white !important;
          border-color: black !important;
        }
        /* Each .cert-page is exactly one printed page */
        .cert-page {
          width: 210mm !important;
          height: 297mm !important;
          page-break-after: always;
          page-break-inside: avoid;
          break-after: page;
          break-inside: avoid;
          overflow: hidden !important;
          /* Do not print background image for pre-printed paper */
          background-image: none !important;
          background-color: white !important;
        }
        .cert-page.has-bg {
          background-image: none !important;
          background-color: white !important;
        }
        /* Remove shadow / rounded corners in print */
        .print-shell {
          box-shadow: none !important;
          border-radius: 0 !important;
        }
        /* Ensure gold box becomes white with black text */
        .bg-\\[\\#d4af37\\] {
          background-color: white !important;
        }
        /* Ensure all backgrounds are white */
       
        /* Ensure all text is black */
        .text-\\[\\#1a1a1a\\],
        .text-\\[\\#2a2a2a\\],
        .text-\\[\\#1a3a6b\\] {
          color: black !important;
        }
      }
    `,
  });

  //  .bg-\\[\\#faf7f0\\] {
  //         background-color: white !important;
  //       }
  //       .bg-\\[\\#1a3a6b\\] {
  //         background-color: white !important;
  //       }

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <Dialog open={openDialog}>
      <DialogContent
        showCloseButton={false}
        // className="flex flex-col gap-0 p-0 rounded-xl overflow-hidden shadow-2xl border-0"
        // style={{
        //   width: "min(98vw, 860px)",
        //   maxHeight: "96vh",
        // }}
        className="flex flex-col w-full max-w-[95vw] sm:max-w-xl md:max-w-3xl lg:max-w-4xl max-h-[92vh] p-0 gap-0 rounded-xl overflow-hidden shadow-2xl border-0"
      >
        {/* Header */}
        <DialogHeader className="px-4 py-3 border-b bg-white shrink-0">
          <DialogTitle className="text-sm font-semibold text-gray-800 flex items-center gap-2">
            <span className="inline-block w-1.5 h-5 rounded bg-blue-600" />
            Preview — Passbook
          </DialogTitle>
        </DialogHeader>

        {/* Scrollable preview */}
        <div className="flex-1 overflow-y-auto bg-gray-200 py-6 px-4">
          <div
            ref={printRef}
            className="print-shell mx-auto origin-top"
            style={{
              width: 794,
              transform: `scale(var(--cert-scale, 0.78))`,
              transformOrigin: "top center",
              marginBottom: "calc((var(--cert-scale, 0.78) - 1) * 100%)",
            }}
          >
            {pages.map((pageItems, idx) => (
              <CertPage
                key={idx}
                receipt={receipt}
                items={pageItems}
                isLastPage={idx === totalPages - 1}
                pageNum={idx + 1}
                totalPages={totalPages}
              />
            ))}
          </div>
        </div>

        {/* Footer buttons */}
        <DialogFooter className="px-5 py-3 mb-2 border-t bg-white shrink-0 flex gap-2 justify-end">
          <Button
            variant="outline"
            onClick={() => setOpenDialog(false)}
            className="gap-1.5 min-w-[90px] border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            <X className="w-4 h-4" />
            Cancel
          </Button>
          <Button
            onClick={() => generatePDF()}
            className="gap-1.5 min-w-[120px] bg-blue-700 hover:bg-blue-800 text-white"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </Button>
        </DialogFooter>
      </DialogContent>

      {/*
       * Responsive scale variable injected via a style tag.
       * Reads the dialog width and sets --cert-scale so the 794 px certificate
       * always fits inside the dialog without horizontal scroll.
       */}
      <style>{`
        @media (max-width: 860px)  { .print-shell { --cert-scale: calc((100vw - 48px) / 794); } }
        @media (min-width: 861px)  { .print-shell { --cert-scale: 0.96; } }
        @media (min-width: 1024px) { .print-shell { --cert-scale: 0.96; } }
      `}</style>
    </Dialog>
  );
};

export default PreviewReport;
