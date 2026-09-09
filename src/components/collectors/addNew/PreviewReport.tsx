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
import { Download, Printer, X } from "lucide-react";
import getCookieData from "@/src/utils/getCookieData";
import { FaUserAlt } from "react-icons/fa";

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
  console.log("Table data=", data);

  // Format currency function
  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return "";
    return new Intl.NumberFormat("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  // Calculate totals
  const totalReceiptCash =
    data?.receiptData?.reduce((sum, item) => sum + (item.cash || 0), 0) || 0;
  const totalReceiptTransfer =
    data?.receiptData?.reduce((sum, item) => sum + (item.transfer || 0), 0) ||
    0;
  const totalPaymentCash =
    data?.paymentData?.reduce((sum, item) => sum + (item.cash || 0), 0) || 0;
  const totalPaymentTransfer =
    data?.paymentData?.reduce((sum, item) => sum + (item.transfer || 0), 0) ||
    0;

  const totalReceipts = totalReceiptCash + totalReceiptTransfer;
  const totalPayments = totalPaymentCash + totalPaymentTransfer;

  // Calculate closing balance
  const closingBalanceAmt =
    (data?.openingBalance || 0) + totalReceipts - totalPayments;

  // Variables for table rendering
  const finalReceiptData = data?.receiptData || [];
  const finalPaymentData = data?.paymentData || [];
  const maxRows = Math.max(finalReceiptData.length, finalPaymentData.length);

  // Pagination logic - 5 entries per page
  const ITEMS_PER_PAGE = 5;
  const [currentPage, setCurrentPage] = useState(1);

  // Calculate total pages for receipt data
  const totalReceiptPages = Math.ceil(finalReceiptData.length / ITEMS_PER_PAGE);
  const receiptStartIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const receiptEndIndex = receiptStartIndex + ITEMS_PER_PAGE;
  const currentReceiptData = finalReceiptData.slice(
    receiptStartIndex,
    receiptEndIndex,
  );

  // Calculate total pages for payment data
  const totalPaymentPages = Math.ceil(finalPaymentData.length / ITEMS_PER_PAGE);
  const paymentStartIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paymentEndIndex = paymentStartIndex + ITEMS_PER_PAGE;
  const currentPaymentData = finalPaymentData.slice(
    paymentStartIndex,
    paymentEndIndex,
  );

  // Total pages (use the maximum of receipt or payment pages)
  const totalPages = Math.max(totalReceiptPages, totalPaymentPages);

  // Calculate totals for table
  const rcash = totalReceiptCash;
  const rtrans = totalReceiptTransfer;
  const pcash = totalPaymentCash;
  const ptrans = totalPaymentTransfer;
  const openingBalanceAmt = data?.openingBalance || 0;

  const rgrand = rcash + rtrans + openingBalanceAmt;
  const pgrand = pcash + ptrans + closingBalanceAmt;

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

  const printRef = useRef<HTMLDivElement>(null);

  // Function to render a single page
  const renderPage = (pageNumber: number) => {
    const receiptStartIndex = (pageNumber - 1) * ITEMS_PER_PAGE;
    const receiptEndIndex = receiptStartIndex + ITEMS_PER_PAGE;
    const pageReceiptData = finalReceiptData.slice(
      receiptStartIndex,
      receiptEndIndex,
    );

    const paymentStartIndex = (pageNumber - 1) * ITEMS_PER_PAGE;
    const paymentEndIndex = paymentStartIndex + ITEMS_PER_PAGE;
    const pagePaymentData = finalPaymentData.slice(
      paymentStartIndex,
      paymentEndIndex,
    );

    return (
      <div key={pageNumber} className="print-page">
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 16,
            paddingBottom: 16,
          }}
        >
          <div
            style={{
              flexShrink: 0,
              border: "1.5px solid #93c5fd",
              borderRadius: "50%",
              padding: 6,
              background: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img
              src="/logo2.jpeg"
              alt="Company Logo"
              style={{
                width: "60px",
                height: "60px",
                borderRadius: "50%",
                objectFit: "cover",
                objectPosition: "center",
              }}
            />
          </div>

          {/* Company Info */}
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontSize: 15,
                fontWeight: 800,
                color: "#1e3a5f",
                lineHeight: 1.3,
                letterSpacing: "0.04em",
                fontFamily: "Georgia, serif",
              }}
            >
              {orgName}
            </div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>
              {orgAddress}
            </div>
            <div style={{ fontSize: 11, color: "#64748b" }}>
              Email: {orgEmail}
            </div>
          </div>
        </div>

        {/* Branch and Date */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
            padding: "8px 12px",
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: 6,
          }}
        >
          <div>
            <span
              style={{
                fontSize: 11,
                color: "#64748b",
                fontWeight: 600,
                marginRight: 8,
              }}
            >
              Branch:
            </span>
            <span
              style={{
                fontSize: 12,
                color: "#1e293b",
                fontWeight: 500,
              }}
            >
              {branchName || "All Branches"}
            </span>
          </div>
          <div>
            <span
              style={{
                fontSize: 11,
                color: "#64748b",
                fontWeight: 600,
                marginRight: 8,
              }}
            >
              Date:
            </span>
            <span
              style={{
                fontSize: 12,
                color: "#1e293b",
                fontWeight: 500,
              }}
            >
              {date || new Date().toLocaleDateString("en-IN")}
            </span>
          </div>
          <div>
            <span
              style={{
                fontSize: 11,
                color: "#64748b",
                fontWeight: 600,
                marginRight: 8,
              }}
            >
              Page:
            </span>
            <span
              style={{
                fontSize: 12,
                color: "#1e293b",
                fontWeight: 500,
              }}
            >
              {pageNumber} of {totalPages}
            </span>
          </div>
        </div>

        {/* Dividers */}
        <div
          style={{
            height: 4,
            background: "#1e3a5f",
            borderRadius: 2,
            marginBottom: 2,
          }}
        />
        <div
          style={{
            height: 2,
            background: "#93c5fd",
            borderRadius: 1,
            marginBottom: 14,
          }}
        />

        {/* Chain Section */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="text-sm font-semibold text-slate-800">
                Introducer Chain Details
              </h2>
              <span className="text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200 rounded px-2 py-0.5">
                Hierarchy
              </span>
            </div>
          </div>

          {/* Chain Content */}
          <div className="px-4 py-4">
            {pageReceiptData && pageReceiptData.length > 0 ? (
              <div>
                {pageReceiptData.map((member: any, index: number) => {
                  const actualIndex = receiptStartIndex + index;
                  const name = member.particulars.includes(":")
                    ? member.particulars.split(":").slice(1).join(":").trim()
                    : member.particulars;

                  return (
                    <div key={member.id}>
                      {/* Member card */}
                      <div className="group relative bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex items-center gap-4 mb-4 print:shadow-none print:border-gray-300">
                        {/* User Icon */}
                        <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                          <FaUserAlt className="text-blue-600 text-lg" />
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-900 text-base leading-tight print:text-sm">
                            {name}
                          </p>
                          <div className="flex items-center gap-3 mt-2">
                            <span className="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-100 rounded-full px-2 py-1 font-mono">
                              <svg
                                width="8"
                                height="8"
                                viewBox="0 0 10 10"
                                fill="none"
                                className="opacity-50"
                              >
                                <rect
                                  x="1"
                                  y="1"
                                  width="8"
                                  height="8"
                                  rx="2"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                />
                                <path
                                  d="M3 5h4M5 3v4"
                                  stroke="currentColor"
                                  strokeWidth="1.2"
                                  strokeLinecap="round"
                                />
                              </svg>
                              Level {actualIndex + 1}
                            </span>
                          </div>
                        </div>

                        {/* Level Number */}
                        <div className="shrink-0 text-center">
                          <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-widest block leading-none mb-1">
                            Level
                          </span>
                          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold text-lg flex items-center justify-center print:bg-gray-100 print:text-gray-700">
                            {actualIndex + 1}
                          </div>
                        </div>
                      </div>

                      {/* Arrow Connector */}
                      {index < pageReceiptData.length - 1 && (
                        <div className="flex justify-center py-2">
                          <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center print:bg-gray-400 print:text-white">
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 16 16"
                              fill="none"
                            >
                              <path
                                d="M4 6L8 10L12 6"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 px-6">
                <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 5v14M5 12h14"
                      stroke="#9ca3af"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <p className="text-gray-500 font-semibold text-sm">
                  No chain data available
                </p>
                <p className="text-gray-400 text-xs mt-1">
                  Select an introducer to view their chain
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const [orgName, setOrgName] = useState<string | null>(null);
  const [orgAddress, setOrgAddress] = useState<string | null>(null);
  const [orgEmail, setOrgEmail] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== undefined) {
      const cookieOrgName = getCookieData<string | null>("PriOrgName");
      const cookieOrgAddress = getCookieData<string | null>("PriOrgAdd");
      const cookieOrgEmail = getCookieData<string | null>("PriOrgMail");

      // Convert to string and provide fallback
      setOrgName(cookieOrgName);
      setOrgAddress(cookieOrgAddress);
      setOrgEmail(cookieOrgEmail);
    }
  }, []);

  const generatePDF = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Receipt_Payment_Report_${data?.reportNumber || data?.date || "Unknown"}`,
    // pageStyle: `
    //   @page {
    //     size: A4 portrait;
    //     margin: 12mm 14mm;
    //   }
    //   @media print {
    //     html, body {
    //       width: 210mm;
    //       height: 297mm;
    //       margin: 0 !important;
    //       padding: 0 !important;
    //       -webkit-print-color-adjust: exact;
    //       print-color-adjust: exact;
    //       color-adjust: exact;
    //     }
    //     .receipt-wrapper {
    //       width: 100% !important;
    //       max-width: 100% !important;
    //       height: auto !important;
    //       min-height: auto !important;
    //       margin: 0 !important;
    //       padding: 0 !important;
    //       box-shadow: none !important;
    //       border-radius: 0 !important;
    //       border: 1.5px solid #1a3a5c !important;
    //       page-break-inside: avoid;
    //     }
    //     .no-print {
    //       display: none !important;
    //     }
    //     .print-scroll-wrapper {
    //       overflow: visible !important;
    //       height: auto !important;
    //     }
    //   }
    // `,

    pageStyle: `
      @page {
        margin: 8mm;
        size: A4 portrait;
      }
      @media print {
        body {
          margin: 0;
          padding: 0;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .print-page {
          page-break-after: always;
          width: 100%;
          height: 100vh;
          box-sizing: border-box;
          border: 2px solid #1a3a5c !important;
          padding: 20px;
          background: white;
          position: relative;
        }
        .print-page:last-child {
          page-break-after: auto;
        }
        .print\:w-full {
          width: 100% !important;
          max-width: 100% !important;
        }
        .print\:h-auto {
          height: auto !important;
          min-height: auto !important;
        }
        .print\:h-full {
          height: 100% !important;
        }
        .print\:m-0 {
          margin: 0 !important;
        }
        .print\:p-2 {
          padding: 8px !important;
        }
        .print\\:shadow-none {
          box-shadow: none !important;
        }
        .print\\:border-2 {
          border-width: 1px !important;
        }
        .receipt-wrapper {
          box-shadow: none !important;
          border-radius: 0 !important;
          border: none !important;
          padding: 0 !important;
          margin: 0 !important;
        }
        .print-scroll-wrapper {
          overflow: visible !important;
        }
        .no-print {
          display: none !important;
        }
      }
    `,
  });

  return (
    <Dialog open={openDialog} onOpenChange={setOpenDialog}>
      <DialogContent className="flex flex-col w-full max-w-[95vw] sm:max-w-xl md:max-w-2xl lg:max-w-3xl max-h-[92vh] p-0 gap-0 rounded-xl overflow-hidden shadow-2xl border-0">
        {/* Dialog Header */}
        <DialogHeader className="px-5 py-3.5 border-b bg-white shrink-0">
          <DialogTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <span className="inline-block w-2 h-5 rounded bg-blue-600" />
            Preview — Accounting Report Receipt/Payment
          </DialogTitle>
        </DialogHeader>

        {/* Scrollable Preview Area */}
        <div className="print-scroll-wrapper flex-1 overflow-y-auto bg-gray-100 px-4 py-5 print:h-full">
          {/* Print Container - All Pages */}
          <div ref={printRef} className="print:h-full">
            {/* For screen display - show all data without pagination */}
            <div className="block print:hidden">
              <div
                className="receipt-wrapper"
                style={{
                  background: "#fff",
                  width: "100%",
                  maxWidth: 720,
                  margin: "0 auto",
                  borderRadius: 10,
                  boxShadow: "0 4px 32px 0 rgba(30,58,95,0.13)",
                  border: "1.5px solid #1a3a5c",
                  padding: "28px 28px 20px 28px",
                  boxSizing: "border-box",
                  height: "100%",
                }}
              >
                {/* Header */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 16,
                    paddingBottom: 16,
                  }}
                >
                  {/* Logo */}
                  <div
                    style={{
                      flexShrink: 0,
                      border: "1.5px solid #93c5fd",
                      borderRadius: 8,
                      padding: 6,
                      background: "#eff6ff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <img
                      src="/logo5.jpg"
                      alt="Company Logo"
                      style={{
                        width: "80px",
                        height: "80px",
                        objectFit: "contain",
                        objectPosition: "center",
                      }}
                    />
                  </div>

                  {/* Company Info */}
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 800,
                        color: "#1e3a5f",
                        lineHeight: 1.3,
                        letterSpacing: "0.04em",
                        fontFamily: "Georgia, serif",
                      }}
                    >
                      {orgName}
                    </div>
                    <div
                      style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}
                    >
                      {orgAddress}
                    </div>
                    <div style={{ fontSize: 11, color: "#64748b" }}>
                      Email: {orgEmail}
                    </div>
                  </div>
                </div>

                {/* Branch and Date */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 16,
                    padding: "8px 12px",
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: 6,
                  }}
                >
                  <div>
                    <span
                      style={{
                        fontSize: 11,
                        color: "#64748b",
                        fontWeight: 600,
                        marginRight: 8,
                      }}
                    >
                      Branch:
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        color: "#1e293b",
                        fontWeight: 500,
                      }}
                    >
                      {branchName || "All Branches"}
                    </span>
                  </div>
                  <div>
                    <span
                      style={{
                        fontSize: 11,
                        color: "#64748b",
                        fontWeight: 600,
                        marginRight: 8,
                      }}
                    >
                      Date:
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        color: "#1e293b",
                        fontWeight: 500,
                      }}
                    >
                      {date || new Date().toLocaleDateString("en-IN")}
                    </span>
                  </div>
                </div>

                {/* Dividers */}
                <div
                  style={{
                    height: 4,
                    background: "#1e3a5f",
                    borderRadius: 2,
                    marginBottom: 2,
                  }}
                />
                <div
                  style={{
                    height: 2,
                    background: "#93c5fd",
                    borderRadius: 1,
                    marginBottom: 14,
                  }}
                />

                {/* Chain Section - Show all data */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  {/* Header */}
                  <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <h2 className="text-sm font-semibold text-slate-800">
                        Introducer Chain Details
                      </h2>
                      <span className="text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200 rounded px-2 py-0.5">
                        Hierarchy
                      </span>
                    </div>
                  </div>

                  {/* Chain Content - All data */}
                  <div className="px-4 py-4">
                    {finalReceiptData && finalReceiptData.length > 0 ? (
                      <div>
                        {finalReceiptData.map((member: any, index: number) => {
                          const name = member.particulars.includes(":")
                            ? member.particulars
                                .split(":")
                                .slice(1)
                                .join(":")
                                .trim()
                            : member.particulars;

                          return (
                            <div key={member.id}>
                              {/* Member card */}
                              <div className="group relative bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex items-center gap-4 mb-4 print:shadow-none print:border-gray-300">
                                {/* User Icon */}
                                <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                                  <FaUserAlt className="text-blue-600 text-lg" />
                                </div>

                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                  <p className="font-semibold text-gray-900 text-base leading-tight print:text-sm">
                                    {name}
                                  </p>
                                  <div className="flex items-center gap-3 mt-2">
                                    <span className="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-100 rounded-full px-2 py-1 font-mono">
                                      <svg
                                        width="8"
                                        height="8"
                                        viewBox="0 0 10 10"
                                        fill="none"
                                        className="opacity-50"
                                      >
                                        <rect
                                          x="1"
                                          y="1"
                                          width="8"
                                          height="8"
                                          rx="2"
                                          stroke="currentColor"
                                          strokeWidth="1.5"
                                        />
                                        <path
                                          d="M3 5h4M5 3v4"
                                          stroke="currentColor"
                                          strokeWidth="1.2"
                                          strokeLinecap="round"
                                        />
                                      </svg>
                                      Level {index + 1}
                                    </span>
                                  </div>
                                </div>

                                {/* Level Number */}
                                <div className="shrink-0 text-center">
                                  <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-widest block leading-none mb-1">
                                    Level
                                  </span>
                                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold text-lg flex items-center justify-center print:bg-gray-100 print:text-gray-700">
                                    {index + 1}
                                  </div>
                                </div>
                              </div>

                              {/* Arrow Connector */}
                              {index < finalReceiptData.length - 1 && (
                                <div className="flex justify-center py-2">
                                  <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center print:bg-gray-400 print:text-white">
                                    <svg
                                      width="16"
                                      height="16"
                                      viewBox="0 0 16 16"
                                      fill="none"
                                    >
                                      <path
                                        d="M4 6L8 10L12 6"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                      />
                                    </svg>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-12 px-6">
                        <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
                          <svg
                            width="28"
                            height="28"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <path
                              d="M12 5v14M5 12h14"
                              stroke="#9ca3af"
                              strokeWidth="2"
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>
                        <p className="text-gray-500 font-semibold text-sm">
                          No chain data available
                        </p>
                        <p className="text-gray-400 text-xs mt-1">
                          Select an introducer to view their chain
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* For print - show all pages with pagination */}
            <div className="hidden print:block">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (pageNumber) => renderPage(pageNumber),
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="px-5 py-3 mb-2 border-t bg-white shrink-0 flex gap-2 justify-end">
          <Button
            variant="outline"
            onClick={() => setOpenDialog(false)}
            size="default"
            className="gap-1.5 min-w-25 border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            <X className="w-4 h-4" />
            Cancel
          </Button>
          <Button
            onClick={() => generatePDF()}
            size="default"
            className="gap-1.5 min-w-30 bg-blue-700 hover:bg-blue-800 text-white"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PreviewReport;
