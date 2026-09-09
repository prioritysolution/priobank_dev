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
import { useSelector } from "react-redux";

interface PaymentReceiptProps {
  openDialog: boolean;
  setOpenDialog: (open: boolean) => void;
  receiptType?: "membership" | "policy";
  data?: {
    // Common fields
    Receipt_Id?: number;
    Receipt_No?: string;
    Rec_No?: string;
    Rec_Date?: string;
    Date?: string;
    Name?: string;
    Mobile?: string | null;
    Branch_Name?: string;
    Dep_Branch?: string;
    Branch_Code?: string;
    Br_Code?: string;
    Branch_Add?: string;
    Br_Add?: string;
    Member_Code?: string;
    Trans_Mode?: string;
    Pay_Mode?: string;
    Remarks?: string;
    Recpt_Amount?: string;

    // Membership-specific
    Rank?: string | null;
    Agent_Code?: string | null;
    Particular_Data?: Array<{
      "Share Amount"?: string | null;
      "Registration Fees"?: string | null;
      [key: string]: string | null | undefined;
    }>;

    // Policy-specific
    Policy_No?: string;
    Plan_Name?: string;
    Plan_Type?: string;
    Duration?: string;
    Total_EMI?: number | null;
    Ref_TNo?: string;
    Agent_Rank?: string | null;
    Agent_Name?: string | null;
    
  };
}

