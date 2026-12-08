"use client";

import { useEffect, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import { format } from "date-fns";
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
import type { MemberInfo } from "@/src/container/depositServices/accountStatement/accountStatementReducer";
import type { StatementRow } from "./AccountStatementTable";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  memberInfo: MemberInfo;
  rows: StatementRow[];
};

const parseAmount = (value?: string) =>
  Number(String(value || "").replace(/,/g, "")) || 0;

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

const amountCell = (value?: string) =>
  parseAmount(value) === 0 ? "—" : formatCurrency(parseAmount(value));

const border = "1px solid #000";

const thStyle = (align: "left" | "right" | "center" = "left") => ({
  padding: "6px 5px",
  border,
  fontSize: 10.5,
  fontWeight: 700,
  textAlign: align,
  color: "#000",
  background: "#fff",
});

const tdStyle = (align: "left" | "right" | "center" = "left") => ({
  padding: "5px 5px",
  border,
  fontSize: 10.5,
  textAlign: align,
  color: "#000",
  background: "#fff",
});

const InfoRow = ({ label, value }: { label: string; value?: string }) => (
  <tr>
    <td style={{ padding: "2px 8px 2px 0", fontSize: 11, fontWeight: 700, whiteSpace: "nowrap", color: "#000" }}>
      {label}
    </td>
    <td style={{ padding: "2px 0", fontSize: 11, color: "#000" }}>
      : {value?.trim() ? value : "—"}
    </td>
  </tr>
);

