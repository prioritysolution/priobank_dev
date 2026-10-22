"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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
import { REPORT_TYPES } from "./reportTypes";

type PrintColumn = {
  key: string;
  label: string;
  align?: "left" | "right" | "center";
  width?: string;
  nowrap?: boolean;
};

const REPORT_META: Record<
  string,
  { title: string; columns: PrintColumn[] }
> = {
  [REPORT_TYPES.APPLICATION]: {
    title: "Application Register",
    columns: [
      {
        key: "applicationDate",
        label: "Appl. Date",
        width: "7%",
        nowrap: true,
      },
      {
        key: "applicationNo",
        label: "Appl. No.",
        width: "7%",
        nowrap: true,
      },
      {
        key: "primaryMember",
        label: "Primary Member",
        width: "18%",
        nowrap: false,
      },
      {
        key: "jointMember",
        label: "Joint Member",
        width: "10%",
        nowrap: false,
      },
      {
        key: "agentName",
        label: "Agent Name",
        width: "9%",
        nowrap: false,
      },
      {
        key: "guarantor",
        label: "Guarantor",
        width: "9%",
        nowrap: false,
      },
      {
        key: "mortgageDetails",
        label: "Mortgage Details",
        width: "10%",
        nowrap: false,
      },
      {
        key: "loanPurpose",
        label: "Loan Purpose",
        width: "8%",
        nowrap: false,
      },
      {
        key: "applicationAmount",
        label: "Appl. Amount",
        align: "right",
        width: "9%",
        nowrap: true,
      },
      {
        key: "chargesFees",
        label: "Charges Fees",
        align: "right",
        width: "8%",
        nowrap: true,
      },
    ],
  },
  [REPORT_TYPES.DISBURSEMENT]: {
    title: "Disbursement Register",
    columns: [
      {
        key: "groupCodeName",
        label: "Group Code & Name",
        width: "12%",
        nowrap: false,
      },
      {
        key: "applicationDate",
        label: "Appl. Date",
        width: "7%",
        nowrap: true,
      },
      {
        key: "applicationNo",
        label: "Appl. No.",
        width: "7%",
        nowrap: true,
      },
      {
        key: "applicationAmount",
        label: "Appl. Amt",
        align: "right",
        width: "8%",
        nowrap: true,
      },
      {
        key: "primaryMember",
        label: "Primary Member",
        width: "14%",
        nowrap: false,
      },
      {
        key: "jointMember",
        label: "Joint Member",
        width: "10%",
        nowrap: false,
      },
      {
        key: "accountNo",
        label: "A/c No.",
        width: "7%",
        nowrap: true,
      },
      {
        key: "disbursementDate",
        label: "Disb. Date",
        width: "7%",
        nowrap: true,
      },
      {
        key: "disbursementAmount",
        label: "Disb. Amt",
        align: "right",
        width: "8%",
        nowrap: true,
      },
      {
        key: "paymentMode",
        label: "Mode",
        width: "5%",
        nowrap: true,
      },
      { key: "remarks", label: "Remarks", width: "8%", nowrap: false },
    ],
  },
  [REPORT_TYPES.REPAYMENT]: {
    title: "Repayment Register",
    columns: [
      {
        key: "collectionDate",
        label: "Collection Date",
        width: "10%",
        nowrap: true,
      },
      {
        key: "accountNo",
        label: "Account No.",
        width: "9%",
        nowrap: true,
      },
      {
        key: "memberName",
        label: "Member Code & Name",
        width: "20%",
        nowrap: false,
      },
      {
        key: "noOfInstallment",
        label: "Instl",
        width: "5%",
        nowrap: true,
      },
      {
        key: "principalAmount",
        label: "Principal",
        align: "right",
        width: "10%",
        nowrap: true,
      },
      {
        key: "interestAmount",
        label: "Interest",
        align: "right",
        width: "9%",
        nowrap: true,
      },
      {
        key: "collectionAmount",
        label: "Total Coll.",
        align: "right",
        width: "11%",
        nowrap: true,
      },
      {
        key: "collectionMode",
        label: "Mode",
        width: "7%",
        nowrap: true,
      },
      {
        key: "outstandingAmount",
        label: "Outstanding",
        align: "right",
        width: "12%",
        nowrap: true,
      },
    ],
  },
  [REPORT_TYPES.LOAN_DETAILED]: {
    title: "Loan Detailed List",
    columns: [
      {
        key: "accountNo",
        label: "Account No",
        width: "8%",
        nowrap: true,
      },
      {
        key: "memberName",
        label: "Member Name",
        width: "18%",
        nowrap: false,
      },
      {
        key: "loanDate",
        label: "Loan Date",
        width: "8%",
        nowrap: true,
      },
      {
        key: "openingBalance",
        label: "Opening Bal",
        align: "right",
        width: "9%",
        nowrap: true,
      },
      {
        key: "disbursementAmount",
        label: "Disb. Amt",
        align: "right",
        width: "9%",
        nowrap: true,
      },
      {
        key: "collectionAmount",
        label: "Collection",
        align: "right",
        width: "9%",
        nowrap: true,
      },
      {
        key: "outstandingAmount",
        label: "Outstanding",
        align: "right",
        width: "9%",
        nowrap: true,
      },
      {
        key: "interestReceivable",
        label: "Int. Rec.",
        align: "right",
        width: "8%",
        nowrap: true,
      },
      {
        key: "overDueInstallment",
        label: "OD Instl",
        width: "6%",
        nowrap: true,
      },
      {
        key: "overDueAmount",
        label: "OD Amt",
        align: "right",
        width: "8%",
        nowrap: true,
      },
    ],
  },
};

