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

type ReceiptRecord = Record<string, unknown>;

interface TransactionReceiptProps {
  openDialog: boolean;
  setOpenDialog: (open: boolean) => void;
  title?: string;
  data?: ReceiptRecord;
}

const pick = (data: ReceiptRecord | undefined, keys: string[]) => {
  if (!data) return { key: "", value: "" };
  for (const key of keys) {
    const value = data[key];
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      return { key, value: String(value) };
    }
  }
  return { key: "", value: "" };
};

const RECEIPT_NO_KEYS = ["Receipt_No", "Rec_No", "Recpt_No", "Trans_No"];
const DATE_KEYS = ["Rec_Date", "Date", "Trans_Date", "Recpt_Date", "Pay_Date"];
const NAME_KEYS = ["Name", "Member_Name", "Cust_Name"];
const MEMBER_KEYS = ["Member_Code", "Mem_Code"];
const MOBILE_KEYS = ["Mobile", "Mobile_No", "Phone"];
const BRANCH_NAME_KEYS = ["Branch_Name", "Dep_Branch"];
const BRANCH_CODE_KEYS = ["Branch_Code", "Br_Code"];
const BRANCH_ADD_KEYS = ["Branch_Add", "Br_Add", "Branch_Address"];
const PAY_MODE_KEYS = ["Trans_Mode", "Pay_Mode", "Payment_Mode"];
const AMOUNT_KEYS = [
  "Recpt_Amount",
  "Amount",
  "Paid_Amount",
  "Trans_Amount",
  "Total_Amount",
  "EMI_Amount",
  "Repay_Amount",
];

const HIDDEN_KEYS = new Set(["Error_No", "Message", "Remarks", "Particular_Data"]);

const toLabel = (key: string) =>
  key
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());

const formatDate = (dateStr: string) => {
  if (!dateStr) return "";
  const datePart = dateStr.split(/[T ]/)[0];
  const parts = datePart.split("-");
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return dateStr;
};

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
    if (n === 0) return "";
    if (n < 10) return ones[n];
    if (n < 20) return teens[n - 10];
    if (n < 100)
      return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? " " + ones[n % 10] : "");
    return (
      ones[Math.floor(n / 100)] +
      " Hundred" +
      (n % 100 !== 0 ? " " + lt1k(n % 100) : "")
    );
  };

  if (num < 1000) return lt1k(num);
  if (num < 100000)
    return (
      lt1k(Math.floor(num / 1000)) +
      " Thousand" +
      (num % 1000 !== 0 ? " " + numberToWords(num % 1000) : "")
    );
  if (num < 10000000)
    return (
      lt1k(Math.floor(num / 100000)) +
      " Lakh" +
      (num % 100000 !== 0 ? " " + numberToWords(num % 100000) : "")
    );
  return (
    numberToWords(Math.floor(num / 10000000)) +
    " Crore" +
    (num % 10000000 !== 0 ? " " + numberToWords(num % 10000000) : "")
  );
};