const PaymentReceipt = ({
  openDialog,
  setOpenDialog,
  receiptType = "membership",
  data,
}: PaymentReceiptProps) => {
  console.log("PaymentReceipt data=", data);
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

    const convertLessThanThousand = (n: number): string => {
      if (n === 0) return "";
      if (n < 10) return ones[n];
      if (n < 20) return teens[n - 10];
      if (n < 100)
        return (
          tens[Math.floor(n / 10)] + (n % 10 !== 0 ? " " + ones[n % 10] : "")
        );
      return (
        ones[Math.floor(n / 100)] +
        " Hundred" +
        (n % 100 !== 0 ? " " + convertLessThanThousand(n % 100) : "")
      );
    };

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

  // Normalize field names (supports both naming conventions)
  const receiptNo = data?.Receipt_No || data?.Rec_No || "";
  const receiptDate = data?.Rec_Date || data?.Date || "";
  const memberName = data?.Name || "";
  const memberId = data?.Member_Code || "";
  const mobileNo = data?.Mobile || "";
  const depositBranch = data?.Branch_Name || data?.Dep_Branch || "";
  const branchCode = data?.Branch_Code || data?.Br_Code || "";
  const branchAddress = data?.Branch_Add || data?.Br_Add || "";
  const paymentMode = data?.Trans_Mode || data?.Pay_Mode || "";
  const remarks = data?.Remarks || "";
  const AgentName = data?.Agent_Name || "";
  const AgentCode = data?.Agent_Code || "";
  const AgentRank = data?.Agent_Rank || "";

  // Membership receipt fields
  const membershipItems =
    data?.Particular_Data?.map((item, index) => ({
      slNo: index + 1,
      particular: Object.keys(item).find((key) => item[key] !== null) || "",
      amount:
        parseFloat(Object.values(item).find((val) => val !== null) as string) ||
        0,
    })) || [];

  const membershipTotal =
    data?.Particular_Data?.reduce((sum, item) => {
      const amount = Object.values(item).find((val) => val !== null);
      return sum + (parseFloat(amount as string) || 0);
    }, 0) || 0;

  // Policy receipt fields
  const policyAmount = parseFloat(data?.Recpt_Amount || "0") || 0;

  const totalAmount = receiptType === "policy" ? policyAmount : membershipTotal;
  const amountInWords =
    totalAmount > 0 ? `Rupees ${numberToWords(totalAmount)} Only.` : "";

  // Format date from YYYY-MM-DD to DD-MM-YYYY
  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    const parts = dateStr.split("-");
    if (parts.length === 3 && parts[0].length === 4) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    return dateStr;
  };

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
    documentTitle: `Payment_Receipt_${receiptNo}`,
    pageStyle: `
      @page { margin: 3mm; size: A4; }
      @media print {
        body { margin: 4mm; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .print-receipt-container {
          border: none !important;
          box-shadow: none !important;
          border-radius: 0 !important;
          padding: 0 !important;
          margin-top: 12px !important;
        }
      }
    `,
  });

  // --- Reusable table cell components ---
  const LabelCell = ({
    children,
    width,
  }: {
    children: React.ReactNode;
    width?: string;
  }) => (
    <td
      style={{
        background: "#dbeafe",
        color: "#1e3a5f",
        fontWeight: 700,
        padding: "7px 12px",
        border: "1px solid #93c5fd",
        whiteSpace: "nowrap",
        fontSize: 12,
        width: width || "25%",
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

  const InfoRow = ({
    label,
    value,
    colSpan,
  }: {
    label: string;
    value: string;
    colSpan?: boolean;
  }) => (
    <tr>
      <LabelCell>{label}</LabelCell>
      <ValueCell colSpan={colSpan ? 3 : undefined}>{value}</ValueCell>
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

  // const PolicyReceipt = useSelector(
  //   (state: any) => state?.PoliciesApprovedListSlice?.PolicyReceipt,
  // );

  // console.log("PolicyReceipt=", PolicyReceipt);

  return (
    <Dialog open={openDialog} onOpenChange={setOpenDialog}>
      <DialogContent className="flex flex-col w-full max-w-[95vw] sm:max-w-xl md:max-w-2xl lg:max-w-3xl max-h-[92vh] p-0 gap-0 rounded-xl overflow-hidden shadow-2xl border-0">
        <DialogHeader className="px-5 py-3.5 border-b bg-white shrink-0">
          <DialogTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <span className="inline-block w-2 h-5 rounded bg-blue-600" />
            Preview —{" "}
            {receiptType === "policy"
              ? "Payment Receipt"
              : "Membership Receipt"}
          </DialogTitle>
        </DialogHeader>

        <div className="print-scroll-wrapper flex-1 overflow-y-auto bg-gray-100 px-4 py-5">
          <div
            ref={printRef}
            className="print-receipt-container"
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
              {receiptType === "policy"
                ? "Payment Receipt"
                : "Membership Payment Receipt"}
            </div>

            {/* Member Info */}
            <table style={tableStyle}>
              <tbody>
                <InfoRowDouble
                  label1="Receipt No."
                  value1={receiptNo}
                  label2="Date"
                  value2={formatDate(receiptDate)}
                />
                <InfoRow label="Member Name" value={memberName} colSpan />
                <InfoRowDouble
                  label1="Member ID"
                  value1={memberId}
                  label2="Mobile No."
                  value2={mobileNo || ""}
                />
              </tbody>
            </table>

            {/* Branch Info */}
            <table style={tableStyle}>
              <tbody>
                <InfoRowDouble
                  label1="Deposit Branch"
                  value1={depositBranch}
                  label2="Branch Code"
                  value2={branchCode}
                />
                <InfoRow label="Branch Address" value={branchAddress} colSpan />
              </tbody>
            </table>

            {/* Items Table */}
            {/* <table style={tableStyle}>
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
                {receiptType === "policy" ? (
                  <tr style={{ background: "#f8faff" }}>
                    <td
                      style={{
                        padding: "7px 12px",
                        border: "1px solid #93c5fd",
                        textAlign: "center",
                        fontSize: 12,
                        color: "#1e293b",
                      }}
                    >
                      1.
                    </td>
                    <td
                      style={{
                        padding: "7px 12px",
                        border: "1px solid #93c5fd",
                        textAlign: "center",
                        fontSize: 12,
                        color: "#1e293b",
                      }}
                    >
                      {data?.Plan_Type || ""}
                    </td>
                    <td
                      style={{
                        padding: "7px 12px",
                        border: "1px solid #93c5fd",
                        textAlign: "right",
                        fontSize: 12,
                        color: "#1e293b",
                        fontFamily: "monospace",
                      }}
                    >
                      {policyAmount.toFixed(2)}
                    </td>
                  </tr>
                ) : (
                  membershipItems.map((item, idx) => (
                    <tr
                      key={item.slNo}
                      style={{ background: idx % 2 === 0 ? "#f8faff" : "#fff" }}
                    >
                      <td
                        style={{
                          padding: "7px 12px",
                          border: "1px solid #93c5fd",
                          textAlign: "center",
                          fontSize: 12,
                          color: "#1e293b",
                        }}
                      >
                        {item.slNo}.
                      </td>
                      <td
                        style={{
                          padding: "7px 12px",
                          border: "1px solid #93c5fd",
                          textAlign: "center",
                          fontSize: 12,
                          color: "#1e293b",
                        }}
                      >
                        {item.particular}
                      </td>
                      <td
                        style={{
                          padding: "7px 12px",
                          border: "1px solid #93c5fd",
                          textAlign: "right",
                          fontSize: 12,
                          color: "#1e293b",
                          fontFamily: "monospace",
                        }}
                      >
                        {item.amount.toFixed(2)}
                      </td>
                    </tr>
                  ))
                )}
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
            </table> */}

            {/* Policy Details Section — only for policy receipts */}
            {receiptType === "policy" && (
              <table style={tableStyle}>
                <tbody>
                  <tr>
                    <td
                      colSpan={4}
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
                      Policy Details
                    </td>
                  </tr>
                  <InfoRow
                    label="Policy Account Number"
                    value={data?.Policy_No || ""}
                    colSpan
                  />
                  <InfoRowDouble
                    label1="Policy Plan Name"
                    value1={data?.Plan_Name || ""}
                    label2="Plan Type"
                    value2={data?.Plan_Type || ""}
                  />
                  <InfoRowDouble
                    label1="Policy Amount"
                    value1={data?.Recpt_Amount || ""}
                    label2="Plan Duration"
                    value2={data?.Duration || ""}
                  />
                  {data?.Total_EMI !== null &&
                    data?.Total_EMI !== undefined && (
                      <InfoRow
                        label="Installment No."
                        value={data?.Total_EMI?.toString() || ""}
                      />
                    )}
                </tbody>
              </table>
            )}

             <table style={tableStyle}>
                <tbody>
                  <tr>
                    <td
                      colSpan={4}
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
                      Collector Details
                    </td>
                  </tr>
                 
                  <InfoRowDouble
                    label1="Collector Name"
                    value1={data?.Agent_Name || ""}
                    label2="Collector Code"
                    value2={data?.Agent_Code || ""}
                  />

                   <InfoRow
                    label="Collector Rank"
                    value={data?.Agent_Rank || ""}
                    colSpan
                  />
                
                </tbody>
              </table>

            {/* Payment Mode */}
            <table style={{ ...tableStyle, marginBottom: 20 }}>
              <tbody>
                <InfoRowDouble
                  label1="Payment Mode"
                  value1={paymentMode}
                  label2="Remarks"
                  value2={data?.Remarks || ""}
                />
                {/* {data?.Ref_TNo && (
                  <InfoRow
                    label="Reference / Transaction No."
                    value={data.Ref_TNo}
                    colSpan
                  />
                )} */}
                <InfoRow
                  label="Amount in Words"
                  value={amountInWords}
                  colSpan
                />
              </tbody>
            </table>

            {/* Footer */}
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

export default PaymentReceipt;
