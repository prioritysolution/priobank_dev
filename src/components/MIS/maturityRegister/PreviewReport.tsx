"use client";

import { useRef, useState, type CSSProperties } from "react";
import { format } from "date-fns";
import { useReactToPrint } from "react-to-print";
import { Printer, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Button } from "@/src/components/ui/button";
import getCookieData from "@/src/utils/getCookieData";

export type MaturityRow = {
  Policy_No?: string;
  Member_Name?: string;
  Opening_Date?: string;
  ROI?: string | number;
  Amount?: string | number;
  Maturity_Date?: string;
  Maturity_Value?: string | number;
};

interface PreviewReportProps {
  openDialog: boolean;
  setOpenDialog: (open: boolean) => void;
  rows?: MaturityRow[];
  fromDate?: Date | string | null;
  toDate?: Date | string | null;
  branchName?: string;
}

const formatDate = (value?: Date | string | null) => {
  if (!value) return "—";
  try {
    return format(value instanceof Date ? value : new Date(value), "dd-MM-yyyy");
  } catch {
    return String(value);
  }
};

const toNumber = (value: unknown) => {
  const num = Number(value);
  return Number.isNaN(num) ? 0 : num;
};

const formatAmount = (value: unknown) =>
  `₹ ${toNumber(value).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const thStyle = (textAlign: CSSProperties["textAlign"]): CSSProperties => ({
  padding: "8px 10px",
  border: "1px solid #cbd5e1",
  fontSize: 11,
  textAlign,
});

const tdStyle = (extra?: CSSProperties): CSSProperties => ({
  padding: "6px 8px",
  border: "1px solid #cbd5e1",
  fontSize: 10,
  ...extra,
});

const PreviewReport = ({
  openDialog,
  setOpenDialog,
  rows = [],
  fromDate,
  toDate,
  branchName,
}: PreviewReportProps) => {
  const printRef = useRef<HTMLDivElement>(null);

  // Only mounted after the user opens the preview, so cookies are read client-side.
  const [org] = useState(() => ({
    name: getCookieData<string | null>("PriOrgName"),
    address: getCookieData<string | null>("PriOrgAdd"),
    email: getCookieData<string | null>("PriOrgMail"),
  }));

  const totalAmount = rows.reduce((sum, row) => sum + toNumber(row.Amount), 0);
  const totalMaturity = rows.reduce(
    (sum, row) => sum + toNumber(row.Maturity_Value),
    0,
  );

  const generatePDF = useReactToPrint({
    contentRef: printRef,
    documentTitle: "Maturity_Register_Report",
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
        <DialogHeader className="px-5 py-3.5 border-b bg-white shrink-0">
          <DialogTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <span className="inline-block w-2 h-5 rounded bg-blue-600" />
            Preview — Maturity Register Report (Landscape)
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto bg-gray-100 px-4 py-5">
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
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <td
                    colSpan={8}
                    style={{
                      border: "none",
                      padding: "15px",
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
                        {/* eslint-disable-next-line @next/next/no-img-element */}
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
                          {org.name || "CREDIT COOPERATIVE SOCIETY LTD."}
                        </div>
                        <div
                          style={{ fontSize: 11, color: "#475569", marginTop: 3 }}
                        >
                          {org.address}
                        </div>
                        <div style={{ fontSize: 11, color: "#64748b" }}>
                          Email: {org.email || "support@society.com"}
                        </div>
                      </div>
                    </div>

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

                    <div
                      style={{
                        textAlign: "center",
                        fontSize: 14,
                        fontWeight: 800,
                        color: "#1e3a8a",
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                        marginBottom: branchName ? 4 : 16,
                      }}
                    >
                      Maturity Register Report{" "}
                      {`(${formatDate(fromDate)} to ${formatDate(toDate)})`}
                    </div>
                    {branchName && (
                      <div
                        style={{
                          textAlign: "center",
                          fontSize: 11,
                          color: "#475569",
                          marginBottom: 16,
                        }}
                      >
                        Branch: <strong>{branchName}</strong>
                      </div>
                    )}
                  </td>
                </tr>
                <tr className="text-black">
                  <th style={thStyle("center")}>Sl</th>
                  <th style={thStyle("left")}>Policy No.</th>
                  <th style={thStyle("left")}>Member Name</th>
                  <th style={thStyle("center")}>Opening Date</th>
                  <th style={thStyle("right")}>ROI</th>
                  <th style={thStyle("right")}>Amount</th>
                  <th style={thStyle("center")}>Maturity Date</th>
                  <th style={thStyle("right")}>Maturity Value</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      style={tdStyle({
                        padding: "30px",
                        textAlign: "center",
                        color: "#64748b",
                        fontSize: 12,
                      })}
                    >
                      No records found
                    </td>
                  </tr>
                ) : (
                  rows.map((row, idx) => (
                    <tr
                      key={`${row.Policy_No}-${idx}`}
                      style={{
                        background: idx % 2 === 0 ? "#f8fafc" : "#ffffff",
                      }}
                    >
                      <td
                        style={tdStyle({ textAlign: "center", color: "#475569" })}
                      >
                        {idx + 1}
                      </td>
                      <td
                        style={tdStyle({
                          fontFamily: "monospace",
                          fontWeight: "bold",
                          whiteSpace: "nowrap",
                        })}
                      >
                        {row.Policy_No || "—"}
                      </td>
                      <td style={tdStyle()}>{row.Member_Name || "—"}</td>
                      <td
                        style={tdStyle({ textAlign: "center", whiteSpace: "nowrap" })}
                      >
                        {formatDate(row.Opening_Date)}
                      </td>
                      <td style={tdStyle({ textAlign: "right" })}>
                        {row.ROI ? `${row.ROI}%` : "—"}
                      </td>
                      <td
                        style={tdStyle({
                          textAlign: "right",
                          fontFamily: "monospace",
                          whiteSpace: "nowrap",
                        })}
                      >
                        {formatAmount(row.Amount)}
                      </td>
                      <td
                        style={tdStyle({ textAlign: "center", whiteSpace: "nowrap" })}
                      >
                        {formatDate(row.Maturity_Date)}
                      </td>
                      <td
                        style={tdStyle({
                          textAlign: "right",
                          fontFamily: "monospace",
                          fontWeight: "bold",
                          whiteSpace: "nowrap",
                        })}
                      >
                        {formatAmount(row.Maturity_Value)}
                      </td>
                    </tr>
                  ))
                )}
                <tr style={{ background: "#e2e8f0", fontWeight: "bold" }}>
                  <td
                    colSpan={5}
                    style={{
                      padding: "8px 10px",
                      border: "1px solid #cbd5e1",
                      textAlign: "right",
                      color: "#1e3a8a",
                      fontSize: 11,
                    }}
                  >
                    Total
                  </td>
                  <td
                    style={{
                      padding: "8px 10px",
                      border: "1px solid #cbd5e1",
                      textAlign: "right",
                      color: "#1e3a8a",
                      fontSize: 11,
                      fontFamily: "monospace",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {formatAmount(totalAmount)}
                  </td>
                  <td style={{ padding: "8px 10px", border: "1px solid #cbd5e1" }} />
                  <td
                    style={{
                      padding: "8px 10px",
                      border: "1px solid #cbd5e1",
                      textAlign: "right",
                      color: "#1e3a8a",
                      fontSize: 11,
                      fontFamily: "monospace",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {formatAmount(totalMaturity)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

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