const TransactionReceipt = ({
  openDialog,
  setOpenDialog,
  title = "Payment Receipt",
  data,
}: TransactionReceiptProps) => {
  const receiptNo = pick(data, RECEIPT_NO_KEYS);
  const receiptDate = pick(data, DATE_KEYS);
  const memberName = pick(data, NAME_KEYS);
  const memberId = pick(data, MEMBER_KEYS);
  const mobileNo = pick(data, MOBILE_KEYS);
  const depositBranch = pick(data, BRANCH_NAME_KEYS);
  const branchCode = pick(data, BRANCH_CODE_KEYS);
  const branchAddress = pick(data, BRANCH_ADD_KEYS);
  const paymentMode = pick(data, PAY_MODE_KEYS);
  const amount = pick(data, AMOUNT_KEYS);
  const remarks = data?.Remarks ? String(data.Remarks) : "";

  const particularItems = Array.isArray(data?.Particular_Data)
    ? (data!.Particular_Data as Array<Record<string, unknown>>).flatMap(
        (item) =>
          Object.entries(item ?? {})
            .filter(([, v]) => v !== null && v !== undefined && v !== "")
            .map(([k, v]) => ({
              particular: toLabel(k),
              amount: parseFloat(String(v)) || 0,
            })),
      )
    : [];

  const particularTotal = particularItems.reduce((s, i) => s + i.amount, 0);
  const totalAmount = parseFloat(amount.value) || particularTotal || 0;
  const amountInWords =
    totalAmount > 0
      ? `Rupees ${numberToWords(Math.floor(totalAmount))} Only.`
      : "";

  const usedKeys = new Set(
    [
      receiptNo,
      receiptDate,
      memberName,
      memberId,
      mobileNo,
      depositBranch,
      branchCode,
      branchAddress,
      paymentMode,
      amount,
    ]
      .map((f) => f.key)
      .filter(Boolean),
  );

  const extraFields = Object.entries(data ?? {}).filter(
    ([key, value]) =>
      !usedKeys.has(key) &&
      !HIDDEN_KEYS.has(key) &&
      !/_Id$/i.test(key) &&
      key !== "Id" &&
      value !== null &&
      value !== undefined &&
      String(value).trim() !== "" &&
      typeof value !== "object",
  );

  const extraRows: Array<Array<[string, string]>> = [];
  for (let i = 0; i < extraFields.length; i += 2) {
    extraRows.push(
      extraFields
        .slice(i, i + 2)
        .map(([k, v]) => [
          toLabel(k),
          /date/i.test(k) ? formatDate(String(v)) : String(v),
        ]),
    );
  }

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

  const printRef = useRef<HTMLDivElement>(null);

  const generatePDF = useReactToPrint({
    contentRef: printRef,
    documentTitle: `${title.replace(/\s+/g, "_")}_${receiptNo.value}`,
    pageStyle: `
      @page {
        margin: 5mm;
        size: A4;
      }
      @media print {
        body {
          margin: 0;
          padding: 0;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          background: white !important;
        }
        .receipt-wrapper {
          width: 100% !important;
          max-width: 100% !important;
          height: auto !important;
          margin: 0 auto !important;
          padding: 24px !important;
          box-shadow: none !important;
          border: none !important;
          border-radius: 0 !important;
          page-break-inside: avoid;
        }
        table {
          border-collapse: collapse !important;
          width: 100% !important;
        }
        th, td {
          border: 1px solid #93c5fd !important;
        }
        th, .dark-cell {
          background-color: #1e3a5f !important;
          color: white !important;
          border: 1px solid #1e3a5f !important;
        }
        .print-scroll-wrapper {
          overflow: visible !important;
          height: auto !important;
          background: white !important;
          padding: 0 !important;
        }
        .no-print {
          display: none !important;
        }
      }
    `,
  });

  const LabelCell = ({ children }: { children: React.ReactNode }) => (
    <td
      style={{
        background: "#dbeafe",
        color: "#1e3a5f",
        fontWeight: 700,
        padding: "7px 12px",
        border: "1px solid #93c5fd",
        whiteSpace: "nowrap",
        fontSize: 12,
        width: "25%",
        letterSpacing: "0.02em",
      }}
    >
      {children}
    </td>
  );

  const ValueCell = ({
    children,
    colSpan,
  }: {
    children: React.ReactNode;
    colSpan?: number;
  }) => (
    <td
      colSpan={colSpan}
      style={{
        padding: "7px 12px",
        border: "1px solid #93c5fd",
        color: "#1e293b",
        fontSize: 12,
      }}
    >
      {children}
    </td>
  );

  const InfoRow = ({ label, value }: { label: string; value: string }) => (
    <tr>
      <LabelCell>{label}</LabelCell>
      <ValueCell colSpan={3}>{value}</ValueCell>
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
      <LabelCell>{label1}</LabelCell>
      <ValueCell>{value1}</ValueCell>
      <LabelCell>{label2}</LabelCell>
      <ValueCell>{value2}</ValueCell>
    </tr>
  );

  const tableStyle: React.CSSProperties = {
    width: "100%",
    borderCollapse: "collapse",
    marginBottom: 14,
  };

  const sectionHeader = (text: string) => (
    <tr>
      <td
        colSpan={4}
        className="dark-cell"
        style={{
          background: "#1e3a5f",
          color: "#fff",
          fontWeight: 700,
          padding: "8px 12px",
          border: "1px solid #1e3a5f",
          textAlign: "center",
          fontSize: 12,
          letterSpacing: "0.1em",
        }}
      >
        {text}
      </td>
    </tr>
  );

  return (
    <Dialog open={openDialog}>
      <DialogContent
        showCloseButton={false}
        className="flex flex-col w-full max-w-[95vw] sm:max-w-xl md:max-w-2xl lg:max-w-3xl max-h-[92vh] p-0 gap-0 rounded-xl overflow-hidden shadow-2xl border-0"
      >
        <DialogHeader className="px-5 py-3.5 border-b bg-white shrink-0">
          <DialogTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <span className="inline-block w-2 h-5 rounded bg-blue-600" />
            Preview — {title}
          </DialogTitle>
        </DialogHeader>

        <div className="print-scroll-wrapper flex-1 overflow-y-auto bg-gray-100 px-4 py-5">
          <div
            ref={printRef}
            className="receipt-wrapper"
            style={{
              background: "#fff",
              width: "100%",
              maxWidth: 720,
              margin: "0 auto",
              border: "none",
              borderRadius: 0,
              padding: "28px 28px 20px 28px",
              boxSizing: "border-box",
            }}
          >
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
              {title}
            </div>

            <table style={tableStyle}>
              <tbody>
                <InfoRowDouble
                  label1="Receipt No."
                  value1={receiptNo.value}
                  label2="Date"
                  value2={formatDate(receiptDate.value)}
                />
                <InfoRow label="Member Name" value={memberName.value} />
                <InfoRowDouble
                  label1="Member ID"
                  value1={memberId.value}
                  label2="Mobile No."
                  value2={mobileNo.value}
                />
              </tbody>
            </table>

            <table style={tableStyle}>
              <tbody>
                <InfoRowDouble
                  label1="Deposit Branch"
                  value1={depositBranch.value}
                  label2="Branch Code"
                  value2={branchCode.value}
                />
                <InfoRow label="Branch Address" value={branchAddress.value} />
              </tbody>
            </table>

            {(extraRows.length > 0 || totalAmount > 0) && (
              <table style={tableStyle}>
                <tbody>
                  {sectionHeader(`${title.replace(/receipt/i, "").trim() || "Transaction"} Details`)}
                  {extraRows.map((row, idx) =>
                    row.length === 2 ? (
                      <InfoRowDouble
                        key={idx}
                        label1={row[0][0]}
                        value1={row[0][1]}
                        label2={row[1][0]}
                        value2={row[1][1]}
                      />
                    ) : (
                      <InfoRow key={idx} label={row[0][0]} value={row[0][1]} />
                    ),
                  )}
                  {particularItems.map((item, idx) => (
                    <InfoRow
                      key={`p-${idx}`}
                      label={item.particular}
                      value={item.amount.toFixed(2)}
                    />
                  ))}
                  <InfoRow
                    label="Amount (₹)"
                    value={totalAmount > 0 ? totalAmount.toFixed(2) : ""}
                  />
                </tbody>
              </table>
            )}

            <table style={{ ...tableStyle, marginBottom: 20 }}>
              <tbody>
                <InfoRowDouble
                  label1="Payment Mode"
                  value1={paymentMode.value}
                  label2="Remarks"
                  value2={remarks}
                />
                <InfoRow label="Amount in Words" value={amountInWords} />
              </tbody>
            </table>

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
                This is a computer generated receipt and does not require a
                physical signature.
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
                    width: 170,
                    height: 170,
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
            Print / Save PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default TransactionReceipt;
