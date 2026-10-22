"use client";
import React, { useRef, useState } from "react";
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
import {
  CollectReceiptDetail,
  getReceiptAmount,
  getReceiptStatus,
} from "@/src/container/collectors/approvedList/approvedListTypes";

interface PreviewReportProps {
  openDialog: boolean;
  setOpenDialog: (open: boolean) => void;
  receipts: CollectReceiptDetail[];
}

interface OrgInfo {
  name: string | null;
  address: string | null;
  email: string | null;
}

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

const convertLessThanThousand = (n: number): string => {
  if (n === 0) return "";
  if (n < 10) return ones[n];
  if (n < 20) return teens[n - 10];
  if (n < 100)
    return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? " " + ones[n % 10] : "");
  return (
    ones[Math.floor(n / 100)] +
    " Hundred" +
    (n % 100 !== 0 ? " " + convertLessThanThousand(n % 100) : "")
  );
};

const numberToWords = (num: number): string => {
  if (num === 0) return "Zero";
  if (num < 1000) return convertLessThanThousand(num);
  if (num < 100000)
    return (
      convertLessThanThousand(Math.floor(num / 1000)) +
      " Thousand" +
      (num % 1000 !== 0 ? " " + numberToWords(num % 1000) : "")
    );
  if (num < 10000000)
    return (
      convertLessThanThousand(Math.floor(num / 100000)) +
      " Lakh" +
      (num % 100000 !== 0 ? " " + numberToWords(num % 100000) : "")
    );
  return (
    numberToWords(Math.floor(num / 10000000)) +
    " Crore" +
    (num % 10000000 !== 0 ? " " + numberToWords(num % 10000000) : "")
  );
};

const amountToWords = (amount: number) => {
  if (amount <= 0) return "";
  const rupees = Math.floor(amount);
  const paise = Math.round((amount - rupees) * 100);
  return `Rupees ${numberToWords(rupees)}${
    paise > 0 ? ` and ${numberToWords(paise)} Paise` : ""
  } Only.`;
};

const PARTICULAR_SKIP_KEYS = new Set(["Id", "Rec_Id", "Sl_No", "SlNo"]);

const getParticulars = (receipt: CollectReceiptDetail) => {
  const rows: { particular: string; amount: number }[] = [];
  (receipt.Particular_Data ?? []).forEach((item) => {
    if (!item) return;
    const name = item.Particular ?? item.Particulars;
    if (name != null && item.Amount != null) {
      rows.push({ particular: String(name), amount: Number(item.Amount) });
      return;
    }
    Object.entries(item).forEach(([key, value]) => {
      if (PARTICULAR_SKIP_KEYS.has(key)) return;
      const amount = Number(value);
      if (value === null || value === "" || !Number.isFinite(amount)) return;
      rows.push({ particular: key.replace(/_/g, " "), amount });
    });
  });
  return rows.filter((r) => Number.isFinite(r.amount) && r.amount !== 0);
};

const labelCell: React.CSSProperties = {
  background: "#dbeafe",
  color: "#1e3a5f",
  fontWeight: 700,
  padding: "7px 12px",
  border: "1px solid #93c5fd",
  whiteSpace: "nowrap",
  fontSize: 12,
  width: "25%",
  letterSpacing: "0.02em",
};

const valueCell: React.CSSProperties = {
  padding: "7px 12px",
  border: "1px solid #93c5fd",
  color: "#1e293b",
  fontSize: 12,
};

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <tr>
    <td style={labelCell}>{label}</td>
    <td colSpan={3} style={valueCell}>
      {value}
    </td>
  </tr>
);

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
    <td style={labelCell}>{label1}</td>
    <td style={{ ...valueCell, width: "25%" }}>{value1}</td>
    <td style={labelCell}>{label2}</td>
    <td style={{ ...valueCell, width: "25%" }}>{value2}</td>
  </tr>
);

