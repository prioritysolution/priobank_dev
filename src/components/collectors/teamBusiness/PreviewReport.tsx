// "use client";
// import React, {
//   useCallback,
//   useEffect,
//   useMemo,
//   useRef,
//   useState,
// } from "react";
// import {
//   Dialog,
//   DialogContent,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from "@/src/components/ui/dialog";
// import { Button } from "@/src/components/ui/button";
// import { createPortal } from "react-dom";
// import { Loader2, Printer, X } from "lucide-react";
// import getCookieData from "@/src/utils/getCookieData";
// import { flattenTree } from "@/src/utils/flattenTree";
// import type { AgentNode, FlatAgent } from "@/src/types/teamBusiness";

// // ─────────────────────────────────────────────────────────────────────────────
// // Hoisted style constants — defined once at module scope, never recreated.
// // ─────────────────────────────────────────────────────────────────────────────

// const S = {
//   cell: {
//     padding: "6px 8px",
//     border: "1px solid #cbd5e1",
//     fontSize: 12,
//     color: "#334155",
//   } satisfies React.CSSProperties,
//   cellRight: {
//     padding: "6px 8px",
//     border: "1px solid #cbd5e1",
//     fontSize: 12,
//     color: "#334155",
//     textAlign: "right" as const,
//     fontFamily: "monospace",
//   } satisfies React.CSSProperties,
//   cellMono: {
//     padding: "6px 8px",
//     border: "1px solid #cbd5e1",
//     fontSize: 12,
//     color: "#334155",
//     fontFamily: "monospace",
//   } satisfies React.CSSProperties,
//   th: {
//     background: "#f8fafc",
//     color: "#1e3a5f",
//     padding: "6px 8px",
//     border: "1px solid #cbd5e1",
//     fontSize: 12,
//     fontWeight: 700,
//     textAlign: "left" as const,
//   } satisfies React.CSSProperties,
//   thRight: {
//     background: "#f8fafc",
//     color: "#1e3a5f",
//     padding: "6px 8px",
//     border: "1px solid #cbd5e1",
//     fontSize: 12,
//     fontWeight: 700,
//     textAlign: "right" as const,
//   } satisfies React.CSSProperties,
//   rowEven: { background: "#f8faff" } satisfies React.CSSProperties,
//   rowOdd: { background: "#fff" } satisfies React.CSSProperties,
//   sectionLabel: {
//     fontSize: 13,
//     fontWeight: 800,
//     color: "#1e3a5f",
//     textTransform: "uppercase" as const,
//     letterSpacing: "0.03em",
//   } satisfies React.CSSProperties,
//   table: { width: "100%", borderCollapse: "collapse" as const },
//   emptyCell: {
//     padding: "6px 8px",
//     border: "1px solid #cbd5e1",
//     fontSize: 12,
//     color: "#94a3b8",
//     textAlign: "center" as const,
//     fontStyle: "italic" as const,
//   } satisfies React.CSSProperties,
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // Pure formatting helpers
// // ─────────────────────────────────────────────────────────────────────────────

// const formatCurrency = (amount: string | number | undefined | null): string => {
//   if (amount === undefined || amount === null) return "₹0.00";
//   const num = typeof amount === "string" ? parseFloat(amount) : amount;
//   return isNaN(num)
//     ? "₹0.00"
//     : `₹${num.toLocaleString("en-IN", {
//         minimumFractionDigits: 2,
//         maximumFractionDigits: 2,
//       })}`;
// };

// const formatDate = (dateStr: string | null | undefined): string => {
//   if (!dateStr) return "—";
//   try {
//     const date = new Date(dateStr);
//     if (isNaN(date.getTime())) return dateStr;
//     return `${String(date.getDate()).padStart(2, "0")}-${String(
//       date.getMonth() + 1,
//     ).padStart(2, "0")}-${date.getFullYear()}`;
//   } catch {
//     return dateStr;
//   }
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // Memoised per-agent section — only re-renders when this agent's own data
// // changes. The custom comparator checks the three numeric totals which are the
// // most likely values to change on a Redux update.
// // ─────────────────────────────────────────────────────────────────────────────

// const AgentSection = React.memo(
//   ({ agent }: { agent: FlatAgent }) => {
//     const grandTotal = useMemo(
//       () =>
//         agent.grand_total !== undefined
//           ? Number(agent.grand_total)
//           : Number(agent.self_business || 0) + Number(agent.team_business || 0),
//       [agent.grand_total, agent.self_business, agent.team_business],
//     );

//     const detailTotal = useMemo(
//       () =>
//         agent.business_details?.reduce(
//           (sum, item) => sum + (Number(item.amount) || 0),
//           0,
//         ) ?? 0,
//       [agent.business_details],
//     );

//     const selfCommissionSum = useMemo(
//       () =>
//         agent.self_business_summary?.reduce(
//           (sum, item) => sum + (Number(item.commission) || 0),
//           0,
//         ) ?? 0,
//       [agent.self_business_summary],
//     );

//     const teamCommissionSum = useMemo(
//       () =>
//         agent.team_business_summary?.reduce(
//           (sum, item) => sum + (Number(item.commission) || 0),
//           0,
//         ) ?? 0,
//       [agent.team_business_summary],
//     );

//     const totalCommissionSum = useMemo(
//       () => selfCommissionSum + teamCommissionSum,
//       [selfCommissionSum, teamCommissionSum],
//     );

//     const detailCommissionTotal = useMemo(
//       () =>
//         agent.business_details?.reduce(
//           (sum, item) => sum + (Number(item.commission) || 0),
//           0,
//         ) ?? 0,
//       [agent.business_details],
//     );

//     const totalSelfSummaryAmount = useMemo(
//       () =>
//         agent.self_business_summary?.reduce(
//           (sum, item) => sum + (Number(item.amount) || 0),
//           0,
//         ) ?? 0,
//       [agent.self_business_summary],
//     );

//     const totalTeamSummaryAmount = useMemo(
//       () =>
//         agent.team_business_summary?.reduce(
//           (sum, item) => sum + (Number(item.amount) || 0),
//           0,
//         ) ?? 0,
//       [agent.team_business_summary],
//     );

//     return (
//       <div
//         className="avoid-page-break agent-section-wrapper"
//         style={{ marginTop: 8 }}
//       >
//         <div
//           style={{
//             border: "1px solid #cbd5e1",
//             borderRadius: "8px",
//             padding: "16px",
//             background: "#ffffff",
//             marginBottom: 12,
//           }}
//         >
//           {/* Agent Header Banner */}
//           <div
//             style={{
//               display: "flex",
//               flexDirection: "column",
//               gap: 6,
//               background: "#eff6ff",
//               border: "1px solid #93c5fd",
//               borderRadius: "6px",
//               padding: "10px 12px",
//               marginBottom: 12,
//             }}
//           >
//             <div style={{ fontSize: 15, fontWeight: 700, color: "#1e3a5f" }}>
//               <span style={{ textTransform: "uppercase" }}>{agent.name}</span> (
//               {agent.agent_code}) · {agent.rank}
//             </div>
//             <div style={{ height: "1px", background: "#bfdbfe" }} />
//             <div
//               style={{
//                 display: "grid",
//                 gridTemplateColumns: "1fr 1fr 1fr",
//                 fontSize: 12,
//                 color: "#1e293b",
//                 gap: "8px 16px",
//               }}
//             >
//               <div>
//                 <strong>Self Business:</strong>{" "}
//                 <span style={{ fontFamily: "monospace" }}>
//                   {formatCurrency(agent.self_business)}
//                 </span>
//               </div>
//               <div>
//                 <strong>Team Business:</strong>{" "}
//                 <span style={{ fontFamily: "monospace" }}>
//                   {formatCurrency(agent.team_business)}
//                 </span>
//               </div>
//               <div>
//                 <strong>Grand Total:</strong>{" "}
//                 <span
//                   style={{
//                     fontWeight: "bold",
//                     color: "#059669",
//                     fontFamily: "monospace",
//                   }}
//                 >
//                   {formatCurrency(grandTotal)}
//                 </span>
//               </div>

