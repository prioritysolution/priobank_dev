"use client";

import React, {
  useEffect,
  useRef,
  useState,
  useMemo,
  useCallback,
} from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Button } from "@/src/components/ui/button";
import { Printer, X, Loader2 } from "lucide-react";
import { createPortal } from "react-dom";
import getCookieData from "@/src/utils/getCookieData";

// ── Props ─────────────────────────────────────────────────────────────────────
interface PreviewReportProps {
  openDialog: boolean;
  setOpenDialog: (open: boolean) => void;
  data?: any[];
  forMonth?: number | string;
  forYear?: number | string;
}

// ── Styles ────────────────────────────────────────────────────────────────────
const S = {
  cell: {
    padding: "6px 8px",
    border: "1px solid #cbd5e1",
    fontSize: 12,
    color: "#334155",
  } satisfies React.CSSProperties,
  cellRight: {
    padding: "6px 8px",
    border: "1px solid #cbd5e1",
    fontSize: 12,
    color: "#334155",
    textAlign: "right" as const,
    fontFamily: "monospace",
  } satisfies React.CSSProperties,
  th: {
    background: "#f8fafc",
    color: "#1e3a5f",
    padding: "6px 8px",
    border: "1px solid #cbd5e1",
    fontSize: 12,
    fontWeight: 700,
    textAlign: "left" as const,
  } satisfies React.CSSProperties,
  thRight: {
    background: "#f8fafc",
    color: "#1e3a5f",
    padding: "6px 8px",
    border: "1px solid #cbd5e1",
    fontSize: 12,
    fontWeight: 700,
    textAlign: "right" as const,
  } satisfies React.CSSProperties,
  rowEven: { background: "#f8faff" } satisfies React.CSSProperties,
  rowOdd: { background: "#fff" } satisfies React.CSSProperties,
  sectionLabel: {
    fontSize: 13,
    fontWeight: 800,
    color: "#1e3a5f",
    textTransform: "uppercase" as const,
    letterSpacing: "0.03em",
  } satisfies React.CSSProperties,
  table: { width: "100%", borderCollapse: "collapse" as const },
  emptyCell: {
    padding: "6px 8px",
    border: "1px solid #cbd5e1",
    fontSize: 12,
    color: "#94a3b8",
    textAlign: "center" as const,
    fontStyle: "italic" as const,
  } satisfies React.CSSProperties,
};