const ReceiptSheet = ({
  receipt,
  org,
  isLast,
}: {
  receipt: CollectReceiptDetail;
  org: OrgInfo;
  isLast: boolean;
}) => {
  const heading = receipt.Rec_Type_Name || "Membership Payment Receipt";
  const isCollector = /collector/i.test(heading);
  const isPending = getReceiptStatus(receipt) === "Pending";
  const items = getParticulars(receipt);
  const totalAmount =
    receipt.Amount != null && receipt.Amount !== ""
      ? getReceiptAmount(receipt)
      : items.reduce((sum, item) => sum + item.amount, 0);
  const agentCode = receipt.Agent_Code ?? null;
  const rank = receipt.Rank ?? null;

  return (
    <div
      className="receipt-wrapper"
      style={{
        position: "relative",
        background: "#fff",
        width: "100%",
        maxWidth: 720,
        margin: isLast ? "0 auto" : "0 auto 20px",
        borderRadius: 10,
        boxShadow: "0 4px 32px 0 rgba(30,58,95,0.13)",
        border: "1.5px solid #1a3a5c",
        padding: "28px 28px 20px 28px",
        boxSizing: "border-box",
        overflow: "hidden",
        breakAfter: isLast ? "auto" : "page",
        pageBreakAfter: isLast ? "auto" : "always",
      }}
    >
      {isPending && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 2,
          }}
        >
          <span
            style={{
              transform: "rotate(-30deg)",
              fontSize: 64,
              fontWeight: 900,
              letterSpacing: "0.08em",
              color: "rgba(217,119,6,0.13)",
              whiteSpace: "nowrap",
              fontFamily: "Georgia, serif",
            }}
          >
            PENDING APPROVAL
          </span>
        </div>
      )}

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
            {org.name}
          </div>
          <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>
            {org.address}
          </div>
          <div style={{ fontSize: 11, color: "#64748b" }}>
            Email: {org.email}
          </div>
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

      {/* Title */}
      <div
        style={{
          textAlign: "center",
          fontSize: 13,
          fontWeight: 800,
          color: "#1e3a5f",
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          marginBottom: 16,
          fontFamily: "Georgia, serif",
        }}
      >
        {heading}
      </div>

      {/* Member Info Table */}
      <table
        style={{ width: "100%", borderCollapse: "collapse", marginBottom: 10 }}
      >
        <tbody>
          <InfoRowDouble
            label1="Receipt No."
            value1={receipt.Rec_No || ""}
            label2="Date"
            value2={receipt.Date || ""}
          />
          <InfoRow
            label={isCollector ? "Collector Name" : "Member Name"}
            value={receipt.Name || ""}
          />
          {agentCode != null && rank != null ? (
            <InfoRowDouble
              label1="Agent Code"
              value1={agentCode}
              label2="Rank"
              value2={rank}
            />
          ) : agentCode != null ? (
            <InfoRow label="Agent Code" value={agentCode} />
          ) : rank != null ? (
            <InfoRow label="Rank" value={rank} />
          ) : null}
          <InfoRowDouble
            label1="Member ID"
            value1={receipt.Member_Code || ""}
            label2="Mobile No."
            value2={receipt.Mobile || ""}
          />
        </tbody>
      </table>

      {/* Branch Info Table */}
      <table
        style={{ width: "100%", borderCollapse: "collapse", marginBottom: 14 }}
      >
        <tbody>
          <InfoRowDouble
            label1="Deposit Branch"
            value1={receipt.Dep_Branch || ""}
            label2="Branch Code"
            value2={receipt.Br_Code || ""}
          />
          <InfoRow label="Branch Address" value={receipt.Br_Add || ""} />
        </tbody>
      </table>

      {/* Items Table */}
      <table
        style={{ width: "100%", borderCollapse: "collapse", marginBottom: 14 }}
      >
        <thead>
          <tr>
            {["Sl No.", "Particulars", "Amount (₹)"].map((h, i) => (
              <th
                key={h}
                style={{
                  background: "#1e3a5f",
                  color: "#fff",
                  padding: "8px 12px",
                  border: "1px solid #1e3a5f",
                  textAlign: "center",
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                  width: i === 0 ? "10%" : i === 2 ? "22%" : undefined,
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => (
            <tr
              key={`${item.particular}-${idx}`}
              style={{ background: idx % 2 === 0 ? "#f8faff" : "#fff" }}
            >
              <td style={{ ...valueCell, textAlign: "center" }}>{idx + 1}.</td>
              <td style={{ ...valueCell, textAlign: "center" }}>
                {item.particular}
              </td>
              <td
                style={{
                  ...valueCell,
                  textAlign: "right",
                  fontFamily: "monospace",
                }}
              >
                {item.amount.toFixed(2)}
              </td>
            </tr>
          ))}
          <tr>
            <td
              colSpan={2}
              style={{
                padding: "8px 12px",
                border: "1px solid #93c5fd",
                textAlign: "right",
                fontWeight: 800,
                color: "#1e3a5f",
                background: "#dbeafe",
                fontSize: 13,
              }}
            >
              Total Amount
            </td>
            <td
              style={{
                padding: "8px 12px",
                border: "1px solid #93c5fd",
                textAlign: "right",
                fontWeight: 800,
                color: "#1e3a5f",
                background: "#dbeafe",
                fontSize: 13,
                fontFamily: "monospace",
              }}
            >
              ₹ {totalAmount.toFixed(2)}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Payment Mode Table */}
      <table
        style={{ width: "100%", borderCollapse: "collapse", marginBottom: 20 }}
      >
        <tbody>
          <InfoRowDouble
            label1="Payment Mode"
            value1={receipt.Pay_Mode || ""}
            label2="Remarks"
            value2={receipt.Remarks || ""}
          />
          <InfoRow label="Amount in Words" value={amountToWords(totalAmount)} />
        </tbody>
      </table>

      {/* Footer: Stamp + Signature */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginTop: 8,
          paddingTop: 8,
          borderTop: "1px dashed #93c5fd",
        }}
      >
        <div
          style={{
            fontSize: 10,
            color: "#94a3b8",
            maxWidth: 220,
            lineHeight: 1.6,
            fontStyle: "italic",
          }}
        >
          This is a computer generated receipt and does not require a physical
          signature.
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
          }}
        >
          <img
            src="/signio3.png"
            alt="Authorized Signature"
            style={{
              width: "170px",
              height: "170px",
              objectFit: "contain",
              objectPosition: "center",
            }}
          />
          <div style={{ width: 150, height: 1, background: "#1e3a5f" }} />
          <div
            style={{
              fontSize: 11,
              color: "#1e3a5f",
              fontStyle: "italic",
              marginTop: 2,
            }}
          >
            Authorized Signatory
          </div>
        </div>
      </div>
    </div>
  );
};