//               <div>
//                 <strong>Self Commission:</strong>{" "}
//                 <span style={{ fontFamily: "monospace" }}>
//                   {formatCurrency(selfCommissionSum)}
//                 </span>
//               </div>
//               <div>
//                 <strong>Team Commission:</strong>{" "}
//                 <span style={{ fontFamily: "monospace" }}>
//                   {formatCurrency(teamCommissionSum)}
//                 </span>
//               </div>
//               <div>
//                 <strong>Total Commission:</strong>{" "}
//                 <span
//                   style={{
//                     fontWeight: "bold",
//                     color: "#059669",
//                     fontFamily: "monospace",
//                   }}
//                 >
//                   {formatCurrency(totalCommissionSum)}
//                 </span>
//               </div>
//             </div>
//           </div>

//           {/* Self Business Summary + Team Business Summary — side by side */}
//           <div
//             style={{
//               display: "grid",
//               gridTemplateColumns: "1fr 1fr",
//               gap: 12,
//               marginBottom: 12,
//             }}
//           >
//             {/* Self Business Summary */}
//             <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
//               <div style={S.sectionLabel}>Self Business Summary</div>
//               <table style={S.table}>
//                 <thead>
//                   <tr className="print-spacer-row" style={{ display: "none" }}>
//                     <th
//                       colSpan={3}
//                       style={{
//                         border: "none",
//                         padding: 0,
//                         background: "transparent",
//                       }}
//                     />
//                   </tr>
//                   <tr>
//                     <th style={S.th}>Plan Name</th>
//                     <th style={S.thRight}>Amount</th>
//                     <th style={S.thRight}>Commission</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {agent.self_business_summary &&
//                   agent.self_business_summary.length > 0 ? (
//                     <>
//                       {agent.self_business_summary.map((item, idx) => (
//                         <tr
//                           key={idx}
//                           style={idx % 2 === 0 ? S.rowEven : S.rowOdd}
//                         >
//                           <td style={S.cell}>{item.plan_name}</td>
//                           <td style={S.cellRight}>
//                             {formatCurrency(item.amount)}
//                           </td>
//                           <td style={S.cellRight}>
//                             {formatCurrency(item.commission)}
//                           </td>
//                         </tr>
//                       ))}
//                       {/* Totals row */}
//                       <tr style={{ background: "#f8faff", fontWeight: "bold" }}>
//                         <td
//                           style={{
//                             ...S.cell,
//                             color: "#1e3a5f",
//                             fontWeight: "bold",
//                           }}
//                         >
//                           Total
//                         </td>
//                         <td
//                           style={{
//                             ...S.cellRight,
//                             color: "#059669",
//                             fontWeight: "bold",
//                           }}
//                         >
//                           {formatCurrency(totalSelfSummaryAmount)}
//                         </td>
//                         <td
//                           style={{
//                             ...S.cellRight,
//                             color: "#059669",
//                             fontWeight: "bold",
//                           }}
//                         >
//                           {formatCurrency(selfCommissionSum)}
//                         </td>
//                       </tr>
//                     </>
//                   ) : (
//                     <tr>
//                       <td colSpan={3} style={S.emptyCell}>
//                         No self business summary
//                       </td>
//                     </tr>
//                   )}
//                 </tbody>
//               </table>
//             </div>

//             {/* Team Business Summary */}
//             <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
//               <div style={S.sectionLabel}>Team Business Summary</div>
//               <table style={S.table}>
//                 <thead>
//                   <tr className="print-spacer-row" style={{ display: "none" }}>
//                     <th
//                       colSpan={3}
//                       style={{
//                         border: "none",
//                         padding: 0,
//                         background: "transparent",
//                       }}
//                     />
//                   </tr>
//                   <tr>
//                     <th style={S.th}>Plan Name</th>
//                     <th style={S.thRight}>Amount</th>
//                     <th style={S.thRight}>Commission</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {agent.team_business_summary &&
//                   agent.team_business_summary.length > 0 ? (
//                     <>
//                       {agent.team_business_summary.map((item, idx) => (
//                         <tr
//                           key={idx}
//                           style={idx % 2 === 0 ? S.rowEven : S.rowOdd}
//                         >
//                           <td style={S.cell}>{item.plan_name}</td>
//                           <td style={S.cellRight}>
//                             {formatCurrency(item.amount)}
//                           </td>
//                           <td style={S.cellRight}>
//                             {formatCurrency(item.commission)}
//                           </td>
//                         </tr>
//                       ))}
//                       {/* Totals row */}
//                       <tr style={{ background: "#f8faff", fontWeight: "bold" }}>
//                         <td
//                           style={{
//                             ...S.cell,
//                             color: "#1e3a5f",
//                             fontWeight: "bold",
//                           }}
//                         >
//                           Total
//                         </td>
//                         <td
//                           style={{
//                             ...S.cellRight,
//                             color: "#059669",
//                             fontWeight: "bold",
//                           }}
//                         >
//                           {formatCurrency(totalTeamSummaryAmount)}
//                         </td>
//                         <td
//                           style={{
//                             ...S.cellRight,
//                             color: "#059669",
//                             fontWeight: "bold",
//                           }}
//                         >
//                           {formatCurrency(teamCommissionSum)}
//                         </td>
//                       </tr>
//                     </>
//                   ) : (
//                     <tr>
//                       <td colSpan={3} style={S.emptyCell}>
//                         No team business summary
//                       </td>
//                     </tr>
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>

