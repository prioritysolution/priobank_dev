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

interface HierarchyData {
  parent: {
    name: string;
    rank: string;
    assoc_id: number;
    agent_code: string;
  };
  children: Array<{
    members: Array<{
      name: string;
      rank: string;
      assoc_id: number;
      agent_code: string;
    }>;
    sponsor_id: number;
    sponsor_code: string;
    sponsor_name: string;
    sponsor_rank: string;
  }>;
}

interface MembershipReceiptProps {
  openDialog: boolean;
  setOpenDialog: (open: boolean) => void;
  data?: HierarchyData;
}

const MembershipReceipt = ({
  openDialog,
  setOpenDialog,
  data,
}: MembershipReceiptProps) => {
  const [orgName, setOrgName] = useState<string | null>(null);
  const [orgAddress, setOrgAddress] = useState<string | null>(null);
  const [orgEmail, setOrgEmail] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== undefined) {
      const cookieOrgName = getCookieData<string | null>("PriOrgName");
      const cookieOrgAddress = getCookieData<string | null>("PriOrgAdd");
      const cookieOrgEmail = getCookieData<string | null>("PriOrgMail");
      setOrgName(cookieOrgName);
      setOrgAddress(cookieOrgAddress);
      setOrgEmail(cookieOrgEmail);
    }
  }, []);

  const hierarchyData = data;
  const printRef = useRef<HTMLDivElement>(null);
  const [totalPages, setTotalPages] = useState(1);

  const totalMembers =
    hierarchyData?.children?.reduce(
      (sum, child) => sum + child.members.length,
      0,
    ) || 0;

  useEffect(() => {
    if (printRef.current && openDialog) {
      // Longer timeout to ensure all components and images are fully rendered
      const timer = setTimeout(() => {
        const element = printRef.current;
        if (element) {
          const height = element.scrollHeight;
          // A4 printable height (approx 257mm) at 96 DPI is ~970px.
          // We use 980 to be slightly more conservative.
          const estimated = Math.ceil(height / 980);
          setTotalPages(estimated || 1);
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [data, openDialog, totalMembers]);

  const generatePDF = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Collector_Downline_Hierarchy`,
    pageStyle: `
      @page {
        margin: 20mm 10mm;
        size: A4;
      }
      @media print {
        body {
          margin: 0;
          padding: 0;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .print\\:w-full { width: 100% !important; max-width: 100% !important; }
        .print\\:h-auto { height: auto !important; min-height: auto !important; }
        .print\\:m-0 { margin: 0 !important; }
        .print\\:p-2 { padding: 8px !important; }
        .print\\:shadow-none { box-shadow: none !important; }
        .print\\:border-2 { border-width: 1px !important; }
        
        /* Page break styles */
        .page-break-before {
          page-break-before: always !important;
        }
        .page-break-after {
          page-break-after: always !important;
        }
        .avoid-page-break {
          page-break-inside: avoid !important;
        }
        
        /* Table pagination */
        table {
          page-break-inside: auto !important;
        }
        tr {
          page-break-inside: avoid !important;
          page-break-after: auto !important;
        }
        td {
          page-break-inside: avoid !important;
        }
        thead {
          display: table-header-group !important;
        }
        tfoot {
          display: table-footer-group !important;
        }
        
        /* Sponsor header should stay with following rows */
        .sponsor-header {
          page-break-after: avoid !important;
        }
        
        /* Main content area */
        .receipt-wrapper {
          margin: 0 auto !important;
          padding: 8mm !important;
          box-shadow: none !important;
          border-radius: 0 !important;
          width: 100% !important;
          max-width: 100% !important;
        }
        
        /* Footer on separate page if needed */
        .report-footer {
          page-break-inside: avoid !important;
          margin-top: 20px !important;
        }

        /* Fixed Footer for Page Numbers */
        .print-footer {
          display: none;
          position: fixed;
          bottom: 0mm;
          left: 0;
          right: 0;
          height: 10mm;
          font-size: 10px;
          color: #64748b;
          border-top: 1px solid #e2e8f0;
          padding: 5px 10mm;
          flex-direction: row;
          justify-content: space-between;
          align-items: center;
          background: white;
          width: 100%;
        }

        @media print {
          body {
            counter-reset: page;
          }
          .print-footer {
            display: flex !important;
          }
          .page-number:after {
            counter-increment: page;
            content: counter(page);
          }
          .logo-container {
            margin-top: 15px !important;
            padding: 10px !important;
          }
        }
      }
    `,
  });

  return (
    <Dialog open={openDialog} onOpenChange={setOpenDialog}>
      <DialogContent className="flex flex-col w-full max-w-[95vw] sm:max-w-xl md:max-w-2xl lg:max-w-3xl max-h-[92vh] p-0 gap-0 rounded-xl overflow-hidden shadow-2xl border-0">
        {/* Dialog Header */}
        <DialogHeader className="px-5 py-2 border-b bg-white shrink-0">
          <DialogTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <span className="inline-block w-2 h-4 rounded bg-blue-600" />
            Preview — Collector Downline Hierarchy
          </DialogTitle>
        </DialogHeader>

        {/* Scrollable Preview Area */}
        <div className="print-scroll-wrapper flex-1 overflow-y-auto bg-gray-100 px-4 py-3">
          {/* A4 Shadow Preview */}
          <div
            ref={printRef}
            className="receipt-wrapper"
            style={{
              background: "#fff",
              width: "100%",
              maxWidth: 720,
              margin: "0 auto",
              padding: "16px 24px 16px 24px",
              boxSizing: "border-box",
              position: "relative",
            }}
          >
            {/* Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 20,
                paddingBottom: 15,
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
              <div style={{ textAlign: "left" }}>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 800,
                    color: "#1e3a5f",
                    lineHeight: 1.2,
                    letterSpacing: "0.02em",
                    fontFamily: "Georgia, serif",
                  }}
                >
                  {orgName}
                </div>
                <div style={{ fontSize: 10, color: "#64748b", marginTop: 2 }}>
                  {orgAddress}
                </div>
                <div style={{ fontSize: 10, color: "#64748b" }}>
                  Email: {orgEmail}
                </div>
              </div>
            </div>

            {/* Dividers */}
            <div
              style={{
                height: 3,
                background: "#1e3a5f",
                borderRadius: 2,
                marginBottom: 1,
              }}
            />
            <div
              style={{
                height: 1,
                background: "#93c5fd",
                borderRadius: 1,
                marginBottom: 10,
              }}
            />

            {/* Title */}
            <div
              style={{
                textAlign: "center",
                fontSize: 12,
                fontWeight: 800,
                color: "#1e3a5f",
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                marginBottom: 12,
                fontFamily: "Georgia, serif",
              }}
            >
              Collector Downline Hierarchy Overview
            </div>

            {/* Parent Collector Info */}
            {hierarchyData?.parent && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.2fr 1fr",
                  gap: 0,
                  border: "1px solid #e2e8f0",
                  background: "#f8fafc",
                  marginBottom: 16,
                  fontSize: 11,
                  color: "#1e293b",
                }}
              >
                <div
                  style={{
                    padding: "8px 12px",
                    borderRight: "1px solid #e2e8f0",
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                  }}
                >
                  <div style={{ display: "flex" }}>
                    <span style={{ fontWeight: 700, width: 100 }}>
                      Collector Code
                    </span>
                    <span style={{ paddingRight: 8 }}>:</span>
                    <span>{hierarchyData.parent.agent_code}</span>
                  </div>
                  <div style={{ display: "flex" }}>
                    <span style={{ fontWeight: 700, width: 100 }}>
                      Collector Name
                    </span>
                    <span style={{ paddingRight: 8 }}>:</span>
                    <span style={{ textTransform: "uppercase" }}>
                      {hierarchyData.parent.name}
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    padding: "8px 12px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                  }}
                >
                  <div style={{ display: "flex" }}>
                    <span style={{ fontWeight: 700, width: 100 }}>Date</span>
                    <span style={{ paddingRight: 8 }}>:</span>
                    <span>
                      {new Date()
                        .toLocaleDateString("en-GB")
                        .replace(/\//g, "-")}
                    </span>
                  </div>
                  <div style={{ display: "flex" }}>
                    <span style={{ fontWeight: 700, width: 100 }}>
                      Collector Rank
                    </span>
                    <span style={{ paddingRight: 8 }}>:</span>
                    <span>{hierarchyData.parent.rank}</span>
                  </div>
                </div>
              </div>
            )}

            {/* ── Single continuous table ── */}
            {hierarchyData?.children && hierarchyData.children.length > 0 && (
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  marginBottom: 20,
                }}
              >
                {/* Column headers */}
                <thead>
                  {/* Spacer for top margin on repeated pages during print */}
                  <tr className="hidden print:table-row h-5">
                    <td colSpan={3} style={{ border: "none", padding: 0 }}></td>
                  </tr>
                  <tr>
                    {["Collector Code", "Collector Name", "Rank"].map(
                      (header) => (
                        <th
                          key={header}
                          style={{
                            background: "#dbeafe",
                            color: "#1e3a5f",
                            padding: "10px 12px",
                            border: "1px solid #93c5fd",
                            fontSize: 11,
                            fontWeight: 700,
                            textAlign:
                              header === "Collector Code" ? "center" : "left",
                          }}
                        >
                          {header}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>

                <tbody>
                  {hierarchyData.children.map((childData, groupIdx) => (
                    <React.Fragment
                      key={`${childData.sponsor_code}-${groupIdx}`}
                    >
                      {/* Sponsor header row — three columns for alignment */}
                      <tr className="sponsor-header avoid-page-break">
                        <td
                          style={{
                            background: "#eff6ff",
                            color: "#1e3a5f",
                            padding: "10px 12px",
                            fontSize: 10,
                            fontWeight: 700,
                            border: "1px solid #93c5fd",
                            textAlign: "center",
                          }}
                        >
                          Sponsor Code: {childData.sponsor_code}
                        </td>
                        <td
                          style={{
                            background: "#eff6ff",
                            color: "#1e3a5f",
                            padding: "10px 12px",
                            fontSize: 10,
                            fontWeight: 700,
                            border: "1px solid #93c5fd",
                          }}
                        >
                          Sponsor Name: {childData.sponsor_name}
                        </td>
                        <td
                          style={{
                            background: "#eff6ff",
                            color: "#1e3a5f",
                            padding: "10px 12px",
                            fontSize: 10,
                            fontWeight: 700,
                            border: "1px solid #93c5fd",
                            // textAlign: "center",
                          }}
                        >
                          {childData.sponsor_rank}
                        </td>
                      </tr>

                      {/* Member rows */}
                      {childData.members.map((member, idx) => (
                        <tr
                          key={member.agent_code}
                          className="avoid-page-break"
                          style={{
                            background: idx % 2 === 0 ? "#f8faff" : "#fff",
                          }}
                        >
                          <td
                            style={{
                              padding: "10px 12px",
                              border: "1px solid #93c5fd",
                              fontSize: 11,
                              textAlign: "center",
                              color: "#1e293b",
                            }}
                          >
                            {member.agent_code}
                          </td>
                          <td
                            style={{
                              padding: "10px 12px",
                              border: "1px solid #93c5fd",
                              fontSize: 11,
                              color: "#1e293b",
                            }}
                          >
                            {member.name}
                          </td>
                          <td
                            style={{
                              padding: "10px 12px",
                              border: "1px solid #93c5fd",
                              fontSize: 11,
                              color: "#1e293b",
                            }}
                          >
                            {member.rank}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            )}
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

export default MembershipReceipt;