interface PreviewReportProps {
  openDialog: boolean;
  setOpenDialog: (open: boolean) => void;
  data?: Array<Record<string, string>>;
  reportType: string;
  fromDate?: string;
  toDate?: string;
  branchName?: string;
}

const formatDate = (value?: string) => {
  if (!value) return "—";
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return value;
  }
};

const cell = (value?: string) => (value?.trim() ? value.trim() : "—");

const PreviewReport = ({
  openDialog,
  setOpenDialog,
  data = [],
  reportType,
  fromDate = "",
  toDate = "",
  branchName = "",
}: PreviewReportProps) => {
  const printRef = useRef<HTMLDivElement>(null);
  const [orgName, setOrgName] = useState<string | null>(null);
  const [orgAddress, setOrgAddress] = useState<string | null>(null);
  const [orgEmail, setOrgEmail] = useState<string | null>(null);

  const meta =
    REPORT_META[String(reportType)] ||
    REPORT_META[REPORT_TYPES.APPLICATION];
  const columns = meta.columns;
  const reportTitle = meta.title;

  const displayBranchName = useMemo(() => {
    if (branchName?.trim()) return branchName.trim();
    const fromRow = data.find((r) => r.branchName?.trim())?.branchName;
    return fromRow?.trim() || "";
  }, [branchName, data]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrgName(getCookieData<string | null>("PriOrgName"));
      setOrgAddress(getCookieData<string | null>("PriOrgAdd"));
      setOrgEmail(getCookieData<string | null>("PriOrgMail"));
    }
  }, []);

  const generatePDF = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Loan_${reportTitle.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}`,
    pageStyle: `
      @page {
        margin: 10mm 16mm;
        size: A4 landscape;
      }
      @media print {
        html, body {
          width: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
          background: #fff !important;
        }
        .receipt-wrapper {
          box-shadow: none !important;
          border: none !important;
          border-radius: 0 !important;
          padding: 0 4mm !important;
          margin: 0 auto !important;
          max-width: none !important;
          width: 100% !important;
          overflow: visible !important;
          box-sizing: border-box !important;
        }
        .receipt-wrapper table {
          page-break-inside: auto !important;
          width: 100% !important;
          max-width: 100% !important;
          margin: 0 auto !important;
          table-layout: fixed !important;
          border-collapse: collapse !important;
        }
        .receipt-wrapper th,
        .receipt-wrapper td {
          padding: 5px 4px !important;
          color: #000 !important;
          background: #fff !important;
          vertical-align: top !important;
          word-wrap: break-word !important;
          overflow-wrap: break-word !important;
        }
        .receipt-wrapper .print-header-cell {
          padding: 4px 0 10px 0 !important;
        }
        .receipt-wrapper .col-narrow {
          white-space: nowrap !important;
        }
        tr {
          page-break-inside: avoid !important;
        }
        thead {
          display: table-header-group !important;
        }
        .no-print {
          display: none !important;
        }
      }
    `,
  });

  const dateRangeLabel =
    fromDate || toDate
      ? `(${formatDate(fromDate)} to ${formatDate(toDate)})`
      : "";

  return (
    <Dialog open={openDialog} onOpenChange={setOpenDialog}>
      <DialogContent className="flex max-h-[92vh] w-full max-w-[95vw] flex-col gap-0 overflow-hidden rounded-xl border-0 p-0 shadow-2xl sm:max-w-4xl md:max-w-5xl lg:max-w-6xl">
        <DialogHeader className="shrink-0 border-b bg-white px-5 py-3.5">
          <DialogTitle className="flex items-center gap-2 text-base font-semibold text-gray-800">
            <span className="inline-block h-5 w-2 rounded bg-blue-600" />
            Preview — {reportTitle}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto bg-gray-100 px-4 py-5">
          <div
            ref={printRef}
            className="receipt-wrapper"
            style={{
              background: "#fff",
              width: "100%",
              margin: "0 auto",
              borderRadius: 8,
              border: "1px solid #e2e8f0",
              padding: "16px 12px",
              boxSizing: "border-box",
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                tableLayout: "fixed",
              }}
            >
              <thead>
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    className="print-header-cell"
                    style={{
                      border: "none",
                      padding: "8px 0 12px",
                      background: "#ffffff",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 16,
                        paddingBottom: 12,
                      }}
                    >
                      <div
                        style={{
                          flexShrink: 0,
                          border: "1px solid #cbd5e1",
                          borderRadius: "50%",
                          padding: 4,
                          background: "#ffffff",
                        }}
                      >
                        <img
                          src="/logo2.jpeg"
                          alt="Company Logo"
                          style={{
                            width: 55,
                            height: 55,
                            borderRadius: "50%",
                            objectFit: "cover",
                          }}
                        />
                      </div>
                      <div style={{ flex: 1, textAlign: "left" }}>
                        <div
                          style={{
                            fontSize: 16,
                            fontWeight: 800,
                            color: "#000",
                            lineHeight: 1.2,
                          }}
                        >
                          {orgName || "CREDIT COOPERATIVE SOCIETY LTD."}
                        </div>
                        <div
                          style={{
                            fontSize: 11,
                            color: "#000",
                            marginTop: 3,
                          }}
                        >
                          {orgAddress || "—"}
                        </div>
                        <div style={{ fontSize: 11, color: "#000" }}>
                          Email: {orgEmail || "—"}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        height: 1,
                        background: "#000",
                        marginBottom: 12,
                      }}
                    />

                    <div
                      style={{
                        textAlign: "center",
                        fontSize: 14,
                        fontWeight: 800,
                        color: "#000",
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                      }}
                    >
                      {reportTitle} {dateRangeLabel}
                    </div>

                    {displayBranchName ? (
                      <div
                        style={{
                          textAlign: "center",
                          fontSize: 12,
                          fontWeight: 600,
                          color: "#000",
                          marginTop: 6,
                        }}
                      >
                        Branch Name: {displayBranchName}
                      </div>
                    ) : null}
                  </td>
                </tr>
                <tr>
                  <th
                    style={{
                      padding: "6px 4px",
                      border: "1px solid #000",
                      fontSize: 9,
                      textAlign: "center",
                      background: "#fff",
                      color: "#000",
                      width: "3%",
                      fontWeight: 700,
                    }}
                  >
                    Sl
                  </th>
                  {columns.map((col) => {
                    const nowrap = col.nowrap ?? Boolean(col.width);
                    return (
                      <th
                        key={col.key}
                        className={nowrap ? "col-narrow" : undefined}
                        style={{
                          padding: "6px 4px",
                          border: "1px solid #000",
                          fontSize: 9,
                          textAlign: col.align || "left",
                          background: "#fff",
                          color: "#000",
                          whiteSpace: nowrap ? "nowrap" : "normal",
                          width: col.width,
                          overflow: "hidden",
                          fontWeight: 700,
                          lineHeight: 1.25,
                        }}
                      >
                        {col.label}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {data.length === 0 ? (
                  <tr>
                    <td
                      colSpan={columns.length + 1}
                      style={{
                        padding: "24px",
                        border: "1px solid #000",
                        textAlign: "center",
                        color: "#000",
                        fontSize: 12,
                      }}
                    >
                      No records found
                    </td>
                  </tr>
                ) : (
                  data.map((row, idx) => (
                    <tr key={row.id || idx}>
                      <td
                        style={{
                          padding: "5px 4px",
                          border: "1px solid #000",
                          fontSize: 9,
                          textAlign: "center",
                          color: "#000",
                          background: "#fff",
                          verticalAlign: "top",
                        }}
                      >
                        {idx + 1}
                      </td>
                      {columns.map((col) => {
                        const nowrap = col.nowrap ?? Boolean(col.width);
                        return (
                          <td
                            key={col.key}
                            className={nowrap ? "col-narrow" : undefined}
                            style={{
                              padding: "5px 4px",
                              border: "1px solid #000",
                              fontSize: 9,
                              textAlign: col.align || "left",
                              color: "#000",
                              background: "#fff",
                              width: col.width,
                              overflow: "hidden",
                              whiteSpace: nowrap ? "nowrap" : "normal",
                              wordBreak: nowrap ? "normal" : "break-word",
                              verticalAlign: "top",
                              lineHeight: 1.3,
                            }}
                          >
                            {cell(row[col.key])}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <DialogFooter className="mb-2 flex shrink-0 justify-end gap-2 border-t bg-white px-5 py-3">
          <Button
            variant="outline"
            onClick={() => setOpenDialog(false)}
            className="min-w-[100px] gap-1.5 border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            <X className="h-4 w-4" />
            Cancel
          </Button>
          <Button
            onClick={() => generatePDF()}
            disabled={data.length === 0}
            className="min-w-[120px] gap-1.5 bg-blue-700 text-white hover:bg-blue-800"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PreviewReport;