//           {/* Self Business Details */}
//           <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
//             <div style={S.sectionLabel}>Self Business Details</div>
//             <table style={S.table}>
//               <thead>
//                 <tr className="print-spacer-row" style={{ display: "none" }}>
//                   <th
//                     colSpan={6}
//                     style={{
//                       border: "none",
//                       padding: 0,
//                       background: "transparent",
//                     }}
//                   />
//                 </tr>
//                 <tr>
//                   {(
//                     [
//                       "Plan Name",
//                       "Trans. Date",
//                       "Policy No",
//                       "Member Name",
//                       "Amount",
//                       "Commission",
//                     ] as const
//                   ).map((header) => (
//                     <th
//                       key={header}
//                       style={
//                         header === "Amount" || header === "Commission"
//                           ? S.thRight
//                           : S.th
//                       }
//                     >
//                       {header}
//                     </th>
//                   ))}
//                 </tr>
//               </thead>
//               <tbody>
//                 {agent.business_details && agent.business_details.length > 0 ? (
//                   <>
//                     {agent.business_details.map((item, idx) => (
//                       <tr
//                         key={idx}
//                         style={idx % 2 === 0 ? S.rowEven : S.rowOdd}
//                       >
//                         <td style={S.cell}>{item.plan_name}</td>
//                         <td style={S.cell}>{formatDate(item.trans_date)}</td>
//                         <td style={S.cellMono}>{item.policy_no}</td>
//                         <td
//                           style={{
//                             ...S.cell,
//                             textTransform: "uppercase",
//                           }}
//                         >
//                           {item.member_name}
//                         </td>
//                         <td style={S.cellRight}>
//                           {formatCurrency(item.amount)}
//                         </td>
//                         <td style={S.cellRight}>
//                           {formatCurrency(item.commission)}
//                         </td>
//                       </tr>
//                     ))}
//                     {/* Totals row */}
//                     <tr style={{ background: "#f8faff", fontWeight: "bold" }}>
//                       <td
//                         colSpan={4}
//                         style={{
//                           ...S.cell,
//                           color: "#1e3a5f",
//                           fontWeight: "bold",
//                         }}
//                       >
//                         Total
//                       </td>
//                       <td
//                         style={{
//                           ...S.cellRight,
//                           color: "#059669",
//                           fontWeight: "bold",
//                         }}
//                       >
//                         {formatCurrency(detailTotal)}
//                       </td>
//                       <td
//                         style={{
//                           ...S.cellRight,
//                           color: "#059669",
//                           fontWeight: "bold",
//                         }}
//                       >
//                         {formatCurrency(detailCommissionTotal)}
//                       </td>
//                     </tr>
//                   </>
//                 ) : (
//                   <tr>
//                     <td colSpan={6} style={S.emptyCell}>
//                       No self business details
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       </div>
//     );
//   },
//   // Custom comparator — skip re-render unless identity or business figures change
//   (prev, next) =>
//     prev.agent.assoc_id === next.agent.assoc_id &&
//     prev.agent.self_business === next.agent.self_business &&
//     prev.agent.team_business === next.agent.team_business &&
//     prev.agent.grand_total === next.agent.grand_total &&
//     prev.agent.business_details === next.agent.business_details &&
//     prev.agent.self_business_summary === next.agent.self_business_summary &&
//     prev.agent.team_business_summary === next.agent.team_business_summary,
// );
// AgentSection.displayName = "AgentSection";

// // ─────────────────────────────────────────────────────────────────────────────
// // Virtual scroll wrapper
// // Uses a simple IntersectionObserver-based approach so we don't need a new
// // library install. Each agent section is wrapped in a sentinel div; once it
// // enters the viewport it is rendered. Off-screen sections show a placeholder
// // of the same estimated height so the scroll bar stays accurate.
// // ─────────────────────────────────────────────────────────────────────────────

// const LazyAgentSection = React.memo(({ agent }: { agent: FlatAgent }) => {
//   const ref = useRef<HTMLDivElement>(null);
//   const [visible, setVisible] = useState(false);

//   useEffect(() => {
//     const el = ref.current;
//     if (!el) return;
//     // Already visible path (e.g. first ~5 agents)
//     const rect = el.getBoundingClientRect();
//     if (rect.top < window.innerHeight + 400) {
//       setVisible(true);
//       return;
//     }
//     const obs = new IntersectionObserver(
//       ([entry]) => {
//         if (entry.isIntersecting) {
//           setVisible(true);
//           obs.disconnect();
//         }
//       },
//       { rootMargin: "400px" }, // pre-load 400 px before entering viewport
//     );
//     obs.observe(el);
//     return () => obs.disconnect();
//   }, []);

//   // Estimate placeholder height to keep scroll accurate
//   const estimatedHeight = useMemo(() => {
//     const summaryRows = Math.max(
//       agent.self_business_summary?.length ?? 0,
//       agent.team_business_summary?.length ?? 0,
//       1,
//     );
//     const detailRows = agent.business_details?.length ?? 0;
//     return 120 + summaryRows * 26 + detailRows * 26;
//   }, [agent]);

//   return (
//     <div ref={ref}>
//       {visible ? (
//         <AgentSection agent={agent} />
//       ) : (
//         <div
//           style={{
//             height: estimatedHeight,
//             background: "#f8fafc",
//             borderRadius: 8,
//             border: "1px solid #e2e8f0",
//             marginBottom: 12,
//             marginTop: 8,
//           }}
//         />
//       )}
//     </div>
//   );
// });
// LazyAgentSection.displayName = "LazyAgentSection";

// // ─────────────────────────────────────────────────────────────────────────────
// // PDF print styles (unchanged from original)
// // ─────────────────────────────────────────────────────────────────────────────

// const PRINT_PAGE_STYLE = `
//   @page {
//     margin: 20mm 10mm !important;
//     size: A4;
//   }
//   @media print {
//     body {
//       margin: 0;
//       padding: 0;
//       -webkit-print-color-adjust: exact;
//       print-color-adjust: exact;
//     }
//     .print-spacer-row {
//       display: table-row !important;
//       height: 10mm !important;
//       background: white !important;
//     }
//     .print-spacer-row th {
//       border: none !important;
//       padding: 0 !important;
//       height: 10mm !important;
//       background: white !important;
//     }
//     .print\\:w-full { width: 100% !important; max-width: 100% !important; }
//     .print\\:h-auto { height: auto !important; min-height: auto !important; }
//     .print\\:m-0 { margin: 0 !important; }
//     .print\\:p-2 { padding: 8px !important; }
//     .print\\:shadow-none { box-shadow: none !important; }
//     .print\\:border-2 { border-width: 1px !important; }
//     .page-break-before { page-break-before: always !important; }
//     .page-break-after { page-break-after: always !important; }
//     .avoid-page-break { page-break-inside: avoid !important; }
//     .agent-section-wrapper {
//       page-break-inside: avoid !important;
//       margin-top: 0 !important;
//       padding-top: 3mm !important;
//     }
//     table { page-break-inside: auto !important; }
//     tr { page-break-inside: avoid !important; page-break-after: auto !important; }
//     td { page-break-inside: avoid !important; }
//     thead { display: table-header-group !important; }
//     tfoot { display: table-footer-group !important; }
//     .sponsor-header { page-break-after: avoid !important; }
//     .receipt-wrapper {
//       margin: 0 auto !important;
//       padding: 8mm !important;
//       box-shadow: none !important;
//       border-radius: 0 !important;
//       width: 100% !important;
//       max-width: 100% !important;
//     }
//     .report-footer {
//       page-break-inside: avoid !important;
//       margin-top: 20px !important;
//     }
//     .print-footer {
//       display: none;
//       position: fixed;
//       bottom: 0mm;
//       left: 0;
//       right: 0;
//       height: 10mm;
//       font-size: 10px;
//       color: #64748b;
//       border-top: 1px solid #e2e8f0;
//       padding: 5px 10mm;
//       flex-direction: row;
//       justify-content: space-between;
//       align-items: center;
//       background: white;
//       width: 100%;
//     }
//     @media print {
//       body { counter-reset: page; }
//       .print-footer { display: flex !important; }
//       .page-number:after { counter-increment: page; content: counter(page); }
//     }
//   }
// `;

// // ─────────────────────────────────────────────────────────────────────────────
// // Props
// // ─────────────────────────────────────────────────────────────────────────────

// interface PreviewReportProps {
//   openDialog: boolean;
//   setOpenDialog: (open: boolean) => void;
//   data?: AgentNode | null;
//   fromDate: string;
//   toDate: string;
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // PreviewReport — main component
// // ─────────────────────────────────────────────────────────────────────────────

// const PreviewReport = ({
//   openDialog,
//   setOpenDialog,
//   data,
//   fromDate,
//   toDate,
// }: PreviewReportProps) => {
//   // Org details from cookies (client-side only)
//   const [orgName, setOrgName] = useState<string | null>(null);
//   const [orgAddress, setOrgAddress] = useState<string | null>(null);
//   const [orgEmail, setOrgEmail] = useState<string | null>(null);