// ── Formatting helpers ────────────────────────────────────────────────────────
const formatCurrency = (amount: string | number | undefined | null): string => {
  if (amount === undefined || amount === null) return "₹0.00";
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return isNaN(num)
    ? "₹0.00"
    : `₹${num.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
};

const getMonthName = (month: number | string | undefined | null): string => {
  if (month === undefined || month === null) return "";
  const monthNum = typeof month === "string" ? parseInt(month, 10) : month;
  if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) {
    return typeof month === "string" ? month : "";
  }
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return months[monthNum - 1];
};

const getAgentBranch = (agent: any): string =>
  String(
    agent?.branch_name ??
      agent?.Branch_Name ??
      agent?.branch ??
      agent?.Branch ??
      "",
  ).trim();

// ── Agent Section ─────────────────────────────────────────────────────────────
const AgentSection = ({ agent }: { agent: any }) => {
  const branchName = getAgentBranch(agent);

  const grandTotal = useMemo(
    () =>
      agent.grand_total !== undefined
        ? Number(agent.grand_total)
        : Number(agent.self_business || 0) + Number(agent.team_business || 0),
    [agent.grand_total, agent.self_business, agent.team_business],
  );

  const selfCommissionSum = useMemo(
    () =>
      agent.self_business_summary?.reduce(
        (sum: number, item: any) => sum + (Number(item.commission) || 0),
        0,
      ) ?? 0,
    [agent.self_business_summary],
  );

  const teamCommissionSum = useMemo(
    () =>
      agent.team_business_summary?.reduce(
        (sum: number, item: any) => sum + (Number(item.commission) || 0),
        0,
      ) ?? 0,
    [agent.team_business_summary],
  );

  const totalCommissionSum = useMemo(
    () => selfCommissionSum + teamCommissionSum,
    [selfCommissionSum, teamCommissionSum],
  );

  const totalSelfSummaryAmount = useMemo(
    () =>
      agent.self_business_summary?.reduce(
        (sum: number, item: any) => sum + (Number(item.amount) || 0),
        0,
      ) ?? 0,
    [agent.self_business_summary],
  );

  const totalTeamSummaryAmount = useMemo(
    () =>
      agent.team_business_summary?.reduce(
        (sum: number, item: any) => sum + (Number(item.amount) || 0),
        0,
      ) ?? 0,
    [agent.team_business_summary],
  );

  return (
    <div
      className="avoid-page-break agent-section-wrapper"
      style={{ marginTop: 12, marginBottom: 16 }}
    >
      <div
        style={{
          border: "1px solid #cbd5e1",
          borderRadius: "8px",
          padding: "16px",
          background: "#ffffff",
          marginBottom: 12,
        }}
      >
        {/* Agent Header Banner */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 6,
            background: "#eff6ff",
            border: "1px solid #93c5fd",
            borderRadius: "6px",
            padding: "10px 12px",
            marginBottom: 12,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "4px 12px",
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 700, color: "#1e3a5f" }}>
              <span style={{ textTransform: "uppercase" }}>{agent.name}</span> (
              {agent.agent_code}) · {agent.rank}
            </div>
            {branchName && (
              <div style={{ fontSize: 12, color: "#1e293b" }}>
                <strong>Branch:</strong>{" "}
                <span style={{ textTransform: "uppercase" }}>{branchName}</span>
              </div>
            )}
          </div>
          <div style={{ height: "1px", background: "#bfdbfe" }} />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              fontSize: 12,
              color: "#1e293b",
              gap: "8px 16px",
            }}
          >
            <div>
              <strong>Self Business:</strong>{" "}
              <span style={{ fontFamily: "monospace" }}>
                {formatCurrency(agent.self_business)}
              </span>
            </div>
            <div>
              <strong>Team Business:</strong>{" "}
              <span style={{ fontFamily: "monospace" }}>
                {formatCurrency(agent.team_business)}
              </span>
            </div>
            <div>
              <strong>Grand Total:</strong>{" "}
              <span
                style={{
                  fontWeight: "bold",
                  color: "#059669",
                  fontFamily: "monospace",
                }}
              >
                {formatCurrency(grandTotal)}
              </span>
            </div>

            <div>
              <strong>Self Commission:</strong>{" "}
              <span style={{ fontFamily: "monospace" }}>
                {formatCurrency(agent.self_commission ?? selfCommissionSum)}
              </span>
            </div>
            <div>
              <strong>Team Commission:</strong>{" "}
              <span style={{ fontFamily: "monospace" }}>
                {formatCurrency(agent.team_commission ?? teamCommissionSum)}
              </span>
            </div>
            <div>
              <strong>Total Commission:</strong>{" "}
              <span
                style={{
                  fontWeight: "bold",
                  color: "#059669",
                  fontFamily: "monospace",
                }}
              >
                {formatCurrency(agent.total_commission ?? totalCommissionSum)}
              </span>
            </div>
          </div>
        </div>

        {/* Self Business Summary + Team Business Summary Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
            marginBottom: 12,
          }}
        >
          {/* Self Business Summary Table */}
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={S.sectionLabel}>Self Business Summary</div>
            <table style={S.table}>
              <thead>
                <tr className="print-spacer-row" style={{ display: "none" }}>
                  <th
                    colSpan={3}
                    style={{
                      border: "none",
                      padding: 0,
                      background: "transparent",
                    }}
                  />
                </tr>
                <tr>
                  <th style={S.th}>Plan Name</th>
                  <th style={S.thRight}>Amount</th>
                  <th style={S.thRight}>Commission</th>
                </tr>
              </thead>
              <tbody>
                {agent.self_business_summary &&
                agent.self_business_summary.length > 0 ? (
                  <>
                    {agent.self_business_summary.map(
                      (item: any, idx: number) => (
                        <tr
                          key={idx}
                          style={idx % 2 === 0 ? S.rowEven : S.rowOdd}
                        >
                          <td style={S.cell}>{item.plan_name}</td>
                          <td style={S.cellRight}>
                            {formatCurrency(item.amount)}
                          </td>
                          <td style={S.cellRight}>
                            {formatCurrency(item.commission)}
                          </td>
                        </tr>
                      ),
                    )}
                    {/* Totals row */}
                    <tr style={{ background: "#f8faff", fontWeight: "bold" }}>
                      <td
                        style={{
                          ...S.cell,
                          color: "#1e3a5f",
                          fontWeight: "bold",
                        }}
                      >
                        Total
                      </td>
                      <td
                        style={{
                          ...S.cellRight,
                          color: "#059669",
                          fontWeight: "bold",
                        }}
                      >
                        {formatCurrency(totalSelfSummaryAmount)}
                      </td>
                      <td
                        style={{
                          ...S.cellRight,
                          color: "#059669",
                          fontWeight: "bold",
                        }}
                      >
                        {formatCurrency(selfCommissionSum)}
                      </td>
                    </tr>
                  </>
                ) : (
                  <tr>
                    <td colSpan={3} style={S.emptyCell}>
                      No self business summary
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Team Business Summary Table */}
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={S.sectionLabel}>Team Business Summary</div>
            <table style={S.table}>
              <thead>
                <tr className="print-spacer-row" style={{ display: "none" }}>
                  <th
                    colSpan={3}
                    style={{
                      border: "none",
                      padding: 0,
                      background: "transparent",
                    }}
                  />
                </tr>
                <tr>
                  <th style={S.th}>Plan Name</th>
                  <th style={S.thRight}>Amount</th>
                  <th style={S.thRight}>Commission</th>
                </tr>
              </thead>
              <tbody>
                {agent.team_business_summary &&
                agent.team_business_summary.length > 0 ? (
                  <>
                    {agent.team_business_summary.map(
                      (item: any, idx: number) => (
                        <tr
                          key={idx}
                          style={idx % 2 === 0 ? S.rowEven : S.rowOdd}
                        >
                          <td style={S.cell}>{item.plan_name}</td>
                          <td style={S.cellRight}>
                            {formatCurrency(item.amount)}
                          </td>
                          <td style={S.cellRight}>
                            {formatCurrency(item.commission)}
                          </td>
                        </tr>
                      ),
                    )}
                    {/* Totals row */}
                    <tr style={{ background: "#f8faff", fontWeight: "bold" }}>
                      <td
                        style={{
                          ...S.cell,
                          color: "#1e3a5f",
                          fontWeight: "bold",
                        }}
                      >
                        Total
                      </td>
                      <td
                        style={{
                          ...S.cellRight,
                          color: "#059669",
                          fontWeight: "bold",
                        }}
                      >
                        {formatCurrency(totalTeamSummaryAmount)}
                      </td>
                      <td
                        style={{
                          ...S.cellRight,
                          color: "#059669",
                          fontWeight: "bold",
                        }}
                      >
                        {formatCurrency(teamCommissionSum)}
                      </td>
                    </tr>
                  </>
                ) : (
                  <tr>
                    <td colSpan={3} style={S.emptyCell}>
                      No team business summary
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────
const PreviewReport = ({
  openDialog,
  setOpenDialog,
  data = [],
  forMonth,
  forYear,
}: PreviewReportProps) => {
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

  // ── PDF generation state ──
  const [isPrinting, setIsPrinting] = useState(false);
  const [printProgress, setPrintProgress] = useState(0);
  const [printError, setPrintError] = useState<string | null>(null);

  const handlePrint = useCallback(async () => {
    setIsPrinting(true);
    setPrintProgress(0);
    setPrintError(null);
    try {
      const { generatePayoutVoucherPDF } = await import(
        "@/src/utils/generateChunkedPDF"
      );
      const monthLabel = `${getMonthName(forMonth)} ${forYear || ""}`.trim();
      await generatePayoutVoucherPDF(data, {
        onProgress: setPrintProgress,
        title: "Collector_Payout_Report",
        orgName: orgName ?? "",
        orgAddress: orgAddress ?? "",
        orgEmail: orgEmail ?? "",
        baseTitle: `PAYOUT VOUCHER ${
          forMonth || forYear ? `(FOR THE MONTH - ${monthLabel})` : ""
        }`
          .trim()
          .toUpperCase(),
      });
    } catch (err) {
      console.error("PDF generation failed:", err);
      setPrintError("PDF generation failed. Please try again.");
    } finally {
      setIsPrinting(false);
    }
  }, [data, orgName, orgAddress, orgEmail, forMonth, forYear]);

  return (
    <>
      <Dialog open={openDialog}>
        <DialogContent
          showCloseButton={false}
          className="flex flex-col w-full max-w-[95vw] sm:max-w-xl md:max-w-3xl lg:max-w-4xl max-h-[92vh] p-0 gap-0 rounded-xl overflow-hidden shadow-2xl border-0"
        >
          {/* Dialog Header */}
          <DialogHeader className="px-5 py-3 border-b bg-white shrink-0">
            <DialogTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
              <span className="inline-block w-2 h-4 rounded bg-blue-600" />
              Preview — Collector Payout Business Report
            </DialogTitle>
          </DialogHeader>

          {/* Scrollable Preview Area */}
          <div className="print-scroll-wrapper flex-1 overflow-y-auto bg-gray-100 px-4 py-3">
            {/* A4 Shadow Preview */}
            <div
              className="receipt-wrapper print:receipt-wrapper"
              style={{
                background: "#fff",
                width: "100%",
                maxWidth: 794,
                margin: "0 auto",
                padding: "24px 32px",
                boxSizing: "border-box",
                position: "relative",
              }}
            >
              {/* Report Header */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 20,
                  paddingBottom: 15,
                  marginTop: 20,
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
                <div style={{ textAlign: "left" }}>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                      color: "#1e3a5f",
                      lineHeight: 1.2,
                      letterSpacing: "0.02em",
                      fontFamily: "Georgia, serif",
                    }}
                  >
                    {orgName}
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: "#64748b",
                      marginTop: 2,
                    }}
                  >
                    {orgAddress}
                  </div>
                  <div style={{ fontSize: 13, color: "#64748b" }}>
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
                  marginBottom: 12,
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
                  marginBottom: 14,
                }}
              >
                Payout Voucher{" "}
                {forMonth || forYear
                  ? `(For The month - ${`${getMonthName(forMonth)} ${forYear || ""}`.trim()})`
                  : "(For The month- )"}
              </div>

              {/* Agent Sections */}
              {data && data.length > 0 ? (
                data.map((agent: any, idx: number) => (
                  <AgentSection key={agent.assoc_id ?? idx} agent={agent} />
                ))
              ) : (
                <div className="text-center text-slate-400 py-12 italic">
                  No business details data available.
                </div>
              )}
            </div>
          </div>

          {/* Full-screen blocking overlay during PDF generation */}
          {isPrinting &&
            typeof document !== "undefined" &&
            createPortal(
              <div
                style={{
                  position: "fixed",
                  inset: 0,
                  zIndex: 9999,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "rgba(15, 23, 42, 0.75)",
                  backdropFilter: "blur(4px)",
                  WebkitBackdropFilter: "blur(4px)",
                }}
                onClick={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
              >
                <div
                  style={{
                    background: "#ffffff",
                    borderRadius: 16,
                    padding: "36px 48px",
                    boxShadow: "0 25px 60px rgba(0,0,0,0.35)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 20,
                    minWidth: 320,
                  }}
                >
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: "50%",
                      border: "5px solid #e2e8f0",
                      borderTopColor: "#2563eb",
                      animation: "pdf-spin 0.8s linear infinite",
                    }}
                  />
                  <style>{`@keyframes pdf-spin { to { transform: rotate(360deg); } }`}</style>
                  <div style={{ textAlign: "center" }}>
                    <p
                      style={{
                        fontSize: 16,
                        fontWeight: 700,
                        color: "#1e3a5f",
                        margin: 0,
                      }}
                    >
                      Generating PDF…
                    </p>
                    <p style={{ fontSize: 13, color: "#64748b", marginTop: 6 }}>
                      Please wait — do not close this window.
                    </p>
                  </div>
                  <div
                    style={{
                      width: "100%",
                      height: 8,
                      background: "#e2e8f0",
                      borderRadius: 99,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${printProgress}%`,
                        background: "#2563eb",
                        transition: "width 0.3s ease",
                      }}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: "#334155",
                    }}
                  >
                    {Math.round(printProgress)}%
                  </div>
                </div>
              </div>,
              document.body,
            )}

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
              onClick={handlePrint}
              disabled={isPrinting}
              size="default"
              className="gap-1.5 min-w-[120px] bg-blue-700 hover:bg-blue-800 text-white"
            >
              {isPrinting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Printer className="w-4 h-4" />
              )}
              {isPrinting ? "Printing..." : "Print / Save PDF"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PreviewReport;
