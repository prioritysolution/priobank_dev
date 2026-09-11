"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Button } from "@/src/components/ui/button";
import { Loader2, Printer, X } from "lucide-react";
import getCookieData from "@/src/utils/getCookieData";

interface PreviewReportProps {
  openDialog: boolean;
  setOpenDialog: (open: boolean) => void;
  achievementData?: any;
}

const formatCurrency = (amount: string | number | null | undefined) => {
  const value = Number(amount) || 0;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

const formatPercentage = (value: string | number | null | undefined) => {
  const number = Number(value) || 0;
  return `${number.toFixed(2)}%`;
};

const getSelfBusinessAmount = (row: any) =>
  row?.Self_Business_Amount ??
  row?.Self_Business ??
  row?.Self_Amount ??
  row?.Business_Self ??
  0;

const getTeamBusinessAmount = (row: any) =>
  row?.Team_Business_Amount ??
  row?.Team_Business ??
  row?.Team_Amount ??
  row?.Business_Team ??
  0;

const getTotalBusinessAmount = (row: any) => {
  const total = Number(row?.Business_Amount);
  if (
    !Number.isNaN(total) &&
    row?.Business_Amount !== null &&
    row?.Business_Amount !== undefined
  ) {
    return total;
  }
  return (
    Number(getSelfBusinessAmount(row) || 0) +
    Number(getTeamBusinessAmount(row) || 0)
  );
};

const PreviewReport = ({
  openDialog,
  setOpenDialog,
  achievementData,
}: PreviewReportProps) => {
  const [orgName, setOrgName] = useState<string>("");
  const [orgAddress, setOrgAddress] = useState<string>("");
  const [orgEmail, setOrgEmail] = useState<string>("");
  const [isPrinting, setIsPrinting] = useState(false);
  const [printError, setPrintError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrgName(getCookieData<string | null>("PriOrgName") ?? "");
      setOrgAddress(getCookieData<string | null>("PriOrgAdd") ?? "");
      setOrgEmail(getCookieData<string | null>("PriOrgMail") ?? "");
    }
  }, []);

  const overview = achievementData?.overview ?? {};
  const agents = Array.isArray(achievementData?.agents)
    ? [...achievementData.agents].sort(
        (a: any, b: any) =>
          getTotalBusinessAmount(b) - getTotalBusinessAmount(a),
      )
    : [];

  const isEligible = Number(overview?.Is_Eligible) === 1;
  const maxLegPercentage = Math.min(
    Math.max(Number(overview?.Max_Leg_Percentage) || 0, 0),
    100,
  );
  const otherLegPercentage = Math.min(
    Math.max(Number(overview?.Other_Legs_Percentage) || 0, 0),
    100,
  );

  const handlePrint = async () => {
    if (!achievementData || isPrinting) return;

    setIsPrinting(true);
    setPrintError(null);

    try {
      const { generateAchievementPDF } = await import(
        "@/src/utils/generateChunkedPDF"
      );

      await generateAchievementPDF({
        achievementData,
        orgName,
        orgAddress,
        orgEmail,
        fromDate: achievementData?.from_date ?? "",
        toDate: achievementData?.to_date ?? "",
        title: `Achievement_Details_${
          overview?.Agent_Code || achievementData?.agent_code || "Branch"
        }`,
      });
    } catch (error) {
      console.error("Achievement PDF generation failed:", error);
      setPrintError("Unable to generate the report. Please try again.");
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <Dialog open={openDialog} onOpenChange={setOpenDialog}>
      <DialogContent className="flex w-full max-w-[95vw] flex-col gap-0 overflow-hidden rounded-xl border-0 p-0 shadow-2xl sm:max-w-xl md:max-w-3xl lg:max-w-4xl max-h-[92vh] p-3">
        <DialogHeader className="shrink-0 border-b bg-white px-5 py-3">
          <DialogTitle className="flex items-center gap-2 text-base font-semibold text-slate-800">
            <span className="inline-block h-4 w-2 rounded bg-blue-600" />
            Preview — Achievement Details Report
            {agents.length > 0 && (
              <span className="ml-2 text-xs font-normal text-slate-400">
                {agents.length.toLocaleString()} agents
              </span>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto bg-gray-100 px-4 py-3">
          {/* A4 preview size matches the existing report preview */}
          <div
            style={{
              background: "#fff",
              width: "100%",
              maxWidth: 794,
              minHeight: 1123,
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
                <div style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>
                  {orgAddress}
                </div>
                <div style={{ fontSize: 13, color: "#64748b" }}>
                  Email: {orgEmail}
                </div>
              </div>
            </div>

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
              Achievement Details Report (
              {achievementData?.from_date || "—"} to{" "}
              {achievementData?.to_date || "—"})
            </div>

            {/* Summary */}
            <div
              style={{
                border: "1px solid #cbd5e1",
                borderRadius: 6,
                overflow: "hidden",
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                }}
              >
                <div style={{ padding: "8px 10px", borderBottom: "1px solid #cbd5e1", borderRight: "1px solid #cbd5e1" }}>
                  <div style={{ fontSize: 10, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>
                    Agent / Overview
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#1e3a5f", marginTop: 3 }}>
                    {overview?.Name || "Branch Overview"}
                  </div>
                  <div style={{ fontSize: 10, color: "#64748b", marginTop: 2, fontFamily: "monospace" }}>
                    {overview?.Agent_Code ||
                      achievementData?.agent_code ||
                      "ALL AGENTS"}
                  </div>
                </div>

                <div
                  style={{
                    padding: "8px 10px",
                    borderBottom: "1px solid #cbd5e1",
                    background: isEligible ? "#ecfdf5" : "#fef2f2",
                  }}
                >
                  <div style={{ fontSize: 10, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>
                    Eligibility Status
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 800,
                      color: isEligible ? "#047857" : "#b91c1c",
                      marginTop: 3,
                    }}
                  >
                    {isEligible ? "ELIGIBLE" : "NOT ELIGIBLE"}
                  </div>
                  <div style={{ fontSize: 10, color: "#64748b", marginTop: 2 }}>
                    Max Leg: {formatPercentage(overview?.Max_Leg_Percentage)}
                  </div>
                </div>

                <div style={{ padding: "8px 10px", borderRight: "1px solid #cbd5e1" }}>
                  <div style={{ fontSize: 10, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>
                    Total Group Volume
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#0f172a", marginTop: 3 }}>
                    {formatCurrency(overview?.Total_Group_Volume)}
                  </div>
                </div>

                <div style={{ padding: "8px 10px" }}>
                  <div style={{ fontSize: 10, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>
                    Max Leg Volume
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#0f172a", marginTop: 3 }}>
                    {formatCurrency(overview?.Max_Leg_Volume)}
                  </div>
                </div>
              </div>
            </div>

            {/* 60/40 section */}
            <div
              style={{
                border: "1px solid #cbd5e1",
                borderRadius: 6,
                padding: "12px 14px",
                marginBottom: 12,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#1e3a5f" }}>
                    60-40 Volume Breakdown
                  </div>
                  <div style={{ fontSize: 10, color: "#64748b", marginTop: 2 }}>
                    Maximum single leg must not exceed 60% of total group volume.
                  </div>
                </div>

                <div
                  style={{
                    minWidth: 90,
                    padding: "5px 8px",
                    borderRadius: 4,
                    border: `1px solid ${isEligible ? "#86efac" : "#fca5a5"}`,
                    background: isEligible ? "#ecfdf5" : "#fef2f2",
                    color: isEligible ? "#047857" : "#b91c1c",
                    fontSize: 9,
                    fontWeight: 800,
                    textAlign: "center",
                  }}
                >
                  {isEligible ? "WITHIN LIMIT" : "ABOVE LIMIT"}
                </div>
              </div>

              <div style={{ position: "relative", marginTop: 28 }}>
                <div
                  style={{
                    position: "absolute",
                    left: "60%",
                    top: -18,
                    bottom: -5,
                    borderLeft: "2px dashed #334155",
                    zIndex: 2,
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: "60%",
                    top: -25,
                    transform: "translateX(-50%)",
                    fontSize: 8,
                    fontWeight: 800,
                    color: "#475569",
                    whiteSpace: "nowrap",
                  }}
                >
                  60% Limit
                </div>

                <div
                  style={{
                    display: "flex",
                    height: 24,
                    width: "100%",
                    overflow: "hidden",
                    borderRadius: 99,
                    background: "#f1f5f9",
                  }}
                >
                  <div
                    style={{
                      width: `${maxLegPercentage}%`,
                      background: isEligible ? "#2563eb" : "#dc2626",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 9,
                      fontWeight: 800,
                    }}
                  >
                    {maxLegPercentage >= 7 ? formatPercentage(maxLegPercentage) : ""}
                  </div>

                  <div
                    style={{
                      width: `${otherLegPercentage}%`,
                      background: "#059669",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 9,
                      fontWeight: 800,
                    }}
                  >
                    {otherLegPercentage >= 7 ? formatPercentage(otherLegPercentage) : ""}
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginTop: 5,
                    fontSize: 9,
                    color: "#475569",
                  }}
                >
                  <span>Max Leg: {formatPercentage(overview?.Max_Leg_Percentage)}</span>
                  <span>Other Legs: {formatPercentage(overview?.Other_Legs_Percentage)}</span>
                </div>
              </div>
            </div>

            {/* Agent table */}
            <div>
              <div style={{ marginBottom: 6 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#1e3a5f" }}>
                  {achievementData?.agent_code ? "Downline Agents" : "Branch Agents"}
                </div>
                <div style={{ fontSize: 10, color: "#64748b", marginTop: 2 }}>
                  Total agents: {agents.length}
                </div>
              </div>

              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  tableLayout: "fixed",
                }}
              >
                <thead>
                  <tr>
                    <th
                      rowSpan={2}
                      style={{
                        width: "7%",
                        background: "#f8fafc",
                        color: "#1e3a5f",
                        padding: "6px 8px",
                        border: "1px solid #cbd5e1",
                        fontSize: 10,
                        fontWeight: 800,
                        textAlign: "left",
                        verticalAlign: "middle",
                      }}
                    >
                      Sl.
                    </th>
                    <th
                      rowSpan={2}
                      style={{
                        width: "24%",
                        background: "#f8fafc",
                        color: "#1e3a5f",
                        padding: "6px 8px",
                        border: "1px solid #cbd5e1",
                        fontSize: 10,
                        fontWeight: 800,
                        textAlign: "left",
                        verticalAlign: "middle",
                      }}
                    >
                      Agent Name
                    </th>
                    <th
                      rowSpan={2}
                      style={{
                        width: "14%",
                        background: "#f8fafc",
                        color: "#1e3a5f",
                        padding: "6px 8px",
                        border: "1px solid #cbd5e1",
                        fontSize: 10,
                        fontWeight: 800,
                        textAlign: "left",
                        verticalAlign: "middle",
                      }}
                    >
                      Agent Code
                    </th>
                    <th
                      colSpan={2}
                      style={{
                        width: "28%",
                        background: "#f8fafc",
                        color: "#1e3a5f",
                        padding: "6px 8px",
                        border: "1px solid #cbd5e1",
                        fontSize: 10,
                        fontWeight: 800,
                        textAlign: "center",
                      }}
                    >
                      Business Amount
                    </th>
                    <th
                      rowSpan={2}
                      style={{
                        width: "13%",
                        background: "#f8fafc",
                        color: "#1e3a5f",
                        padding: "6px 8px",
                        border: "1px solid #cbd5e1",
                        fontSize: 10,
                        fontWeight: 800,
                        textAlign: "right",
                        verticalAlign: "middle",
                      }}
                    >
                      Contribution
                    </th>
                    <th
                      rowSpan={2}
                      style={{
                        width: "14%",
                        background: "#f8fafc",
                        color: "#1e3a5f",
                        padding: "6px 8px",
                        border: "1px solid #cbd5e1",
                        fontSize: 10,
                        fontWeight: 800,
                        textAlign: "left",
                        verticalAlign: "middle",
                      }}
                    >
                      Status
                    </th>
                  </tr>
                  <tr>
                    <th
                      style={{
                        background: "#f8fafc",
                        color: "#64748b",
                        padding: "4px 8px",
                        border: "1px solid #cbd5e1",
                        fontSize: 9,
                        fontWeight: 700,
                        textAlign: "right",
                      }}
                    >
                      Self
                    </th>
                    <th
                      style={{
                        background: "#f8fafc",
                        color: "#64748b",
                        padding: "4px 8px",
                        border: "1px solid #cbd5e1",
                        fontSize: 9,
                        fontWeight: 700,
                        textAlign: "right",
                      }}
                    >
                      Team
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {agents.length > 0 ? (
                    agents.map((row: any, index: number) => {
                      const isTop = Number(row?.Is_Top_Performer) === 1;
                      const fill = index % 2 === 0 ? "#f8faff" : "#fff";

                      return (
                        <tr key={row?.Assoc_Id ?? index}>
                          <td style={{ padding: "5px 8px", border: "1px solid #cbd5e1", fontSize: 10, color: "#334155", background: fill }}>
                            {index + 1}
                          </td>
                          <td style={{ padding: "5px 8px", border: "1px solid #cbd5e1", fontSize: 10, color: "#334155", fontWeight: 600, background: fill }}>
                            {row?.Name || "—"}
                            {isTop ? " • Top Performer" : ""}
                          </td>
                          <td style={{ padding: "5px 8px", border: "1px solid #cbd5e1", fontSize: 10, color: "#334155", fontFamily: "monospace", background: fill }}>
                            {row?.Agent_Code || "—"}
                          </td>
                          <td style={{ padding: "5px 8px", border: "1px solid #cbd5e1", fontSize: 10, color: "#334155", textAlign: "right", fontFamily: "monospace", background: fill }}>
                            {formatCurrency(getSelfBusinessAmount(row))}
                          </td>
                          <td style={{ padding: "5px 8px", border: "1px solid #cbd5e1", fontSize: 10, color: "#334155", textAlign: "right", fontFamily: "monospace", background: fill }}>
                            {formatCurrency(getTeamBusinessAmount(row))}
                          </td>
                          <td style={{ padding: "5px 8px", border: "1px solid #cbd5e1", fontSize: 10, color: "#334155", textAlign: "right", fontFamily: "monospace", background: fill }}>
                            {formatPercentage(row?.Share_Percentage)}
                          </td>
                          <td style={{ padding: "5px 8px", border: "1px solid #cbd5e1", fontSize: 10, color: isTop ? "#92400e" : "#334155", background: fill }}>
                            {isTop ? "Top" : "—"}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={7}
                        style={{
                          padding: "10px",
                          border: "1px solid #cbd5e1",
                          textAlign: "center",
                          color: "#94a3b8",
                          fontSize: 10,
                          fontStyle: "italic",
                        }}
                      >
                        No agents found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 16,
                paddingTop: 8,
                borderTop: "1px solid #e2e8f0",
                fontSize: 9,
                color: "#64748b",
              }}
            >
              <span>
                Report generated for:{" "}
                {overview?.Agent_Code ||
                  achievementData?.agent_code ||
                  "Branch Overview"}
              </span>
              <span>PrioBank</span>
            </div>
          </div>
        </div>

        {printError && (
          <div className="border-t bg-red-50 px-5 py-2.5 text-xs font-medium text-red-700">
            {printError}
          </div>
        )}

        <DialogFooter className="flex shrink-0 justify-end gap-2 border-t bg-white px-5 py-3">
          <Button
            variant="outline"
            onClick={() => setOpenDialog(false)}
            size="default"
            className="min-w-[100px] gap-1.5 border-gray-300 text-gray-700 hover:bg-gray-50"
            disabled={isPrinting}
          >
            <X className="h-4 w-4" />
            Cancel
          </Button>

          <Button
            onClick={handlePrint}
            size="default"
            className="min-w-[120px] gap-1.5 bg-blue-700 text-white hover:bg-blue-800"
            disabled={isPrinting || !achievementData}
          >
            {isPrinting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Printer className="h-4 w-4" />
            )}
            {isPrinting ? "Generating…" : "Print / Save PDF"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PreviewReport;