//   useEffect(() => {
//     if (typeof window !== "undefined") {
//       setOrgName(getCookieData<string | null>("PriOrgName"));
//       setOrgAddress(getCookieData<string | null>("PriOrgAdd"));
//       setOrgEmail(getCookieData<string | null>("PriOrgMail"));
//     }
//   }, []);

//   // ── Flatten tree — memoised, only recalculates when data reference changes ──
//   const flatAgents = useMemo(() => flattenTree(data), [data]);

//   // ── PDF generation state ──
//   const [isPrinting, setIsPrinting] = useState(false);
//   const [printProgress, setPrintProgress] = useState(0);
//   const [printError, setPrintError] = useState<string | null>(null);

//   // ── All paths use pure jsPDF (no canvas, no OOM) ──────────────────────────
//   const handlePrint = useCallback(async () => {
//     setIsPrinting(true);
//     setPrintProgress(0);
//     setPrintError(null);
//     try {
//       const { generatePDF } = await import("@/src/utils/generateChunkedPDF");
//       await generatePDF(flatAgents, {
//         onProgress: setPrintProgress,
//         title: "Collector_Team_Business_Report",
//         orgName: orgName ?? "",
//         orgAddress: orgAddress ?? "",
//         orgEmail: orgEmail ?? "",
//         fromDate: fromDate,
//         toDate: toDate,
//       });
//     } catch (err) {
//       console.error("PDF generation failed:", err);
//       setPrintError("PDF generation failed. Please try again.");
//     } finally {
//       setIsPrinting(false);
//     }
//   }, [flatAgents, orgName, orgAddress, orgEmail]);

//   return (
//     <Dialog open={openDialog} onOpenChange={setOpenDialog}>
//       <DialogContent className="flex flex-col w-full max-w-[95vw] sm:max-w-xl md:max-w-3xl lg:max-w-4xl max-h-[92vh] p-0 gap-0 rounded-xl overflow-hidden shadow-2xl border-0">
//         {/* Dialog Header */}
//         <DialogHeader className="px-5 py-3 border-b bg-white shrink-0">
//           <DialogTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
//             <span className="inline-block w-2 h-4 rounded bg-blue-600" />
//             Preview — Collector Team Business Report
//             {flatAgents.length > 0 && (
//               <span className="ml-2 text-xs font-normal text-slate-400">
//                 {flatAgents.length.toLocaleString()} agents
//               </span>
//             )}
//           </DialogTitle>
//         </DialogHeader>

//         {/* ── Scrollable Preview Area ── */}
//         <div className="print-scroll-wrapper flex-1 overflow-y-auto bg-gray-100 px-4 py-3">
//           {/* A4 Shadow Preview */}
//           <div
//             style={{
//               background: "#fff",
//               width: "100%",
//               maxWidth: 794,
//               margin: "0 auto",
//               padding: "24px 32px",
//               boxSizing: "border-box",
//               position: "relative",
//             }}
//           >
//             {/* Report Header */}
//             <div
//               style={{
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 gap: 20,
//                 paddingBottom: 15,
//               }}
//             >
//               <div
//                 style={{
//                   flexShrink: 0,
//                   border: "1.5px solid #93c5fd",
//                   borderRadius: "50%",
//                   padding: 6,
//                   background: "#ffffff",
//                   display: "flex",
//                   alignItems: "center",
//                   justifyContent: "center",
//                 }}
//               >
//                 <img
//                   src="/logo2.jpeg"
//                   alt="Company Logo"
//                   style={{
//                     width: "60px",
//                     height: "60px",
//                     borderRadius: "50%",
//                     objectFit: "cover",
//                     objectPosition: "center",
//                   }}
//                 />
//               </div>
//               <div style={{ textAlign: "left" }}>
//                 <div
//                   style={{
//                     fontSize: 18,
//                     fontWeight: 800,
//                     color: "#1e3a5f",
//                     lineHeight: 1.2,
//                     letterSpacing: "0.02em",
//                     fontFamily: "Georgia, serif",
//                   }}
//                 >
//                   {orgName}
//                 </div>
//                 <div style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>
//                   {orgAddress}
//                 </div>
//                 <div style={{ fontSize: 13, color: "#64748b" }}>
//                   Email: {orgEmail}
//                 </div>
//               </div>
//             </div>

//             {/* Dividers */}
//             <div
//               style={{
//                 height: 3,
//                 background: "#1e3a5f",
//                 borderRadius: 2,
//                 marginBottom: 1,
//               }}
//             />
//             <div
//               style={{
//                 height: 1,
//                 background: "#93c5fd",
//                 borderRadius: 1,
//                 marginBottom: 12,
//               }}
//             />

//             {/* Title */}
//             <div
//               style={{
//                 textAlign: "center",
//                 fontSize: 12,
//                 fontWeight: 800,
//                 color: "#1e3a5f",
//                 letterSpacing: "0.15em",
//                 textTransform: "uppercase",
//                 marginBottom: 14,
//               }}
//             >
//               Collector Team Business Report ({` ${fromDate} to ${toDate}`})
//             </div>

//             {/* ── Agent Sections — lazy-rendered via IntersectionObserver ── */}
//             {flatAgents.map((agent) => (
//               <LazyAgentSection key={agent.assoc_id} agent={agent} />
//             ))}
//           </div>
//         </div>

//         {/* ── Full-screen blocking overlay during PDF generation ── */}
//         {isPrinting &&
//           typeof document !== "undefined" &&
//           createPortal(
//             <div
//               style={{
//                 position: "fixed",
//                 inset: 0,
//                 zIndex: 9999,
//                 display: "flex",
//                 flexDirection: "column",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 background: "rgba(15, 23, 42, 0.75)",
//                 backdropFilter: "blur(4px)",
//                 WebkitBackdropFilter: "blur(4px)",
//               }}
//               // Swallow all pointer events so nothing underneath can be clicked
//               onClick={(e) => e.stopPropagation()}
//               onMouseDown={(e) => e.stopPropagation()}
//               onKeyDown={(e) => e.stopPropagation()}
//             >
//               {/* Card */}
//               <div
//                 style={{
//                   background: "#ffffff",
//                   borderRadius: 16,
//                   padding: "36px 48px",
//                   boxShadow: "0 25px 60px rgba(0,0,0,0.35)",
//                   display: "flex",
//                   flexDirection: "column",
//                   alignItems: "center",
//                   gap: 20,
//                   minWidth: 320,
//                 }}
//               >
//                 {/* Spinner */}
//                 <div
//                   style={{
//                     width: 56,
//                     height: 56,
//                     borderRadius: "50%",
//                     border: "5px solid #e2e8f0",
//                     borderTopColor: "#2563eb",
//                     animation: "pdf-spin 0.8s linear infinite",
//                   }}
//                 />
//                 <style>{`@keyframes pdf-spin { to { transform: rotate(360deg); } }`}</style>

//                 {/* Label */}
//                 <div style={{ textAlign: "center" }}>
//                   <p
//                     style={{
//                       fontSize: 16,
//                       fontWeight: 700,
//                       color: "#1e3a5f",
//                       margin: 0,
//                     }}
//                   >
//                     Generating PDF…
//                   </p>
//                   <p style={{ fontSize: 13, color: "#64748b", marginTop: 6 }}>
//                     Please wait — do not close this window.
//                   </p>
//                 </div>

