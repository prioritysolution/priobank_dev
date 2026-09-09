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
import { Printer, X, Calendar, User, Receipt, ShieldAlert } from "lucide-react";
import getCookieData from "@/src/utils/getCookieData";
import { format, parseISO } from "date-fns";

interface InstallmentItem {
  EMI_No: number;
  Due_Amt: string | number;
  Due_Date: string;
  Paid_Date: string | null;
  Total_Amount: string | number;
}

interface MemberInfo {
  polNo?: string;
  openingDate?: string;
  policyAmount?: string;
  branchName?: string;
  memberCode?: string;
  memberName?: string;
  memberMobile?: string;
  collectorId?: string;
  collectorName?: string;
  collectorMobile?: string;
  collectorRank?: string;
  viewType?: string;
}

interface PreviewReportProps {
  openDialog: boolean;
  setOpenDialog: (open: boolean) => void;
  memberInfo?: MemberInfo;
  installments?: InstallmentItem[];
}

const formatDate = (dateStr: string | null | undefined) => {
  if (!dateStr) return "—";
  try {
    return format(parseISO(dateStr), "dd-MM-yyyy");
  } catch (error) {
    return dateStr;
  }
};

const formatAmount = (amount: string | number | undefined) => {
  if (amount === undefined || amount === null) return "₹ 0.00";
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return isNaN(num) ? "₹ 0.00" : `₹ ${num.toFixed(2)}`;
};

