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
import { PolicyRow } from "./NewPolRegisterTable";

interface PreviewReportProps {
  openDialog: boolean;
  setOpenDialog: (open: boolean) => void;
  rows?: PolicyRow[];
  formDate: string;
  toDate: string;
}

const formatDate = (dateStr: string | null | undefined) => {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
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
  rows = [],
  formDate,
  toDate,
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

  const totalAmount = rows.reduce((sum, item) => {
    const amt = parseFloat(item.Policy_Amount || "0");
    return sum + (isNaN(amt) ? 0 : amt);
  }, 0);

  const totalMaturityAmount = rows.reduce((sum, item) => {
    const amt = parseFloat(item.Maturity_Amount || "0");
    return sum + (isNaN(amt) ? 0 : amt);
  }, 0);

  const generatePDF = useReactToPrint({
    contentRef: printRef,
    documentTitle: "New_Policies_Register_Report",
    pageStyle: `
      @page {
        margin: 20mm 12mm 15mm 12mm;
        size: A4 landscape;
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

  return (
    <Dialog open={openDialog} onOpenChange={setOpenDialog}>
      <DialogContent className="flex flex-col w-full max-w-[95vw] sm:max-w-4xl md:max-w-5xl lg:max-w-6xl max-h-[92vh] p-0 gap-0 rounded-xl overflow-hidden shadow-2xl border-0">
        {/* Dialog Header */}
        <DialogHeader className="px-5 py-3.5 border-b bg-white shrink-0">
          <DialogTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <span className="inline-block w-2 h-5 rounded bg-blue-600" />
            Preview — New Policies Register Report (Landscape)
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
              maxWidth: 1000,
              margin: "0 auto",
              borderRadius: 8,
              border: "1px solid #e2e8f0",
              padding: "30px",
              boxSizing: "border-box",
            }}
          >
            {/* Print Table */}
            <div style={{ marginBottom: 20 }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                }}
              >
                <thead>
                  {/* Repeated Page Header Block */}
                  <tr>
                    <td
                      colSpan={11}
                      style={{
                        border: "none",
                        padding: "15px",
                        background: "#ffffff",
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
                        <div style={{ flex: 1, textAlign: "left" }}>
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
                          <div
                            style={{
                              fontSize: 11,
                              color: "#475569",
                              marginTop: 3,
                            }}
                          >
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
                        New Policies Register Report{" "}
                        {`(${formatDate(formDate)} to ${formatDate(toDate)})`}
                      </div>
                    </td>
                  </tr>
                  <tr className="text-black">
                    <th
                      style={{
                        padding: "8px 10px",
                        border: "1px solid #cbd5e1",
                        fontSize: 11,
                        textAlign: "center",
                      }}
                    >
                      Sl
                    </th>
                    <th
                      style={{
                        padding: "8px 10px",
                        border: "1px solid #cbd5e1",
                        fontSize: 11,
                        textAlign: "left",
                      }}
                    >
                      Policy Date
                    </th>
                    <th
                      style={{
                        padding: "8px 10px",
                        border: "1px solid #cbd5e1",
                        fontSize: 11,
                        textAlign: "left",
                      }}
                    >
                      Policy Type
                    </th>
                    <th
                      style={{
                        padding: "8px 10px",
                        border: "1px solid #cbd5e1",
                        fontSize: 11,
                        textAlign: "left",
                      }}
                    >
                      Plan
                    </th>
                    <th
                      style={{
                        padding: "8px 10px",
                        border: "1px solid #cbd5e1",
                        fontSize: 11,
                        textAlign: "left",
                      }}
                    >
                      Policy No
                    </th>
                    <th
                      style={{
                        padding: "8px 10px",
                        border: "1px solid #cbd5e1",
                        fontSize: 11,
                        textAlign: "left",
                      }}
                    >
                      Member Name
                    </th>
                    <th
                      style={{
                        padding: "8px 10px",
                        border: "1px solid #cbd5e1",
                        fontSize: 11,
                        textAlign: "right",
                      }}
                    >
                      Policy Amount
                    </th>
                    <th
                      style={{
                        padding: "8px 10px",
                        border: "1px solid #cbd5e1",
                        fontSize: 11,
                        textAlign: "center",
                      }}
                    >
                      ROI
                    </th>
                    <th
                      style={{
                        padding: "8px 10px",
                        border: "1px solid #cbd5e1",
                        fontSize: 11,
                        textAlign: "left",
                      }}
                    >
                      Maturity Date
                    </th>
                    <th
                      style={{
                        padding: "8px 10px",
                        border: "1px solid #cbd5e1",
                        fontSize: 11,
                        textAlign: "right",
                      }}
                    >
                      Maturity Amount
                    </th>
                    <th
                      style={{
                        padding: "8px 10px",
                        border: "1px solid #cbd5e1",
                        fontSize: 11,
                        textAlign: "left",
                      }}
                    >
                      Branch
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={11}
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
                    rows.map((row, idx) => (
                      <tr
                        key={row.Policy_Id || idx}
                        style={{
                          background: idx % 2 === 0 ? "#f8fafc" : "#ffffff",
                        }}
                      >
                        <td
                          style={{
                            padding: "6px 8px",
                            border: "1px solid #cbd5e1",
                            fontSize: 10,
                            textAlign: "center",
                            color: "#475569",
                          }}
                        >
                          {idx + 1}
                        </td>
                        <td
                          style={{
                            padding: "6px 8px",
                            border: "1px solid #cbd5e1",
                            fontSize: 10,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatDate(row.Policy_Date)}
                        </td>
                        <td
                          style={{
                            padding: "6px 8px",
                            border: "1px solid #cbd5e1",
                            fontSize: 10,
                          }}
                        >
                          {row.Pol_Type ?? "—"}
                        </td>
                        <td
                          style={{
                            padding: "6px 8px",
                            border: "1px solid #cbd5e1",
                            fontSize: 10,
                          }}
                        >
                          {row.Plan_Name ?? "—"}
                        </td>
                        <td
                          style={{
                            padding: "6px 8px",
                            border: "1px solid #cbd5e1",
                            fontSize: 10,
                            fontFamily: "monospace",
                            fontWeight: "bold",
                            // color: "#1d4ed8",
                          }}
                          className="text-black"
                        >
                          {row.Policy_No}
                        </td>
                        <td
                          style={{
                            padding: "6px 8px",
                            border: "1px solid #cbd5e1",
                            fontSize: 10,
                          }}
                        >
                          {row.Name ?? "—"}
                        </td>
                        <td
                          style={{
                            padding: "6px 8px",
                            border: "1px solid #cbd5e1",
                            fontSize: 10,
                            textAlign: "right",
                            fontFamily: "monospace",
                          }}
                        >
                          {formatAmount(row.Policy_Amount)}
                        </td>
                        <td
                          style={{
                            padding: "6px 8px",
                            border: "1px solid #cbd5e1",
                            fontSize: 10,
                            textAlign: "center",
                          }}
                        >
                          {row.Roi ? `${parseFloat(row.Roi).toFixed(2)}%` : "—"}
                        </td>
                        <td
                          style={{
                            padding: "6px 8px",
                            border: "1px solid #cbd5e1",
                            fontSize: 10,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatDate(row.Maturity_Date)}
                        </td>
                        <td
                          style={{
                            padding: "6px 8px",
                            border: "1px solid #cbd5e1",
                            fontSize: 10,
                            textAlign: "right",
                            fontFamily: "monospace",
                            fontWeight: "bold",
                          }}
                        >
                          {formatAmount(row.Maturity_Amount)}
                        </td>
                        <td
                          style={{
                            padding: "6px 8px",
                            border: "1px solid #cbd5e1",
                            fontSize: 10,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {row.Branch_Name ?? "—"}
                        </td>
                      </tr>
                    ))
                  )}
                  {/* Total Row */}
                  <tr style={{ background: "#e2e8f0", fontWeight: "bold" }}>
                    <td
                      colSpan={6}
                      style={{
                        padding: "8px 10px",
                        border: "1px solid #cbd5e1",
                        textAlign: "right",
                        color: "#1e3a8a",
                        fontSize: 11,
                      }}
                    >
                      Total Amount
                    </td>
                    <td
                      style={{
                        padding: "8px 10px",
                        border: "1px solid #cbd5e1",
                        textAlign: "right",
                        color: "#1e3a8a",
                        fontSize: 11,
                        fontFamily: "monospace",
                      }}
                    >
                      {formatAmount(totalAmount)}
                    </td>
                    <td
                      colSpan={2}
                      style={{
                        padding: "8px 10px",
                        border: "1px solid #cbd5e1",
                      }}
                    ></td>
                    <td
                      style={{
                        padding: "8px 10px",
                        border: "1px solid #cbd5e1",
                        textAlign: "right",
                        color: "#1e3a8a",
                        fontSize: 11,
                        fontFamily: "monospace",
                      }}
                    >
                      {formatAmount(totalMaturityAmount)}
                    </td>
                    <td
                      style={{
                        padding: "8px 10px",
                        border: "1px solid #cbd5e1",
                      }}
                    ></td>
                  </tr>
                </tbody>
              </table>
            </div>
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