//                 {/* Progress bar */}
//                 <div
//                   style={{
//                     width: "100%",
//                     height: 8,
//                     background: "#e2e8f0",
//                     borderRadius: 99,
//                     overflow: "hidden",
//                   }}
//                 >
//                   <div
//                     style={{
//                       height: "100%",
//                       width: `${printProgress}%`,
//                       background: "linear-gradient(90deg, #2563eb, #7c3aed)",
//                       borderRadius: 99,
//                       transition: "width 0.3s ease",
//                     }}
//                   />
//                 </div>

//                 {/* Percent */}
//                 <p
//                   style={{
//                     fontSize: 22,
//                     fontWeight: 800,
//                     color: "#2563eb",
//                     margin: 0,
//                   }}
//                 >
//                   {printProgress}%
//                 </p>

//                 <p style={{ fontSize: 11, color: "#94a3b8", margin: 0 }}>
//                   {flatAgents.length.toLocaleString()} agents · processing…
//                 </p>
//               </div>
//             </div>,
//             document.body,
//           )}

//         {/* ── Error toast (shown after overlay closes) ── */}
//         {printError && (
//           <div
//             style={{
//               position: "absolute",
//               bottom: 80,
//               left: "50%",
//               transform: "translateX(-50%)",
//               background: "#fee2e2",
//               color: "#991b1b",
//               padding: "10px 18px",
//               borderRadius: 8,
//               fontSize: 13,
//               fontWeight: 600,
//               border: "1px solid #fca5a5",
//               zIndex: 10,
//             }}
//           >
//             {printError}
//           </div>
//         )}

//         {/* ── Footer ── */}
//         <DialogFooter className="px-5 py-3 mb-2 border-t bg-white shrink-0 flex gap-2 justify-end">
//           {/* Progress indicator for large dataset PDF */}
//           {isPrinting && (
//             <div className="flex items-center gap-2 mr-auto text-sm text-slate-500">
//               <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
//               <span>
//                 Generating PDF…{" "}
//                 <span className="font-semibold text-blue-700">
//                   {printProgress}%
//                 </span>
//               </span>
//             </div>
//           )}
//           <Button
//             variant="outline"
//             onClick={() => setOpenDialog(false)}
//             size="default"
//             className="gap-1.5 min-w-[100px] border-gray-300 text-gray-700 hover:bg-gray-50"
//             disabled={isPrinting}
//           >
//             <X className="w-4 h-4" />
//             Cancel
//           </Button>
//           <Button
//             onClick={handlePrint}
//             size="default"
//             className="gap-1.5 min-w-[120px] bg-blue-700 hover:bg-blue-800 text-white"
//             disabled={isPrinting}
//           >
//             {isPrinting ? (
//               <Loader2 className="w-4 h-4 animate-spin" />
//             ) : (
//               <Printer className="w-4 h-4" />
//             )}
//             {isPrinting ? "Generating…" : "Print / Save PDF"}
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default PreviewReport;


"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Button } from "@/src/components/ui/button";
import { createPortal } from "react-dom";
import { Loader2, Printer, X } from "lucide-react";
import getCookieData from "@/src/utils/getCookieData";
import { flattenTree } from "@/src/utils/flattenTree";
import type { AgentNode, FlatAgent } from "@/src/types/teamBusiness";