const PreviewReport = ({
  openDialog,
  setOpenDialog,
  memberInfo,
  installments = [],
}: PreviewReportProps) => {
  const printRef = useRef<HTMLDivElement>(null);

  const [orgName, setOrgName] = useState<string | null>(null);
  const [orgAddress, setOrgAddress] = useState<string | null>(null);
  const [orgEmail, setOrgEmail] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const cookieOrgName = getCookieData<string | null>("PriOrgName");
      const cookieOrgAddress = getCookieData<string | null>("PriOrgAdd");
      const cookieOrgEmail = getCookieData<string | null>("PriOrgMail");

      setOrgName(cookieOrgName);
      setOrgAddress(cookieOrgAddress);
      setOrgEmail(cookieOrgEmail);
    }
  }, []);

  const isDueList = memberInfo?.viewType === "duelist";
  const reportTitle = isDueList
    ? "Installment Due Report"
    : "Installment Paid Report";

  const totalSum = installments.reduce((sum, item) => {
    const val = isDueList ? item.Due_Amt : (item.Total_Amount ?? item.Due_Amt);
    const amt = typeof val === "string" ? parseFloat(val) : val;
    return sum + (isNaN(amt) || amt === null || amt === undefined ? 0 : amt);
  }, 0);

  const generatePDF = useReactToPrint({
    contentRef: printRef,
    documentTitle: `${reportTitle.replace(/\s+/g, "_")}_${memberInfo?.polNo || "Report"}`,
    pageStyle: `
      @page {
        margin: 10mm 12mm 10mm 12mm;
        size: A4 portrait;
      }
      @media print {
        body {
          margin: 0;
          padding: 0;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
          background: #fff;
        }
        .receipt-wrapper {
          box-shadow: none !important;
          border: none !important;
          border-radius: 0 !important;
          padding: 4mm 6mm !important;
          margin: 0 !important;
          max-width: 100% !important;
          width: 100% !important;
          display: block !important;
          overflow: visible !important;
        }
        table {
          page-break-inside: auto !important;
          width: 100% !important;
        }
        tr {
          page-break-inside: avoid !important;
          page-break-after: auto !important;
        }
        thead {
          display: table-header-group !important;
        }
        tfoot {
          display: table-footer-group !important;
        }
      }
    `,
  });

  const InfoRowDouble = ({
    label1,
    value1,
    label2,
    value2,
  }: {
    label1: string;
    value1: string;
    label2: string;
    value2: string;
  }) => (
    <tr>
      <td
        style={{
          background: "#f1f5f9",
          color: "#334155",
          fontWeight: 700,
          padding: "6px 10px",
          border: "1px solid #cbd5e1",
          fontSize: 11,
          width: "20%",
        }}
      >
        {label1}
      </td>
      <td
        style={{
          padding: "6px 10px",
          border: "1px solid #cbd5e1",
          color: "#1e293b",
          fontSize: 11,
          width: "30%",
        }}
      >
        {value1 || "—"}
      </td>
      <td
        style={{
          background: "#f1f5f9",
          color: "#334155",
          fontWeight: 700,
          padding: "6px 10px",
          border: "1px solid #cbd5e1",
          fontSize: 11,
          width: "20%",
        }}
      >
        {label2}
      </td>
      <td
        style={{
          padding: "6px 10px",
          border: "1px solid #cbd5e1",
          color: "#1e293b",
          fontSize: 11,
          width: "30%",
        }}
      >
        {value2 || "—"}
      </td>
    </tr>
  );

  return (
    <Dialog open={openDialog} onOpenChange={setOpenDialog}>
      <DialogContent className="flex flex-col w-full max-w-[95vw] sm:max-w-2xl md:max-w-3xl lg:max-w-4xl max-h-[92vh] p-0 gap-0 rounded-xl overflow-hidden shadow-2xl border-0">
        {/* Dialog Header */}
        <DialogHeader className="px-5 py-3.5 border-b bg-white shrink-0">
          <DialogTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <span className="inline-block w-2 h-5 rounded bg-blue-600" />
            Preview — {reportTitle}
          </DialogTitle>
        </DialogHeader>

        {/* Scrollable Preview Area */}
        <div className="flex-1 overflow-y-auto bg-gray-100 px-4 py-5">
          {/* Shadow Preview Document */}
          <div
            ref={printRef}
            className="receipt-wrapper"
            style={{
              background: "#fff",
              width: "100%",
              maxWidth: 800,
              margin: "0 auto",
              borderRadius: 8,
              border: "1px solid #e2e8f0",
              padding: "30px",
              boxSizing: "border-box",
            }}
          >
            {/* Logo and Header Block */}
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
                    width: "55px",
                    height: "55px",
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                />
              </div>

              {/* Company Info */}
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    color: "#1e3a8a",
                    lineHeight: 1.2,
                    fontFamily: "system-ui, sans-serif",
                  }}
                >
                  {orgName || "CREDIT COOPERATIVE SOCIETY LTD."}
                </div>
                <div style={{ fontSize: 11, color: "#475569", marginTop: 3 }}>
                  {orgAddress}
                </div>
                <div style={{ fontSize: 11, color: "#64748b" }}>
                  Email: {orgEmail || "support@society.com"}
                </div>
              </div>
            </div>

            {/* Separators */}
            <div
              style={{
                height: 3,
                background: "#1e3a8a",
                borderRadius: 1,
                marginBottom: 2,
              }}
            />
            <div
              style={{
                height: 1,
                background: "#93c5fd",
                marginBottom: 12,
              }}
            />

            {/* Report Header Title */}
            <div
              style={{
                textAlign: "center",
                fontSize: 14,
                fontWeight: 800,
                color: "#1e3a8a",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                marginBottom: 16,
              }}
            >
              {reportTitle}
            </div>

            {/* Policy & Member Info Table */}
            <div style={{ marginBottom: 12 }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                }}
              >
                <tbody>
                  <InfoRowDouble
                    label1="Policy No."
                    value1={memberInfo?.polNo || ""}
                    label2="Opening Date"
                    value2={memberInfo?.openingDate || ""}
                  />
                  <InfoRowDouble
                    label1="Member Name"
                    value1={memberInfo?.memberName || ""}
                    label2="Member Code"
                    value2={memberInfo?.memberCode || ""}
                  />
                  <InfoRowDouble
                    label1="Mobile No."
                    value1={memberInfo?.memberMobile || ""}
                    label2="Policy Amount"
                    value2={
                      memberInfo?.policyAmount
                        ? formatAmount(memberInfo.policyAmount)
                        : ""
                    }
                  />
                  <InfoRowDouble
                    label1="Collector Name"
                    value1={memberInfo?.collectorName || ""}
                    label2="Collector ID"
                    value2={memberInfo?.collectorId || ""}
                  />
                  <InfoRowDouble
                    label1="Collector Rank"
                    value1={memberInfo?.collectorRank || ""}
                    label2="Branch Name"
                    value2={memberInfo?.branchName || ""}
                  />
                </tbody>
              </table>
            </div>

            {/* Installments Table */}
            <div style={{ marginBottom: 20 }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                }}
              >
                <thead>
                  <tr style={{ background: "#1e3a8a", color: "#ffffff" }}>
                    <th
                      style={{
                        padding: "6px 8px",
                        border: "1px solid #1e3a8a",
                        fontSize: 11,
                        textAlign: "center",
                        width: "8%",
                      }}
                    >
                      Sl
                    </th>
                    <th
                      style={{
                        padding: "6px 8px",
                        border: "1px solid #1e3a8a",
                        fontSize: 11,
                        textAlign: "left",
                      }}
                    >
                      Due Date
                    </th>
                    <th
                      style={{
                        padding: "6px 8px",
                        border: "1px solid #1e3a8a",
                        fontSize: 11,
                        textAlign: "center",
                        width: "15%",
                      }}
                    >
                      Installment No
                    </th>
                    <th
                      style={{
                        padding: "6px 8px",
                        border: "1px solid #1e3a8a",
                        fontSize: 11,
                        textAlign: "right",
                        width: "18%",
                      }}
                    >
                      Amount
                    </th>
                    {!isDueList && (
                      <>
                        <th
                          style={{
                            padding: "6px 8px",
                            border: "1px solid #1e3a8a",
                            fontSize: 11,
                            textAlign: "left",
                          }}
                        >
                          Paid Date
                        </th>
                        <th
                          style={{
                            padding: "6px 8px",
                            border: "1px solid #1e3a8a",
                            fontSize: 11,
                            textAlign: "right",
                            width: "20%",
                          }}
                        >
                          Total Amount
                        </th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {installments.length === 0 ? (
                    <tr>
                      <td
                        colSpan={isDueList ? 4 : 6}
                        style={{
                          padding: "30px",
                          textAlign: "center",
                          color: "#64748b",
                          border: "1px solid #cbd5e1",
                          fontSize: 12,
                        }}
                      >
                        No records found
                      </td>
                    </tr>
                  ) : (
                    installments.map((item, idx) => (
                      <tr
                        key={item.EMI_No || idx}
                        style={{
                          background: idx % 2 === 0 ? "#f8fafc" : "#ffffff",
                        }}
                      >
                        <td
                          style={{
                            padding: "6px 8px",
                            border: "1px solid #cbd5e1",
                            fontSize: 11,
                            textAlign: "center",
                            color: "#64748b",
                          }}
                        >
                          {idx + 1}
                        </td>
                        <td
                          style={{
                            padding: "6px 8px",
                            border: "1px solid #cbd5e1",
                            fontSize: 11,
                            color: "#334155",
                          }}
                        >
                          {formatDate(item.Due_Date)}
                        </td>
                        <td
                          style={{
                            padding: "6px 8px",
                            border: "1px solid #cbd5e1",
                            fontSize: 11,
                            textAlign: "center",
                            color: "#334155",
                          }}
                        >
                          {item.EMI_No}
                        </td>
                        <td
                          style={{
                            padding: "6px 8px",
                            border: "1px solid #cbd5e1",
                            fontSize: 11,
                            textAlign: "right",
                            color: "#334155",
                            fontFamily: "monospace",
                          }}
                        >
                          {formatAmount(item.Due_Amt)}
                        </td>
                        {!isDueList && (
                          <>
                            <td
                              style={{
                                padding: "6px 8px",
                                border: "1px solid #cbd5e1",
                                fontSize: 11,
                                color: item.Paid_Date ? "#10b981" : "#64748b",
                                fontWeight: item.Paid_Date ? 600 : 400,
                              }}
                            >
                              {item.Paid_Date
                                ? formatDate(item.Paid_Date)
                                : "Unpaid"}
                            </td>
                            <td
                              style={{
                                padding: "6px 8px",
                                border: "1px solid #cbd5e1",
                                fontSize: 11,
                                textAlign: "right",
                                color: "#0f172a",
                                fontWeight: 700,
                                fontFamily: "monospace",
                              }}
                            >
                              {formatAmount(item.Total_Amount)}
                            </td>
                          </>
                        )}
                      </tr>
                    ))
                  )}
                  {/* Total Row */}
                  <tr style={{ background: "#f1f5f9" }}>
                    <td
                      colSpan={isDueList ? 3 : 5}
                      style={{
                        padding: "8px 8px",
                        border: "1px solid #cbd5e1",
                        textAlign: "right",
                        fontWeight: 800,
                        color: "#1e3a8a",
                        fontSize: 12,
                      }}
                    >
                      Total Amount
                    </td>
                    <td
                      style={{
                        padding: "8px 8px",
                        border: "1px solid #cbd5e1",
                        textAlign: "right",
                        fontWeight: 800,
                        color: "#1e3a8a",
                        fontSize: 12,
                        fontFamily: "monospace",
                      }}
                    >
                      {formatAmount(totalSum)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Print Footer Details */}
            {/* <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                marginTop: 20,
                paddingTop: 10,
                borderTop: "1px dashed #cbd5e1",
              }}
            >
              <div
                style={{
                  fontSize: 9,
                  color: "#94a3b8",
                  maxWidth: 350,
                  lineHeight: 1.5,
                  fontStyle: "italic",
                }}
              >
                This is a computer generated report and does not require a
                physical signature. Generated on:{" "}
                {new Date().toLocaleString("en-IN")}
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <img
                  src="/signio3.png"
                  alt="Authorized Signature"
                  style={{
                    width: "120px",
                    height: "120px",
                    objectFit: "contain",
                  }}
                />
                <div style={{ width: 120, height: 1, background: "#1e3a8a" }} />
                <div
                  style={{
                    fontSize: 10,
                    color: "#1e3a8a",
                    fontWeight: "bold",
                    marginTop: 2,
                  }}
                >
                  Authorized Signatory
                </div>
              </div>
            </div> */}
          </div>
        </div>

        {/* Dialog Footer Actions */}
        <DialogFooter className="px-5 py-3 mb-2 border-t bg-white shrink-0 flex gap-2 justify-end">
          <Button
            variant="outline"
            onClick={() => setOpenDialog(false)}
            size="default"
            className="gap-1.5 min-w-[100px] border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            <X className="w-4 h-4" />
            Cancel
          </Button>
          <Button
            onClick={() => generatePDF()}
            size="default"
            className="gap-1.5 min-w-[120px] bg-blue-700 hover:bg-blue-800 text-white"
          >
            <Printer className="w-4 h-4" />
            Print Report / PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PreviewReport;
