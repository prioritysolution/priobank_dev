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
import { ArrowUpDown } from "lucide-react";

interface MembershipReceiptProps {
  openDialog: boolean;
  setOpenDialog: (open: boolean) => void;
  data?: Array<{
    Schl_Id: number;
    EMI_No: number;
    Policy_Amount: string;
    Due_Date: string;
    Policy_No: string;
    Name: string;
    Member_Code: string;
    Branch_Name: string;
    Branch_Code: string;
    Bank_Name?: string;
    Bank_IFSC?: string;
    Account_No?: string;
    Holder_Name?: string;
  }>;
}

// ── Column definitions ────────────────────────────────────────────────────────
const COLUMNS = [
  { label: "SI", key: null, cls: "w-10" },
  { label: "Member", key: "Name", cls: "min-w-[180px]" },
  { label: "Installment", key: "EMI_No", cls: "min-w-[40px] text-right" },
  { label: "Amount", key: "Policy_Amount", cls: "min-w-[110px] text-right" },
  { label: "Branch", key: "Branch_Name", cls: "min-w-[130px]" },
  { label: "Bank", key: "Bank_Name", cls: "min-w-[150px]" },
  { label: "Account Holder", key: "Holder_Name", cls: "min-w-[160px]" },
];

// ── Utils ─────────────────────────────────────────────────────────────────────
const formatCurrency = (amount: string | number): string => {
  const n = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n || 0);
};