// ─────────────────────────────────────────────────────────────────────────────
// Hoisted style constants — defined once at module scope, never recreated.
// ─────────────────────────────────────────────────────────────────────────────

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
  cellMono: {
    padding: "6px 8px",
    border: "1px solid #cbd5e1",
    fontSize: 12,
    color: "#334155",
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

// ─────────────────────────────────────────────────────────────────────────────
// Pure formatting helpers
// ─────────────────────────────────────────────────────────────────────────────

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

const formatDate = (dateStr: string | null | undefined): string => {
  if (!dateStr) return "—";
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return `${String(date.getDate()).padStart(2, "0")}-${String(
      date.getMonth() + 1,
    ).padStart(2, "0")}-${date.getFullYear()}`;
  } catch {
    return dateStr;
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Memoised per-agent section — only re-renders when this agent's own data
// changes. The custom comparator checks the three numeric totals which are the
// most likely values to change on a Redux update.
// ─────────────────────────────────────────────────────────────────────────────


// ─────────────────────────────────────────────────────────────────────────────
// New / Renewal data helpers
// Supports both the current API shape and the richer business-detail shape.
// ─────────────────────────────────────────────────────────────────────────────

const asRows = (value: any): any[] =>
  Array.isArray(value) ? value : [];

const readRows = (
  agent: any,
  directKeys: string[],
  nestedKeys: string[] = [],
): any[] => {
  for (const key of directKeys) {
    const value = agent?.[key];
    if (Array.isArray(value)) return value;
  }

  const businessSummaries = agent?.business_summaries ?? {};
  const businessDetails = agent?.business_details;

  for (const key of nestedKeys) {
    const value = businessSummaries?.[key];
    if (Array.isArray(value)) return value;

    if (
      businessDetails &&
      !Array.isArray(businessDetails) &&
      Array.isArray(businessDetails?.[key])
    ) {
      return businessDetails[key];
    }
  }

  return [];
};

const getReportBusinessData = (agent: any) => ({
  totalSelfSummary: readRows(
    agent,
    ["self_business_summary", "total_self_summary"],
    ["total_self_summary"],
  ),
  totalTeamSummary: readRows(
    agent,
    ["team_business_summary", "total_team_summary"],
    ["total_team_summary"],
  ),

  newSelfSummary: readRows(
    agent,
    [
      "new_self_business_summary",
      "new_self_summary",
      "newSelfBusinessSummary",
    ],
    ["new_self_summary"],
  ),
  newTeamSummary: readRows(
    agent,
    [
      "new_team_business_summary",
      "new_team_summary",
      "newTeamBusinessSummary",
    ],
    ["new_team_summary"],
  ),

  renewalSelfSummary: readRows(
    agent,
    [
      "renewal_self_business_summary",
      "renewal_self_summary",
      "renewalSelfBusinessSummary",
    ],
    ["renewal_self_summary"],
  ),
  renewalTeamSummary: readRows(
    agent,
    [
      "renewal_team_business_summary",
      "renewal_team_summary",
      "renewalTeamBusinessSummary",
    ],
    ["renewal_team_summary"],
  ),

  totalDetails: readRows(
    agent,
    ["business_details", "total_business_details"],
    ["total_business"],
  ),
  newBusiness: readRows(
    agent,
    [
      "new_business",
      "new_business_details",
      "newBusiness",
      "newBusinessDetails",
    ],
    ["new_business", "new_business_details"],
  ),
  renewalBusiness: readRows(
    agent,
    [
      "renewal_business",
      "renewal_business_details",
      "renewalBusiness",
      "renewalBusinessDetails",
    ],
    ["renewal_business", "renewal_business_details"],
  ),
});

const sumReportAmount = (rows: any[]): number =>
  rows.reduce(
    (sum, item) =>
      sum +
      (Number(item?.amount ?? item?.Amount ?? 0) || 0),
    0,
  );

const sumReportCommission = (rows: any[]): number =>
  rows.reduce(
    (sum, item) =>
      sum +
      (Number(item?.commission ?? item?.Commission ?? 0) || 0),
    0,
  );

const reportPlanName = (item: any): string =>
  String(item?.plan_name ?? item?.Plan_Name ?? "—");

const reportAmount = (item: any): number =>
  Number(item?.amount ?? item?.Amount ?? 0) || 0;

const reportCommission = (item: any): number =>
  Number(item?.commission ?? item?.Commission ?? 0) || 0;

const reportDate = (item: any): string =>
  item?.trans_date ?? item?.Trans_Date ?? "";

const reportPolicy = (item: any): string =>
  String(item?.policy_no ?? item?.Policy_No ?? "—");

const reportMember = (item: any): string =>
  String(item?.member_name ?? item?.Member_Name ?? "—");

const AgentSection = React.memo(
  ({
    agent,
    fullDetails = false,
  }: {
    agent: FlatAgent;
    fullDetails?: boolean;
  }) => {
    const report = getReportBusinessData(agent);

    const totalSelfSummaryAmount = sumReportAmount(
      report.totalSelfSummary,
    );
    const totalTeamSummaryAmount = sumReportAmount(
      report.totalTeamSummary,
    );

    const totalSelfCommission = sumReportCommission(
      report.totalSelfSummary,
    );
    const totalTeamCommission = sumReportCommission(
      report.totalTeamSummary,
    );

    const newSelfAmount = sumReportAmount(report.newSelfSummary);
    const newTeamAmount = sumReportAmount(report.newTeamSummary);
    const newSelfCommission = sumReportCommission(report.newSelfSummary);
    const newTeamCommission = sumReportCommission(report.newTeamSummary);

    const renewalSelfAmount = sumReportAmount(
      report.renewalSelfSummary,
    );
    const renewalTeamAmount = sumReportAmount(
      report.renewalTeamSummary,
    );
    const renewalSelfCommission = sumReportCommission(
      report.renewalSelfSummary,
    );
    const renewalTeamCommission = sumReportCommission(
      report.renewalTeamSummary,
    );

    const totalDetails = report.totalDetails;
    const totalDetailsAmount = sumReportAmount(totalDetails);
    const totalDetailsCommission = sumReportCommission(totalDetails);

    const newBusinessAmount = sumReportAmount(report.newBusiness);
    const newBusinessCommission = sumReportCommission(report.newBusiness);

    const renewalBusinessAmount = sumReportAmount(
      report.renewalBusiness,
    );
    const renewalBusinessCommission = sumReportCommission(
      report.renewalBusiness,
    );

    const grandTotal =
      agent.grand_total !== undefined
        ? Number(agent.grand_total)
        : Number(agent.self_business || 0) +
          Number(agent.team_business || 0);

    const renderSummaryTable = (
      title: string,
      rows: any[],
      totalAmount: number,
      totalCommission: number,
    ) => (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        <div style={S.sectionLabel}>{title}</div>

        <table style={S.table}>
          <thead>
            <tr>
              <th style={S.th}>Plan Name</th>
              <th style={S.thRight}>Amount</th>
              <th style={S.thRight}>Commission</th>
            </tr>
          </thead>

          <tbody>
            {rows.length > 0 ? (
              <>
                {rows.map((item, idx) => (
                  <tr
                    key={`${title}-${idx}`}
                    style={
                      idx % 2 === 0
                        ? S.rowEven
                        : S.rowOdd
                    }
                  >
                    <td style={S.cell}>
                      {reportPlanName(item)}
                    </td>

                    <td style={S.cellRight}>
                      {formatCurrency(reportAmount(item))}
                    </td>

                    <td style={S.cellRight}>
                      {formatCurrency(
                        reportCommission(item),
                      )}
                    </td>
                  </tr>
                ))}

                <tr
                  style={{
                    background: "#f8faff",
                    fontWeight: "bold",
                  }}
                >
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
                    {formatCurrency(totalAmount)}
                  </td>

                  <td
                    style={{
                      ...S.cellRight,
                      color: "#059669",
                      fontWeight: "bold",
                    }}
                  >
                    {formatCurrency(totalCommission)}
                  </td>
                </tr>
              </>
            ) : (
              <tr>
                <td
                  colSpan={3}
                  style={S.emptyCell}
                >
                  No data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );

    const renderDetailsTable = (
      title: string,
      rows: any[],
    ) => {
      const totalAmount = sumReportAmount(rows);
      const totalCommission =
        sumReportCommission(rows);

      return (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 4,
            marginTop: 12,
          }}
        >
          <div style={S.sectionLabel}>{title}</div>

          <table style={S.table}>
            <thead>
              <tr>
                {(
                  [
                    "Plan Name",
                    "Trans. Date",
                    "Policy No",
                    "Member Name",
                    "Amount",
                    "Commission",
                  ] as const
                ).map((header) => (
                  <th
                    key={header}
                    style={
                      header === "Amount" ||
                      header === "Commission"
                        ? S.thRight
                        : S.th
                    }
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {rows.length > 0 ? (
                <>
                  {rows.map((item, idx) => (
                    <tr
                      key={`${title}-${idx}`}
                      style={
                        idx % 2 === 0
                          ? S.rowEven
                          : S.rowOdd
                      }
                    >
                      <td style={S.cell}>
                        {reportPlanName(item)}
                      </td>

                      <td style={S.cell}>
                        {formatDate(
                          reportDate(item),
                        )}
                      </td>

                      <td style={S.cellMono}>
                        {reportPolicy(item)}
                      </td>

                      <td
                        style={{
                          ...S.cell,
                          textTransform: "uppercase",
                        }}
                      >
                        {reportMember(item)}
                      </td>

                      <td style={S.cellRight}>
                        {formatCurrency(
                          reportAmount(item),
                        )}
                      </td>

                      <td style={S.cellRight}>
                        {formatCurrency(
                          reportCommission(item),
                        )}
                      </td>
                    </tr>
                  ))}

                  <tr
                    style={{
                      background: "#f8faff",
                      fontWeight: "bold",
                    }}
                  >
                    <td
                      colSpan={4}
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
                      {formatCurrency(totalAmount)}
                    </td>

                    <td
                      style={{
                        ...S.cellRight,
                        color: "#059669",
                        fontWeight: "bold",
                      }}
                    >
                      {formatCurrency(
                        totalCommission,
                      )}
                    </td>
                  </tr>
                </>
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    style={S.emptyCell}
                  >
                    No data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      );
    };

    return (
      <div
        className="avoid-page-break agent-section-wrapper"
        style={{ marginTop: 8 }}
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
          {/* Agent Header */}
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
                fontSize: 15,
                fontWeight: 700,
                color: "#1e3a5f",
              }}
            >
              <span style={{ textTransform: "uppercase" }}>
                {agent.name}
              </span>{" "}
              ({agent.agent_code}) · {agent.rank}
            </div>

            <div
              style={{
                height: "1px",
                background: "#bfdbfe",
              }}
            />

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(3, 1fr)",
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
                <strong>Total Business:</strong>{" "}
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
                  {formatCurrency(
                    totalSelfCommission,
                  )}
                </span>
              </div>

              <div>
                <strong>Team Commission:</strong>{" "}
                <span style={{ fontFamily: "monospace" }}>
                  {formatCurrency(
                    totalTeamCommission,
                  )}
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
                  {formatCurrency(
                    totalSelfCommission +
                      totalTeamCommission,
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Total */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              marginBottom: 12,
            }}
          >
            {renderSummaryTable(
              "Total Self Business Summary",
              report.totalSelfSummary,
              totalSelfSummaryAmount,
              totalSelfCommission,
            )}

            {renderSummaryTable(
              "Total Team Business Summary",
              report.totalTeamSummary,
              totalTeamSummaryAmount,
              totalTeamCommission,
            )}
          </div>

          {fullDetails && (
            <>
          {/* NEW BUSINESS */}
          <div
            style={{
              border: "1px solid #bfdbfe",
              borderRadius: 6,
              padding: "10px",
              background: "#f8fbff",
              marginBottom: 12,
            }}
          >
            <div
              style={{
                fontSize: 13,
                fontWeight: 800,
                color: "#1e3a5f",
                marginBottom: 8,
              }}
            >
              NEW BUSINESS
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 12,
              }}
            >
              {renderSummaryTable(
                "New Self Business Summary",
                report.newSelfSummary,
                newSelfAmount,
                newSelfCommission,
              )}

              {renderSummaryTable(
                "New Team Business Summary",
                report.newTeamSummary,
                newTeamAmount,
                newTeamCommission,
              )}
            </div>

            {renderDetailsTable(
              "New Business Details",
              report.newBusiness,
            )}
          </div>

          {/* RENEWAL BUSINESS */}
          <div
            style={{
              border: "1px solid #a7f3d0",
              borderRadius: 6,
              padding: "10px",
              background: "#f7fffb",
              marginBottom: 12,
            }}
          >
            <div
              style={{
                fontSize: 13,
                fontWeight: 800,
                color: "#065f46",
                marginBottom: 8,
              }}
            >
              RENEWAL BUSINESS
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 12,
              }}
            >
              {renderSummaryTable(
                "Renewal Self Business Summary",
                report.renewalSelfSummary,
                renewalSelfAmount,
                renewalSelfCommission,
              )}

              {renderSummaryTable(
                "Renewal Team Business Summary",
                report.renewalTeamSummary,
                renewalTeamAmount,
                renewalTeamCommission,
              )}
            </div>

            {renderDetailsTable(
              "Renewal Business Details",
              report.renewalBusiness,
            )}
          </div>

            </>
          )}

          {/* Legacy / total details only when no categorized details exist */}
          {report.totalDetails.length > 0 &&
            report.newBusiness.length === 0 &&
            report.renewalBusiness.length === 0 && (
              <div style={{ marginTop: 12 }}>
                {renderDetailsTable(
                  "Business Details",
                  report.totalDetails,
                )}
              </div>
            )}
        </div>
      </div>
    );
  },
  (prev, next) =>
    prev.fullDetails === next.fullDetails &&
    prev.agent.assoc_id === next.agent.assoc_id &&
    prev.agent.self_business ===
      next.agent.self_business &&
    prev.agent.team_business ===
      next.agent.team_business &&
    prev.agent.grand_total ===
      next.agent.grand_total &&
    prev.agent.business_details ===
      next.agent.business_details &&
    prev.agent.self_business_summary ===
      next.agent.self_business_summary &&
    prev.agent.team_business_summary ===
      next.agent.team_business_summary &&
    (prev.agent as any).new_business ===
      (next.agent as any).new_business &&
    (prev.agent as any).renewal_business ===
      (next.agent as any).renewal_business &&
    (prev.agent as any).new_business_details ===
      (next.agent as any).new_business_details &&
    (prev.agent as any).renewal_business_details ===
      (next.agent as any).renewal_business_details,
);
AgentSection.displayName = "AgentSection";

const LazyAgentSection = React.memo(({ agent }: { agent: FlatAgent }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Already visible path (e.g. first ~5 agents)
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + 400) {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: "400px" }, // pre-load 400 px before entering viewport
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Estimate placeholder height to keep scroll accurate
  const estimatedHeight = useMemo(() => {
    const report = getReportBusinessData(agent);

    const summaryRows = Math.max(
      report.totalSelfSummary.length,
      report.totalTeamSummary.length,
      report.newSelfSummary.length,
      report.newTeamSummary.length,
      report.renewalSelfSummary.length,
      report.renewalTeamSummary.length,
      1,
    );

    const detailRows =
      report.totalDetails.length +
      report.newBusiness.length +
      report.renewalBusiness.length;

    return 260 + summaryRows * 26 + detailRows * 26;
  }, [agent]);

  return (
    <div ref={ref}>
      {visible ? (
        <AgentSection agent={agent} />
      ) : (
        <div
          style={{
            height: estimatedHeight,
            background: "#f8fafc",
            borderRadius: 8,
            border: "1px solid #e2e8f0",
            marginBottom: 12,
            marginTop: 8,
          }}
        />
      )}
    </div>
  );
});
LazyAgentSection.displayName = "LazyAgentSection";