const StatementPrintDialog = ({ open, onOpenChange, memberInfo, rows }: Props) => {
  const printRef = useRef<HTMLDivElement>(null);
  const [orgName, setOrgName] = useState<string | null>(null);
  const [orgAddress, setOrgAddress] = useState<string | null>(null);
  const [orgEmail, setOrgEmail] = useState<string | null>(null);
  const [printedOn, setPrintedOn] = useState("");

  useEffect(() => {
    setOrgName(getCookieData<string | null>("PriOrgName"));
    setOrgAddress(getCookieData<string | null>("PriOrgAdd"));
    setOrgEmail(getCookieData<string | null>("PriOrgMail"));
  }, []);

  useEffect(() => {
    if (open) setPrintedOn(format(new Date(), "dd-MM-yyyy hh:mm a"));
  }, [open]);

  const totalDeposit = rows.reduce((s, r) => s + parseAmount(r.deposit), 0);
  const totalWithdrawal = rows.reduce((s, r) => s + parseAmount(r.withdrawal), 0);
  const closingBalance = rows.length ? parseAmount(rows[rows.length - 1].balance) : 0;
  const periodFrom = rows[0]?.date;
  const periodTo = rows[rows.length - 1]?.date;

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Account_Statement_${memberInfo?.accountNo || ""}_${format(new Date(), "yyyy-MM-dd")}`,
    pageStyle: `
      @page { size: A4 portrait; margin: 6mm; }
      @media print {
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          background: #fff !important;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        /* Padding lives on the sheet so spacing survives the browser's "Margins: None". */
        .statement-sheet {
          border: none !important;
          border-radius: 0 !important;
          box-shadow: none !important;
          padding: 8mm 10mm 10mm !important;
          width: 100% !important;
          min-width: 0 !important;
          max-width: none !important;
          box-sizing: border-box !important;
        }
        thead { display: table-header-group !important; }
        tfoot { display: table-row-group !important; }
        tr { page-break-inside: avoid !important; }
        .signature-block { page-break-inside: avoid !important; }
      }
    `,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92vh] w-full max-w-[95vw] flex-col gap-0 overflow-hidden rounded-xl border-0 p-0 shadow-2xl sm:max-w-4xl">
        <DialogHeader className="shrink-0 border-b bg-white px-4 py-3.5 pr-12 sm:px-5">
          <DialogTitle className="flex items-center gap-2 text-sm font-semibold text-gray-800 sm:text-base">
            <span className="inline-block h-5 w-2 rounded bg-blue-600" />
            Preview — Account Statement
          </DialogTitle>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-auto bg-gray-100 px-2 py-3 sm:px-4 sm:py-5">
          <div
            ref={printRef}
            className="statement-sheet mx-auto"
            style={{
              background: "#fff",
              maxWidth: 820,
              minWidth: 640,
              border: "1px solid #e2e8f0",
              borderRadius: 8,
              padding: "24px 28px",
              boxSizing: "border-box",
              color: "#000",
              fontFamily: "Arial, Helvetica, sans-serif",
            }}
          >
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <td colSpan={6} style={{ border: "none", padding: "0 0 10px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14, paddingBottom: 10 }}>
                      <div style={{ flexShrink: 0, border: "1px solid #cbd5e1", borderRadius: "50%", padding: 3 }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/logo2.jpeg"
                          alt="Company Logo"
                          style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover" }}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.2 }}>
                          {orgName || "CREDIT COOPERATIVE SOCIETY LTD."}
                        </div>
                        <div style={{ fontSize: 11, marginTop: 3 }}>{orgAddress || "—"}</div>
                        <div style={{ fontSize: 11 }}>Email: {orgEmail || "—"}</div>
                      </div>
                    </div>
                    <div style={{ height: 1, background: "#000", marginBottom: 10 }} />
                    <div
                      style={{
                        textAlign: "center",
                        fontSize: 14,
                        fontWeight: 800,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                      }}
                    >
                      Savings Account Statement
                    </div>
                    {periodFrom && periodTo && (
                      <div style={{ textAlign: "center", fontSize: 11, marginTop: 3 }}>
                        Period: {periodFrom} to {periodTo}
                      </div>
                    )}

                    <div style={{ display: "flex", justifyContent: "space-between", gap: 16, marginTop: 10 }}>
                      <table style={{ borderCollapse: "collapse" }}>
                        <tbody>
                          <InfoRow label="Account No" value={memberInfo?.accountNo} />
                          <InfoRow
                            label="Account Holder"
                            value={[memberInfo?.memberCode, memberInfo?.memberName]
                              .filter(Boolean)
                              .join(" — ")}
                          />
                          <InfoRow label="Joint Holder" value={memberInfo?.jointHolder} />
                          <InfoRow label="Product" value={memberInfo?.productName} />
                        </tbody>
                      </table>
                      <table style={{ borderCollapse: "collapse" }}>
                        <tbody>
                          <InfoRow label="Opening Date" value={memberInfo?.openDate} />
                          <InfoRow label="Operation Mode" value={memberInfo?.operationMode} />
                          <InfoRow label="Branch" value={memberInfo?.branchName} />
                          <InfoRow label="Printed On" value={printedOn} />
                        </tbody>
                      </table>
                    </div>
                  </td>
                </tr>
                <tr>
                  <th style={{ ...thStyle("center"), width: 32 }}>Sl</th>
                  <th style={{ ...thStyle(), width: 78 }}>Date</th>
                  <th style={thStyle()}>Particulars</th>
                  <th style={{ ...thStyle("right"), width: 92 }}>Deposit (₹)</th>
                  <th style={{ ...thStyle("right"), width: 92 }}>Withdrawal (₹)</th>
                  <th style={{ ...thStyle("right"), width: 100 }}>Balance (₹)</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ ...tdStyle("center"), padding: 20 }}>
                      No entries found
                    </td>
                  </tr>
                ) : (
                  rows.map((row, index) => (
                    <tr key={row.id}>
                      <td style={tdStyle("center")}>{index + 1}</td>
                      <td style={{ ...tdStyle(), whiteSpace: "nowrap" }}>{row.date || "—"}</td>
                      <td style={tdStyle()}>{row.particulars || "—"}</td>
                      <td style={tdStyle("right")}>{amountCell(row.deposit)}</td>
                      <td style={tdStyle("right")}>{amountCell(row.withdrawal)}</td>
                      <td style={{ ...tdStyle("right"), fontWeight: 700 }}>
                        {formatCurrency(parseAmount(row.balance))}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {rows.length > 0 && (
                <tfoot>
                  <tr>
                    <td colSpan={3} style={{ ...tdStyle(), fontWeight: 800, textTransform: "uppercase" }}>
                      Total
                    </td>
                    <td style={{ ...tdStyle("right"), fontWeight: 800 }}>
                      {formatCurrency(totalDeposit)}
                    </td>
                    <td style={{ ...tdStyle("right"), fontWeight: 800 }}>
                      {formatCurrency(totalWithdrawal)}
                    </td>
                    <td style={{ ...tdStyle("right"), fontWeight: 800 }}>
                      {formatCurrency(closingBalance)}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>

            <div style={{ marginTop: 10, fontSize: 11 }}>
              <strong>Closing Balance:</strong> ₹ {formatCurrency(closingBalance)}
            </div>

            <div
              className="signature-block"
              style={{ display: "flex", justifyContent: "space-between", marginTop: 48, fontSize: 11 }}
            >
              <div style={{ borderTop: border, paddingTop: 4, width: 170, textAlign: "center" }}>
                Prepared By
              </div>
              <div style={{ borderTop: border, paddingTop: 4, width: 170, textAlign: "center" }}>
                Authorised Signatory
              </div>
            </div>

            <div style={{ marginTop: 14, fontSize: 9, textAlign: "center", color: "#444" }}>
              This is a computer-generated statement.
            </div>
          </div>
        </div>

        <DialogFooter className="mx-0 mb-0 flex shrink-0 flex-row justify-end gap-2 rounded-b-xl border-t bg-white px-4 py-3 sm:px-5">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="flex-1 gap-1.5 border-gray-300 text-gray-700 hover:bg-gray-50 sm:min-w-[100px] sm:flex-none"
          >
            <X className="h-4 w-4" />
            Cancel
          </Button>
          <Button
            onClick={() => handlePrint()}
            disabled={rows.length === 0}
            className="flex-1 gap-1.5 bg-blue-700 text-white hover:bg-blue-800 sm:min-w-[120px] sm:flex-none"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default StatementPrintDialog;