const formatDate = (dateString: string): string => {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getInitials = (name: string) =>
  name
    ?.split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || "?";

const AVATAR_COLORS = [
  "bg-violet-100 text-violet-700",
  "bg-sky-100 text-sky-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-teal-100 text-teal-700",
];

const avatarColor = (name: string) =>
  AVATAR_COLORS[(name?.charCodeAt(0) || 0) % AVATAR_COLORS.length];

// ── Badge ─────────────────────────────────────────────────────────────────────
const Badge = ({
  children,
  variant = "default",
}: {
  children: React.ReactNode;
  variant?: "default" | "success" | "info";
}) => {
  const styles = {
    default: "bg-slate-100 text-slate-600",
    success: "bg-emerald-50 text-emerald-700",
    info: "bg-blue-50 text-blue-700",
  };
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium ${styles[variant]}`}
    >
      {children}
    </span>
  );
};

// ── Desktop Table Component (without switch) ────────────────────────────────────
const DesktopTable = ({
  rows = [],
  showBorder = false,
  columnWidths = [],
  startIndex = 0,
}: {
  rows?: any[];
  showBorder?: boolean;
  columnWidths?: string[];
  startIndex?: number;
}) => {
  const safeRows = Array.isArray(rows) ? rows : [];

  return (
    // shadow-sm
    <div
      className={`w-full ${showBorder ? "border-2 border-black" : "rounded-xl border border-slate-100"}  print:overflow-visible overflow-x-auto`}
    >
      <table className="w-full border-collapse text-sm print:border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-100">
            {COLUMNS.map(({ label, cls }, index) => (
              <th
                key={label}
                style={{
                  width: columnWidths[index] || "auto",
                }}
                className={`
                  py-3 px-2 text-[11px] font-semibold uppercase tracking-wider
                  text-slate-800 whitespace-nowrap select-none text-left
                  first:pl-4 last:pr-4
                  ${cls.includes("text-right") ? "text-right" : ""}
                  ${cls.includes("text-center") ? "text-center" : ""}
                  ${cls}
                `}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white">
          {safeRows.length === 0 ? (
            <tr>
              <td
                colSpan={COLUMNS.length}
                className="text-center py-8 text-slate-800"
              >
                No data found
              </td>
            </tr>
          ) : (
            safeRows.map((row, i) => (
              <tr
                key={row.Schl_Id}
                className="group hover:bg-blue-50/40 transition-colors duration-100 border-b border-slate-100"
              >
                {/* # */}
                <td
                  style={{ width: columnWidths[0] || "auto" }}
                  className="py-3 px-2 pl-4"
                >
                  <span className="font-mono text-[13px] text-slate-800 tabular-nums">
                    {String(startIndex + i + 1).padStart(2, "0")}
                  </span>
                </td>

                {/* Member */}
                <td
                  style={{ width: columnWidths[1] || "auto" }}
                  className="py-3 px-2"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-slate-800 truncate leading-tight">
                      {row.Name || "—"}
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono truncate leading-tight mt-0.5">
                      {row.Policy_No || "—"}
                    </p>
                  </div>
                </td>

                {/* Installment */}
                <td
                  style={{ width: columnWidths[2] || "auto" }}
                  className="py-3 px-2"
                >
                  <span className="text-[13px] text-slate-800 font-medium">
                    EMI #{row.EMI_No ?? "—"}
                  </span>
                  <p className="text-[11px] text-slate-400 mt-1 whitespace-nowrap">
                    {formatDate(row.Due_Date)}
                  </p>
                </td>

                {/* Amount */}
                <td
                  style={{ width: columnWidths[3] || "auto" }}
                  className="py-3 px-2 text-right"
                >
                  <span className="font-mono text-[13px] font-bold text-slate-800 whitespace-nowrap">
                    ₹{formatCurrency(row.Policy_Amount || 0)}
                  </span>
                </td>

                {/* Branch */}
                <td
                  style={{ width: columnWidths[4] || "auto" }}
                  className="py-3 px-2"
                >
                  <span className="text-[13px] text-slate-600 whitespace-nowrap">
                    {row.Branch_Name || "—"}
                  </span>
                  <p className="text-[11px] text-slate-400 font-mono">
                    {row.Branch_Code || ""}
                  </p>
                </td>

                {/* Bank */}
                <td
                  style={{ width: columnWidths[5] || "auto" }}
                  className="py-3 px-2"
                >
                  <span className="text-[13px] text-slate-700 font-medium whitespace-nowrap">
                    {row.Bank_Name || "—"}
                  </span>
                  <p className="text-[11px] text-slate-400 font-mono truncate">
                    {row.Bank_IFSC || "—"}
                  </p>
                </td>

                {/* Account Holder */}
                <td
                  style={{ width: columnWidths[6] || "auto" }}
                  className="py-3 px-2 pr-4"
                >
                  <span className="text-[13px] text-slate-700 whitespace-nowrap">
                    {row.Holder_Name || "—"}
                  </span>
                  <p className="text-[11px] text-slate-400 font-mono truncate">
                    {row.Account_No || "—"}
                  </p>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

const MembershipReceipt = ({
  openDialog,
  setOpenDialog,
  data,
}: MembershipReceiptProps) => {
  console.log("MembershipReceipt data=", data);

  const [orgName, setOrgName] = useState<string | null>(null);
  const [orgAddress, setOrgAddress] = useState<string | null>(null);
  const [orgEmail, setOrgEmail] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const SCREEN_ITEMS_PER_PAGE = 25;
  const PRINT_ITEMS_PER_PAGE = 12; // Adjusted to fit A4 landscape perfectly without native page breaks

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

  const printRef = useRef<HTMLDivElement>(null);

  // Pagination logic
  const totalPages = data ? Math.ceil(data.length / SCREEN_ITEMS_PER_PAGE) : 0;
  const printTotalPages = data
    ? Math.ceil(data.length / PRINT_ITEMS_PER_PAGE)
    : 0;
  const startIndex = (currentPage - 1) * SCREEN_ITEMS_PER_PAGE;
  const endIndex = startIndex + SCREEN_ITEMS_PER_PAGE;
  const currentData = data ? data.slice(startIndex, endIndex) : [];

  const generatePDF = useReactToPrint({
    contentRef: printRef,
    documentTitle: `MIS_Voucher_Report_${new Date().toISOString().split("T")[0]}`,

    pageStyle: `
      @page {
        margin: 20mm 15mm 15mm 15mm;
        size: A4 landscape;
      }
      @media print {
        thead {
          display: table-header-group;
        }
        tr {
          page-break-inside: avoid;
        }
        body {
          margin: 0;
          padding: 0;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .print-page {
          page-break-after: always;
          page-break-inside: avoid;
          width: 100%;
          box-sizing: border-box;
          border: none !important;
          padding: 20px;
          background: white;
          position: relative;
        }
        .print-header {
          page-break-inside: avoid;
          page-break-after: avoid;
          margin-bottom: 20px !important;
          display: block !important;
          visibility: visible !important;
        }
        .print-page .print-header,
        .print-only .print-header,
        .print-page > .print-header {
          display: block !important;
          visibility: visible !important;
          position: relative !important;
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
              .receipt-wrapper {
          width: 100% !important;
          max-width: 100% !important;
          border: none !important;
          margin: 0 !important;
          padding: 10px !important;
          box-sizing: border-box !important;
          background: white !important;
          page-break-inside: avoid;
          overflow: hidden !important;
        }
        table {
          width: 100% !important;
          max-width: 100% !important;
          border: 2px solid black !important;
          border-collapse: collapse !important;
          margin: 0 !important;
          font-size: 10px !important;
          box-shadow: none !important;
        }
        th {
          border: 2px solid black !important;
          background-color: #f8fafc !important;
          padding: 4px 6px !important;
          font-size: 9px !important;
          text-align: left !important;
        }
        td {
          border: 1px solid black !important;
          padding: 3px 6px !important;
          font-size: 9px !important;
          vertical-align: top !important;
          word-wrap: break-word !important;
        }
        tr {
          page-break-inside: avoid;
          page-break-after: auto;
        }
        .pagination-controls {
          display: none !important;
        }
        .screen-only {
          display: none !important;
        }
        .print-only {
          display: block !important;
        }
        .print-scroll-wrapper {
          overflow: visible !important;
          height: auto !important;
        }
        .print-page {
            transform: rotate(0deg); /* ensure no rotation */
          }
      }

      }
    `,
  });

  return (
    <>
      <style>{`
        .screen-only {
          display: block;
        }
        .print-only {
          display: none;
        }
        @media print {
          .screen-only {
            display: none !important;
          }
          .print-only {
            display: block !important;
          }
        }
      `}</style>
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="flex flex-col w-full max-w-[150vw] sm:max-w-xl md:max-w-2xl lg:max-w-5xl max-h-[92vh] p-0 gap-0 rounded-xl overflow-hidden shadow-2xl border-0">
          {/* Dialog Header */}
          <DialogHeader className="px-5 py-3.5 border-b bg-white shrink-0">
            <DialogTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
              <span className="inline-block w-2 h-5 rounded bg-blue-600" />
              Preview — MIS Voucher Report
            </DialogTitle>
          </DialogHeader>

          {/* Scrollable Preview Area */}
          <div className="print-scroll-wrapper flex-1 overflow-y-auto bg-gray-100 px-4 py-5 w-full">
            {/* A4 Shadow Preview */}
            <div
              ref={printRef}
              className="receipt-wrapper print:receipt-wrapper"
              style={{
                background: "#fff",
                width: "100%",
                margin: "0 auto",
                borderRadius: 10,
                // boxShadow: "0 4px 32px 0 rgba(30,58,95,0.13)",
                padding: "20px",
                boxSizing: "border-box",
              }}
            >
              {/* body section */}
              <div className="mt-4">
                {/* Screen view - paginated */}
                <div className="screen-only">
                  <DesktopTable
                    rows={currentData}
                    showBorder={true}
                    startIndex={startIndex}
                    columnWidths={[
                      "5%", // #
                      "18%", // Member
                      "12%", // Installment
                      "10%", // Amount
                      "15%", // Branch
                      "20%", // Bank
                      "20%", // Account Holder
                    ]}
                  />

                  {/* Pagination Controls */}
                  {totalPages > 1 && (
                    <div className="pagination-controls flex justify-between items-center mt-6 mb-4">
                      <button
                        onClick={() =>
                          setCurrentPage((prev) => Math.max(1, prev - 1))
                        }
                        disabled={currentPage === 1}
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
                      >
                        Previous
                      </button>

                      <span className="text-sm font-medium text-gray-700">
                        Page {currentPage} of {totalPages}
                      </span>

                      <button
                        onClick={() =>
                          setCurrentPage((prev) =>
                            Math.min(totalPages, prev + 1),
                          )
                        }
                        disabled={currentPage === totalPages}
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>

                {/* Print view - paginated with headers */}
                <div className="print-only">
                  {data && data.length > 0 ? (
                    Array.from({ length: printTotalPages }, (_, pageIndex) => {
                      const pageStartIndex = pageIndex * PRINT_ITEMS_PER_PAGE;
                      const pageEndIndex =
                        pageStartIndex + PRINT_ITEMS_PER_PAGE;
                      const pageData = data.slice(pageStartIndex, pageEndIndex);

                      return (
                        <div key={pageIndex} className="print-page">
                          {/* Header for each page */}
                          <div
                            className="print-header"
                            style={{ marginBottom: "24px" }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "flex-start",
                                gap: 16,
                                paddingBottom: 16,
                              }}
                            >
                              {/* Logo */}
                              {/* Logo */}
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
                                    fontSize: 14,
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
                                  style={{
                                    fontSize: 10,
                                    color: "#64748b",
                                    marginTop: 4,
                                  }}
                                >
                                  {orgAddress}
                                </div>
                                <div style={{ fontSize: 10, color: "#64748b" }}>
                                  Email: {orgEmail}
                                </div>
                                <div
                                  style={{
                                    fontSize: 10,
                                    color: "#64748b",
                                    marginTop: 2,
                                  }}
                                >
                                  MIS Voucher Report - Page {pageIndex + 1} of{" "}
                                  {printTotalPages}
                                </div>
                              </div>
                            </div>

                            {/* Dividers */}
                            <div
                              style={{
                                height: 3,
                                background: "#1e3a5f",
                                borderRadius: 2,
                                marginBottom: 2,
                              }}
                            />
                            <div
                              style={{
                                height: 1.5,
                                background: "#93c5fd",
                                borderRadius: 1,
                                marginBottom: 12,
                              }}
                            />
                          </div>

                          {/* Table for this page */}
                          <DesktopTable
                            rows={pageData}
                            showBorder={false}
                            startIndex={pageStartIndex}
                            columnWidths={[
                              "5%", // #
                              "18%", // Member
                              "12%", // Installment
                              "10%", // Amount
                              "15%", // Branch
                              "20%", // Bank
                              "20%", // Account Holder
                            ]}
                          />
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center text-gray-500 py-8">
                      No data available
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Footer Buttons */}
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
    </>
  );
};

export default MembershipReceipt;
