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

type ReceiptData = {
  Id?: number;
  Date?: string;
  Name?: string;
  Rank?: string | null;
  Br_Add?: string;
  Mobile?: string | null;
  Rec_No?: string;
  Br_Code?: string;
  Agent_Code?: string | null;
  Dep_Branch?: string;
  Member_Code?: string;
  Particular_Data?: Array<{
    Share_Amount?: number;
    Registration_Fees?: number;
  }>;
  Pay_Mode?: string;
  Remarks?: string;
};

interface PreviewReportProps {
  openDialog: boolean;
  setOpenDialog: (open: boolean) => void;
  data?: ReceiptData;
}

const PreviewReport = ({
  openDialog,
  setOpenDialog,
  data,
}: PreviewReportProps) => {
  console.log("MembershipReceipt data=", data);

  // Function to convert number to words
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

  const totalAmount =
    data?.Particular_Data?.reduce((sum, item) => {
      const shareAmount = item.Share_Amount || 0;
      const registrationFees = item.Registration_Fees || 0;
      return sum + shareAmount + registrationFees;
    }, 0) || 0;

  const receipt = {
    receiptNo: data?.Rec_No || "",
    date: data?.Date || "",
    memberName: data?.Name || "",
    memberId: data?.Member_Code || "",
    mobileNo: data?.Mobile || "",
    depositBranch: data?.Dep_Branch || "",
    branchCode: data?.Br_Code || "",
    branchAddress: data?.Br_Add || "",
    Agent_Code: data?.Agent_Code || "",
    Rank: data?.Rank || "",
    items:
      data?.Particular_Data?.map((item, index) => {
        const items = [];
        if (item.Share_Amount !== undefined && item.Share_Amount !== null) {
          items.push({
            slNo: index * 2 + 1,
            particular: "Share Amount",
            amount: item.Share_Amount,
          });
        }
        if (
          item.Registration_Fees !== undefined &&
          item.Registration_Fees !== null
        ) {
          items.push({
            slNo: index * 2 + 2,
            particular: "Registration Fees",
            amount: item.Registration_Fees,
          });
        }
        return items;
      }).flat() || [],
    totalAmount: totalAmount,
    paymentMode: data?.Pay_Mode || "",
    remarks: data?.Remarks || "",
    amountInWords:
      totalAmount > 0 ? `Rupees ${numberToWords(totalAmount)} Only.` : "",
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

  const printRef = useRef<HTMLDivElement>(null);

  const generatePDF = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Membership_Receipt_${receipt.receiptNo}`,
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

  const InfoRow = ({
    label,
    value,
    colSpan = false,
  }: {
    label: string;
    value: string;
    colSpan?: boolean;
  }) => (
    <tr>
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
        {label}
      </td>
      <td
        colSpan={colSpan ? 3 : undefined}
        style={{
          padding: "7px 12px",
          border: "1px solid #93c5fd",
          color: "#1e293b",
          fontSize: 12,
        }}
      >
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
        }}
      >
        {label1}
      </td>
      <td
        style={{
          padding: "7px 12px",
          border: "1px solid #93c5fd",
          color: "#1e293b",
          fontSize: 12,
          width: "25%",
        }}
      >
        {value1}
      </td>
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
        }}
      >
        {label2}
      </td>
      <td
        style={{
          padding: "7px 12px",
          border: "1px solid #93c5fd",
          color: "#1e293b",
          fontSize: 12,
          width: "25%",
        }}
      >
        {value2}
      </td>
    </tr>
  );

  return (
    <Dialog open={openDialog}>
      <DialogContent
        showCloseButton={false}
        className="flex flex-col w-full max-w-[95vw] sm:max-w-xl md:max-w-2xl lg:max-w-3xl max-h-[92vh] p-0 gap-0 rounded-xl overflow-hidden shadow-2xl border-0"
      >
        {/* Dialog Header */}
        <DialogHeader className="px-5 py-3.5 border-b bg-white shrink-0">
          <DialogTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <span className="inline-block w-2 h-5 rounded bg-blue-600" />
            Preview — Membership Receipt
          </DialogTitle>
        </DialogHeader>

        {/* Scrollable Preview Area */}
        <div className="print-scroll-wrapper flex-1 overflow-y-auto bg-gray-100 px-4 py-5">
          {/* A4 Shadow Preview */}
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
                  {/* MICRO FINANCE CREDIT COOPERATIVE SOCIETY LTD. */}
                  {orgName}
                </div>
                <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>
                  {orgAddress}
                </div>
                {/* <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>
                  Regd. Office: 6/18 Poddar Nagar Colony, Jadavpur, Kolkata -
                  700068
                </div> */}
                <div style={{ fontSize: 11, color: "#64748b" }}>
                  Email: {orgEmail}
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
              Membership Payment Receipt
            </div>

            {/* Member Info Table */}
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                marginBottom: 10,
              }}
            >
              <tbody>
                <InfoRowDouble
                  label1="Receipt No."
                  value1={receipt.receiptNo}
                  label2="Date"
                  value2={receipt.date}
                />
                <InfoRow
                  label={`${receipt.Agent_Code && receipt.Rank ? "Collector Name" : "Member Name"} `}
                  value={receipt.memberName}
                  colSpan
                />
                {receipt.Agent_Code && receipt.Rank && (
                  <InfoRowDouble
                    label1="Collector Id"
                    value1={receipt.Agent_Code}
                    label2="Collector Rank"
                    value2={receipt.Rank}
                  />
                )}

                <InfoRowDouble
                  label1="Member ID"
                  value1={receipt.memberId}
                  label2="Mobile No."
                  value2={receipt.mobileNo}
                />
              </tbody>
            </table>

            {/* Branch Info Table */}
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                marginBottom: 14,
              }}
            >
              <tbody>
                <InfoRowDouble
                  label1="Deposit Branch"
                  value1={receipt.depositBranch}
                  label2="Branch Code"
                  value2={receipt.branchCode}
                />
                <InfoRow
                  label="Branch Address"
                  value={receipt.branchAddress}
                  colSpan
                />
              </tbody>
            </table>

            {/* Items Table */}
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                marginBottom: 14,
              }}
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
                        // textAlign:
                        //   i === 0 ? "center" : i === 2 ? "right" : "left",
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
                {receipt.items.map((item, idx) => (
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
                        fontSize: 12,
                        color: "#1e293b",
                        textAlign: "center",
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
                ))}
                {/* Empty rows for spacing if few items */}
                {/* {receipt.items.length < 3 &&
                  Array.from({ length: 3 - receipt.items.length }).map(
                    (_, i) => (
                      <tr
                        key={`empty-${i}`}
                        style={{ background: i % 2 === 0 ? "#fff" : "#f8faff" }}
                      >
                        <td
                          style={{
                            padding: "7px 12px",
                            border: "1px solid #dbeafe",
                            height: 32,
                          }}
                        />
                        <td
                          style={{
                            padding: "7px 12px",
                            border: "1px solid #dbeafe",
                          }}
                        />
                        <td
                          style={{
                            padding: "7px 12px",
                            border: "1px solid #dbeafe",
                          }}
                        />
                      </tr>
                    ),
                  )} */}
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
                    ₹ {receipt.totalAmount.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Payment Mode Table */}
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                marginBottom: 20,
              }}
            >
              <tbody>
                <InfoRowDouble
                  label1="Payment Mode"
                  value1={receipt.paymentMode}
                  label2="Remarks"
                  value2={receipt.remarks || ""}
                />
                <InfoRow
                  label="Amount in Words"
                  value={receipt.amountInWords}
                  colSpan
                />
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
              {/* Notice */}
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

              {/* Stamp + Signature */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <img
                  // src={logoImg}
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
        </div>

        {/* Footer Buttons */}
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

export default PreviewReport;