// ─────────────────────────────────────────────────────────────────────────────
// PDF print styles (unchanged from original)
// ─────────────────────────────────────────────────────────────────────────────

const PRINT_PAGE_STYLE = `
  @page {
    margin: 20mm 10mm !important;
    size: A4;
  }
  @media print {
    body {
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .print-spacer-row {
      display: table-row !important;
      height: 10mm !important;
      background: white !important;
    }
    .print-spacer-row th {
      border: none !important;
      padding: 0 !important;
      height: 10mm !important;
      background: white !important;
    }
    .print\\:w-full { width: 100% !important; max-width: 100% !important; }
    .print\\:h-auto { height: auto !important; min-height: auto !important; }
    .print\\:m-0 { margin: 0 !important; }
    .print\\:p-2 { padding: 8px !important; }
    .print\\:shadow-none { box-shadow: none !important; }
    .print\\:border-2 { border-width: 1px !important; }
    .page-break-before { page-break-before: always !important; }
    .page-break-after { page-break-after: always !important; }
    .avoid-page-break { page-break-inside: avoid !important; }
    .agent-section-wrapper {
      page-break-inside: avoid !important;
      margin-top: 0 !important;
      padding-top: 3mm !important;
    }
    table { page-break-inside: auto !important; }
    tr { page-break-inside: avoid !important; page-break-after: auto !important; }
    td { page-break-inside: avoid !important; }
    thead { display: table-header-group !important; }
    tfoot { display: table-footer-group !important; }
    .sponsor-header { page-break-after: avoid !important; }
    .receipt-wrapper {
      margin: 0 auto !important;
      padding: 8mm !important;
      box-shadow: none !important;
      border-radius: 0 !important;
      width: 100% !important;
      max-width: 100% !important;
    }
    .report-footer {
      page-break-inside: avoid !important;
      margin-top: 20px !important;
    }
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
      body { counter-reset: page; }
      .print-footer { display: flex !important; }
      .page-number:after { counter-increment: page; content: counter(page); }
    }
  }
`;

// ─────────────────────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────────────────────

interface PreviewReportProps {
  openDialog: boolean;
  setOpenDialog: (open: boolean) => void;
  data?: AgentNode | null;
  fromDate: string;
  toDate: string;
  mainPersonBusinessData?: any;
}

// ─────────────────────────────────────────────────────────────────────────────
// PreviewReport — main component
// ─────────────────────────────────────────────────────────────────────────────