const PreviewReport = ({
  openDialog,
  setOpenDialog,
  receipts,
}: PreviewReportProps) => {
  const printRef = useRef<HTMLDivElement>(null);
  const [org] = useState<OrgInfo>(() => ({
    name: getCookieData<string | null>("PriOrgName"),
    address: getCookieData<string | null>("PriOrgAdd"),
    email: getCookieData<string | null>("PriOrgMail"),
  }));

  const title =
    receipts.length > 1
      ? `${receipts.length} Receipts`
      : receipts[0]?.Rec_Type_Name || "Collector Receipt";

  const generatePDF = useReactToPrint({
    contentRef: printRef,
    documentTitle:
      receipts.length > 1
        ? `Receipts_${receipts.map((r) => r.Rec_No).join("_")}`
        : `Receipt_${receipts[0]?.Rec_No ?? ""}`,
    pageStyle: `
      @page {
        margin: 3mm;
        size: A4;
      }
      @media print {
        body {
          margin: 4mm;
          padding: 0;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .receipt-wrapper {
          box-shadow: none !important;
        }
      }
    `,
  });

  return (
    <Dialog open={openDialog} onOpenChange={setOpenDialog}>
      <DialogContent className="flex flex-col w-full max-w-[95vw] sm:max-w-xl md:max-w-2xl lg:max-w-3xl max-h-[92vh] p-0 gap-0 rounded-xl overflow-hidden shadow-2xl border-0">
        <DialogHeader className="px-5 py-3.5 border-b bg-white shrink-0">
          <DialogTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <span className="inline-block w-2 h-5 rounded bg-blue-600" />
            Preview — {title}
          </DialogTitle>
        </DialogHeader>

        <div className="print-scroll-wrapper flex-1 overflow-y-auto bg-gray-100 px-4 py-5">
          <div ref={printRef}>
            {receipts.map((receipt, idx) => (
              <ReceiptSheet
                key={receipt.Id ?? receipt.Rec_No ?? idx}
                receipt={receipt}
                org={org}
                isLast={idx === receipts.length - 1}
              />
            ))}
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
            disabled={!receipts.length}
            className="gap-1.5 min-w-[120px] bg-blue-700 hover:bg-blue-800 text-white"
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