const PreviewReport = ({
  openDialog,
  setOpenDialog,
  data,
  fromDate,
  toDate,
  mainPersonBusinessData,
}: PreviewReportProps) => {
  // Org details from cookies (client-side only)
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

  // ── Flatten tree — memoised, only recalculates when data reference changes ──
  const flatAgents = useMemo(() => flattenTree(data), [data]);

  const mainPersonAgent = useMemo(() => {
    if (!mainPersonBusinessData && !data) return null;

    console.log("mainPersonBusinessData:", mainPersonBusinessData);

    const selected =
      mainPersonBusinessData?.selected_agent ??
      mainPersonBusinessData?.agent ??
      {};

    const fallback: Partial<FlatAgent> = data ?? {};

    const totalSummary =
      mainPersonBusinessData?.total_summary ?? {};

    return {
      ...fallback,
      ...mainPersonBusinessData,
      ...selected,
      name:
        selected?.name ??
        selected?.Name ??
        mainPersonBusinessData?.name ??
        mainPersonBusinessData?.Name ??
        fallback?.name ??
        "Main Member",
      agent_code:
        selected?.agent_code ??
        selected?.Agent_Code ??
        mainPersonBusinessData?.agent_code ??
        mainPersonBusinessData?.Agent_Code ??
        fallback?.agent_code ??
        "—",
      rank:
        selected?.rank ??
        selected?.Rank ??
        mainPersonBusinessData?.rank ??
        mainPersonBusinessData?.Rank ??
        fallback?.rank ??
        "—",
      self_business:
        totalSummary?.Self_Business ??
        selected?.self_business ??
        mainPersonBusinessData?.self_business ??
        fallback?.self_business ??
        0,
      team_business:
        totalSummary?.Total_Team_Business ??
        selected?.team_business ??
        mainPersonBusinessData?.team_business ??
        fallback?.team_business ??
        0,
      grand_total:
        totalSummary?.Total_Business ??
        selected?.grand_total ??
        mainPersonBusinessData?.grand_total ??
        fallback?.grand_total ??
        0,
      business_summaries:
        mainPersonBusinessData?.business_summaries ??
        selected?.business_summaries ??
        {},
      business_details:
        mainPersonBusinessData?.business_details ??
        selected?.business_details ??
        {},
    } as FlatAgent;
  }, [data, mainPersonBusinessData]);

  const mainAgentCode = useMemo(
    () =>
      String(
        mainPersonAgent?.agent_code ?? "",
      ),
    [mainPersonAgent],
  );

  const teamAgents = useMemo(
    () =>
      flatAgents.filter(
        (agent: any) =>
          String(agent?.agent_code ?? "") !== mainAgentCode,
      ),
    [flatAgents, mainAgentCode],
  );


  // ── PDF generation state ──
  const [isPrinting, setIsPrinting] = useState(false);
  const [printProgress, setPrintProgress] = useState(0);
  const [printError, setPrintError] = useState<string | null>(null);

  // ── All paths use pure jsPDF (no canvas, no OOM) ──────────────────────────
  const handlePrint = useCallback(async () => {
    setIsPrinting(true);
    setPrintProgress(0);
    setPrintError(null);
    try {
      const {
        generateTeamBusinessWithMainPersonPDF,
      } = await import("@/src/utils/generateChunkedPDF");

      await generateTeamBusinessWithMainPersonPDF({
        mainPersonBusinessData,
        mainPersonAgent,
        teamAgents,
        onProgress: setPrintProgress,
        title: "Collector_Team_Business_Report",
        orgName: orgName ?? "",
        orgAddress: orgAddress ?? "",
        orgEmail: orgEmail ?? "",
        fromDate,
        toDate,
      });
    } catch (err) {
      console.error("PDF generation failed:", err);
      setPrintError("PDF generation failed. Please try again.");
    } finally {
      setIsPrinting(false);
    }
  }, [
    mainPersonBusinessData,
    mainPersonAgent,
    teamAgents,
    orgName,
    orgAddress,
    orgEmail,
    fromDate,
    toDate,
  ]);

  return (
    <Dialog open={openDialog} onOpenChange={setOpenDialog}>
      <DialogContent className="flex flex-col w-full max-w-[95vw] sm:max-w-xl md:max-w-3xl lg:max-w-4xl max-h-[92vh] p-0 gap-0 rounded-xl overflow-hidden shadow-2xl border-0">
        {/* Dialog Header */}
        <DialogHeader className="px-5 py-3 border-b bg-white shrink-0">
          <DialogTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <span className="inline-block w-2 h-4 rounded bg-blue-600" />
            Preview — Collector Team Business Report
            {(teamAgents.length > 0 || mainPersonAgent) && (
              <span className="ml-2 text-xs font-normal text-slate-400">
                {(teamAgents.length + (mainPersonAgent ? 1 : 0)).toLocaleString()} agents
              </span>
            )}
          </DialogTitle>
        </DialogHeader>

        {/* ── Scrollable Preview Area ── */}
        <div className="print-scroll-wrapper flex-1 overflow-y-auto bg-gray-100 px-4 py-3">
          {/* A4 Shadow Preview */}
          <div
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
              Collector Team Business Report ({` ${fromDate} to ${toDate}`})
            </div>

            {/* ── Main member: FULL New + Renewal details ── */}
            {mainPersonAgent && (
              <div style={{ marginBottom: 16 }}>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    color: "#1e3a5f",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    marginBottom: 6,
                  }}
                >
                  Main Member — Full Business Details
                </div>

                <AgentSection
                  agent={mainPersonAgent}
                  fullDetails
                />
              </div>
            )}

            {/* ── Team members: normal/standard details ── */}
            {teamAgents.map((agent) => (
              <LazyAgentSection
                key={agent.assoc_id}
                agent={agent}
              />
            ))}
          </div>
        </div>

        {/* ── Full-screen blocking overlay during PDF generation ── */}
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
              // Swallow all pointer events so nothing underneath can be clicked
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
            >
              {/* Card */}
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
                {/* Spinner */}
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

                {/* Label */}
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

                {/* Progress bar */}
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
                      background: "linear-gradient(90deg, #2563eb, #7c3aed)",
                      borderRadius: 99,
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>

                {/* Percent */}
                <p
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: "#2563eb",
                    margin: 0,
                  }}
                >
                  {printProgress}%
                </p>

                <p style={{ fontSize: 11, color: "#94a3b8", margin: 0 }}>
                  {(teamAgents.length + (mainPersonAgent ? 1 : 0)).toLocaleString()} agents · processing…
                </p>
              </div>
            </div>,
            document.body,
          )}

        {/* ── Error toast (shown after overlay closes) ── */}
        {printError && (
          <div
            style={{
              position: "absolute",
              bottom: 80,
              left: "50%",
              transform: "translateX(-50%)",
              background: "#fee2e2",
              color: "#991b1b",
              padding: "10px 18px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              border: "1px solid #fca5a5",
              zIndex: 10,
            }}
          >
            {printError}
          </div>
        )}

        {/* ── Footer ── */}
        <DialogFooter className="px-5 py-3 mb-2 border-t bg-white shrink-0 flex gap-2 justify-end">
          {/* Progress indicator for large dataset PDF */}
          {isPrinting && (
            <div className="flex items-center gap-2 mr-auto text-sm text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              <span>
                Generating PDF…{" "}
                <span className="font-semibold text-blue-700">
                  {printProgress}%
                </span>
              </span>
            </div>
          )}
          <Button
            variant="outline"
            onClick={() => setOpenDialog(false)}
            size="default"
            className="gap-1.5 min-w-[100px] border-gray-300 text-gray-700 hover:bg-gray-50"
            disabled={isPrinting}
          >
            <X className="w-4 h-4" />
            Cancel
          </Button>
          <Button
            onClick={handlePrint}
            size="default"
            className="gap-1.5 min-w-[120px] bg-blue-700 hover:bg-blue-800 text-white"
            disabled={isPrinting}
          >
            {isPrinting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Printer className="w-4 h-4" />
            )}
            {isPrinting ? "Generating…" : "Print / Save PDF"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PreviewReport;