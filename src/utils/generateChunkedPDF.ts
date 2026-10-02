// /**
//  * generatePDF.ts
//  *
//  * Pure jsPDF text-based PDF generator — NO html2canvas, NO canvas bitmaps.
//  * Memory usage is O(1) regardless of agent count because we write text
//  * directly to the PDF vector format, page by page.
//  *
//  * Uses the `jspdf` package already installed in the project.
//  */

// import type { FlatAgent } from "@/src/types/teamBusiness";

// // ─────────────────────────────────────────────────────────────────────────────
// // Formatting helpers (pure functions, no DOM)
// // ─────────────────────────────────────────────────────────────────────────────

// function fmt(v: string | number | undefined | null): string {
//   if (v === undefined || v === null) return "Rs.0.00";
//   const n = typeof v === "string" ? parseFloat(v) : v;
//   if (isNaN(n)) return "Rs.0.00";
//   // Use Rs. prefix — rupee symbol may not render in all jsPDF font sets
//   return `Rs.${n.toLocaleString("en-IN", {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   })}`;
// }

// function fmtDate(d: string | null | undefined): string {
//   if (!d) return "-";
//   try {
//     const dt = new Date(d);
//     if (isNaN(dt.getTime())) return d;
//     return `${String(dt.getDate()).padStart(2, "0")}-${String(
//       dt.getMonth() + 1,
//     ).padStart(2, "0")}-${dt.getFullYear()}`;
//   } catch {
//     return d;
//   }
// }

// /** Truncate text so it fits inside a given mm-width column (rough estimate). */
// function trunc(text: string, maxChars: number): string {
//   if (!text) return "";
//   return text.length > maxChars ? text.slice(0, maxChars - 1) + "…" : text;
// }

// /** Helper to fetch and load local logo image as base64 string */
// async function loadLogoBase64(): Promise<string | null> {
//   try {
//     const res = await fetch("/logo2.jpeg");
//     if (!res.ok) return null;
//     const blob = await res.blob();
//     return new Promise((resolve) => {
//       const reader = new FileReader();
//       reader.onloadend = () => resolve(reader.result as string);
//       reader.onerror = () => resolve(null);
//       reader.readAsDataURL(blob);
//     });
//   } catch {
//     return null;
//   }
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Layout constants (A4 portrait, all values in mm)
// // ─────────────────────────────────────────────────────────────────────────────

// const PAGE_W = 210;
// const PAGE_H = 297;
// const MARGIN_X = 10;
// const MARGIN_Y = 15;
// const CONTENT_W = PAGE_W - MARGIN_X * 2; // 190 mm
// const LINE_H = 5; // standard line height
// const CELL_PAD = 1.5;
// const ROW_H = LINE_H + CELL_PAD * 2; // ~8 mm per table row

// // ─────────────────────────────────────────────────────────────────────────────
// // jsPDF wrapper types (minimal — avoids needing @types/jspdf)
// // ─────────────────────────────────────────────────────────────────────────────

// type PDF = {
//   addPage(): void;
//   text(
//     text: string | string[],
//     x: number,
//     y: number,
//     opts?: Record<string, unknown>,
//   ): void;
//   setFontSize(size: number): void;
//   setFont(name: string, style?: string): void;
//   setTextColor(r: number, g: number, b: number): void;
//   setFillColor(r: number, g: number, b: number): void;
//   setDrawColor(r: number, g: number, b: number): void;
//   setLineWidth(w: number): void;
//   rect(x: number, y: number, w: number, h: number, style?: string): void;
//   line(x1: number, y1: number, x2: number, y2: number): void;
//   save(filename: string): void;
//   internal: { pageSize: { getWidth(): number; getHeight(): number } };
//   addImage(
//     imageData: string | HTMLImageElement | HTMLCanvasElement | Uint8Array,
//     format: string,
//     x: number,
//     y: number,
//     w: number,
//     h: number,
//     alias?: string,
//     compression?: string,
//     rotation?: number,
//   ): void;
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // Drawing helpers
// // ─────────────────────────────────────────────────────────────────────────────

// function drawFilledRect(
//   pdf: PDF,
//   x: number,
//   y: number,
//   w: number,
//   h: number,
//   fillRGB: [number, number, number],
//   strokeRGB?: [number, number, number],
// ): void {
//   pdf.setFillColor(...fillRGB);
//   if (strokeRGB) {
//     pdf.setDrawColor(...strokeRGB);
//     pdf.rect(x, y, w, h, "FD");
//   } else {
//     pdf.setDrawColor(...fillRGB);
//     pdf.rect(x, y, w, h, "F");
//   }
// }

// function drawText(
//   pdf: PDF,
//   text: string,
//   x: number,
//   y: number,
//   size: number,
//   rgb: [number, number, number],
//   bold = false,
//   align: "left" | "right" | "center" = "left",
// ): void {
//   pdf.setFontSize(size);
//   pdf.setFont("helvetica", bold ? "bold" : "normal");
//   pdf.setTextColor(...rgb);
//   pdf.text(text, x, y, align !== "left" ? { align } : undefined);
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Page header (organisation info + report title)
// // ─────────────────────────────────────────────────────────────────────────────

// function drawPageHeader(
//   pdf: PDF,
//   y: number,
//   orgName: string,
//   orgAddress: string,
//   orgEmail: string,
//   logoBase64: string | null,
//   fromDate?: string,
//   toDate?: string,
//   baseTitle?: string,
// ): number {
//   if (logoBase64) {
//     try {
//       pdf.addImage(logoBase64, "JPEG", MARGIN_X, y, 15, 15);
//     } catch (err) {
//       console.error("Error drawing logo", err);
//     }
//   }

//   // Org details (left aligned next to the logo)
//   const textX = logoBase64 ? MARGIN_X + 18 : MARGIN_X;

//   drawText(pdf, trunc(orgName, 60), textX, y + 2, 12, [30, 58, 95], true);
//   drawText(pdf, trunc(orgAddress, 80), textX, y + 7, 8, [100, 116, 139]);
//   drawText(pdf, `Email: ${orgEmail}`, textX, y + 11, 8, [100, 116, 139]);

//   // Thick rule
//   pdf.setDrawColor(30, 58, 95);
//   pdf.setLineWidth(0.6);
//   pdf.line(MARGIN_X, y + 17, MARGIN_X + CONTENT_W, y + 17);

//   // Thin rule
//   pdf.setDrawColor(147, 197, 253);
//   pdf.setLineWidth(0.2);
//   pdf.line(MARGIN_X, y + 18.2, MARGIN_X + CONTENT_W, y + 18.2);

//   y += 24;

//   // Report title (centered below headers)
//   let reportTitleStr = baseTitle || "COLLECTOR TEAM BUSINESS REPORT";
//   if (fromDate && toDate) {
//     reportTitleStr += ` (${fromDate} TO ${toDate})`;
//   } else if (fromDate && !baseTitle) {
//     reportTitleStr += ` (${fromDate})`;
//   } else if (toDate && !baseTitle) {
//     reportTitleStr += ` (TO ${toDate})`;
//   }

//   drawText(
//     pdf,
//     reportTitleStr,
//     MARGIN_X + CONTENT_W / 2,
//     y,
//     10,
//     [30, 58, 95],
//     true,
//     "center",
//   );
//   y += 7;

//   return y;
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Table renderer
// // ─────────────────────────────────────────────────────────────────────────────

// interface ColDef {
//   header: string;
//   width: number; // mm
//   align: "left" | "right";
//   getter: (row: any) => string;
// }

// function drawTable(
//   pdf: PDF,
//   rows: any[],
//   cols: ColDef[],
//   startX: number,
//   startY: number,
//   tableWidth: number,
//   currentY: { value: number },
//   onNewPage: () => number,
//   agentName?: string,
//   agentCode?: string,
//   tableTitle?: string,
// ): void {
//   let y = startY;

//   // Title row if provided
//   if (tableTitle) {
//     drawFilledRect(pdf, startX, y, tableWidth, ROW_H, [239, 246, 255]);
//     drawText(
//       pdf,
//       tableTitle.toUpperCase(),
//       startX + CELL_PAD + 1,
//       y + ROW_H - CELL_PAD - 0.5,
//       8.5,
//       [30, 58, 95],
//       true,
//     );

//     // Draw borders for title row
//     pdf.setDrawColor(203, 213, 225);
//     pdf.setLineWidth(0.4);
//     pdf.line(startX, y, startX + tableWidth, y);
//     pdf.line(startX, y + ROW_H, startX + tableWidth, y + ROW_H);
//     pdf.line(startX, y, startX, y + ROW_H);
//     pdf.line(startX + tableWidth, y, startX + tableWidth, y + ROW_H);

//     y += ROW_H;
//   }

//   // Header row
//   let cx = startX;
//   for (const col of cols) {
//     drawFilledRect(pdf, cx, y, col.width, ROW_H, [248, 250, 252]);
//     const maxChars = col.align === "right" ? Math.floor(col.width / 1.1) : Math.floor(col.width / 1.8);
//     drawText(
//       pdf,
//       trunc(col.header, maxChars),
//       col.align === "right" ? cx + col.width - CELL_PAD : cx + CELL_PAD,
//       y + ROW_H - CELL_PAD - 0.5,
//       8,
//       [30, 58, 95],
//       true,
//       col.align,
//     );
//     cx += col.width;
//   }

//   // Header top & bottom borders, and left/right borders
//   pdf.setDrawColor(203, 213, 225);
//   pdf.setLineWidth(0.4);

//   if (!tableTitle) {
//     // Only draw header top border if there was no title row
//     pdf.setDrawColor(226, 232, 240);
//     pdf.setLineWidth(0.3);
//     pdf.line(startX, y, startX + tableWidth, y);
//     pdf.setDrawColor(203, 213, 225);
//     pdf.setLineWidth(0.4);
//   }

//   pdf.line(startX, y + ROW_H, startX + tableWidth, y + ROW_H);
//   pdf.line(startX, y, startX, y + ROW_H);
//   pdf.line(startX + tableWidth, y, startX + tableWidth, y + ROW_H);

//   y += ROW_H;

//   if (rows.length === 0) {
//     drawFilledRect(pdf, startX, y, tableWidth, ROW_H, [255, 255, 255]);
//     drawText(
//       pdf,
//       "No data",
//       startX + tableWidth / 2,
//       y + ROW_H - CELL_PAD - 0.5,
//       7.5,
//       [148, 163, 184],
//       false,
//       "center",
//     );

//     pdf.setDrawColor(203, 213, 225);
//     pdf.setLineWidth(0.4);
//     pdf.line(startX, y + ROW_H, startX + tableWidth, y + ROW_H);
//     pdf.line(startX, y, startX, y + ROW_H);
//     pdf.line(startX + tableWidth, y, startX + tableWidth, y + ROW_H);

//     y += ROW_H;
//   }

//   for (let ri = 0; ri < rows.length; ri++) {
//     // Page break check — leave 20mm buffer at bottom
//     if (y + ROW_H > PAGE_H - MARGIN_Y - 20) {
//       pdf.addPage();
//       y = onNewPage();

//       // Reprint agent name and code continuation info if provided
//       // if (agentName && agentCode) {
//       //   drawText(
//       //     pdf,
//       //     `Agent: ${agentName.toUpperCase()} (${agentCode}) - Continued`,
//       //     startX,
//       //     y,
//       //     7.5,
//       //     [30, 58, 95],
//       //     true
//       //   );
//       //   y += ROW_H;
//       // }

//       // Reprint title row if provided
//       if (tableTitle && agentName && agentCode) {
//         drawFilledRect(pdf, startX, y, tableWidth, ROW_H, [239, 246, 255]);
//         drawText(
//           pdf,
//           `${tableTitle.toUpperCase()} - ${agentName.toUpperCase()} (${agentCode})`,
//           startX + CELL_PAD + 1,
//           y + ROW_H - CELL_PAD - 0.5,
//           8.5,
//           [30, 58, 95],
//           true,
//         );

//         pdf.setDrawColor(203, 213, 225);
//         pdf.setLineWidth(0.4);
//         pdf.line(startX, y, startX + tableWidth, y);
//         pdf.line(startX, y + ROW_H, startX + tableWidth, y + ROW_H);
//         pdf.line(startX, y, startX, y + ROW_H);
//         pdf.line(startX + tableWidth, y, startX + tableWidth, y + ROW_H);

//         y += ROW_H;
//       }

//       // Reprint column headers on the new page
//       let cxHeader = startX;
//       for (const col of cols) {
//         drawFilledRect(pdf, cxHeader, y, col.width, ROW_H, [248, 250, 252]);
//         const maxChars = col.align === "right" ? Math.floor(col.width / 1.1) : Math.floor(col.width / 1.8);
//         drawText(
//           pdf,
//           trunc(col.header, maxChars),
//           col.align === "right"
//             ? cxHeader + col.width - CELL_PAD
//             : cxHeader + CELL_PAD,
//           y + ROW_H - CELL_PAD - 0.5,
//           8,
//           [30, 58, 95],
//           true,
//           col.align,
//         );
//         cxHeader += col.width;
//       }

//       // Repeated header top & bottom borders, and left/right borders
//       pdf.setDrawColor(203, 213, 225);
//       pdf.setLineWidth(0.4);

//       if (!tableTitle) {
//         pdf.setDrawColor(226, 232, 240);
//         pdf.setLineWidth(0.3);
//         pdf.line(startX, y, startX + tableWidth, y);
//         pdf.setDrawColor(203, 213, 225);
//         pdf.setLineWidth(0.4);
//       }

//       pdf.line(startX, y + ROW_H, startX + tableWidth, y + ROW_H);
//       pdf.line(startX, y, startX, y + ROW_H);
//       pdf.line(startX + tableWidth, y, startX + tableWidth, y + ROW_H);

//       y += ROW_H;
//     }

//     const fillRGB: [number, number, number] =
//       ri % 2 === 0 ? [248, 250, 255] : [255, 255, 255];
//     cx = startX;
//     for (const col of cols) {
//       drawFilledRect(pdf, cx, y, col.width, ROW_H, fillRGB);
//       const maxChars = col.align === "right" ? Math.floor(col.width / 1.1) : Math.floor(col.width / 1.8);
//       const cellText = trunc(col.getter(rows[ri]), maxChars);
//       drawText(
//         pdf,
//         cellText,
//         col.align === "right" ? cx + col.width - CELL_PAD : cx + CELL_PAD,
//         y + ROW_H - CELL_PAD - 0.5,
//         7.5,
//         [51, 65, 85],
//         false,
//         col.align,
//       );
//       cx += col.width;
//     }

//     // Row borders
//     pdf.setDrawColor(203, 213, 225);
//     pdf.setLineWidth(0.4);
//     pdf.line(startX, y, startX, y + ROW_H);
//     pdf.line(startX + tableWidth, y, startX + tableWidth, y + ROW_H);

//     // Row bottom separator line (except for the last row)
//     if (ri < rows.length - 1) {
//       pdf.setDrawColor(226, 232, 240);
//       pdf.setLineWidth(0.2);
//       pdf.line(startX, y + ROW_H, startX + tableWidth, y + ROW_H);
//     } else {
//       // Solid bottom border for the last row
//       pdf.setDrawColor(203, 213, 225);
//       pdf.setLineWidth(0.4);
//       pdf.line(startX, y + ROW_H, startX + tableWidth, y + ROW_H);
//     }

//     y += ROW_H;
//   }

//   currentY.value = y;
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Agent section renderer
// // ─────────────────────────────────────────────────────────────────────────────

// function estimateAgentHeight(agent: FlatAgent): number {
//   const summaryRows = Math.max(
//     agent.self_business_summary?.length ?? 0,
//     agent.team_business_summary?.length ?? 0,
//     1,
//   );
//   const detailRows = Math.max(agent.business_details?.length ?? 0, 1);
//   // header + 2 summary tables side by side + detail table + padding
//   return 26 + (summaryRows + 1) * ROW_H + (detailRows + 1) * ROW_H + 15;
// }

// function drawAgentSection(
//   pdf: PDF,
//   agent: FlatAgent,
//   y: number,
//   onNewPage: () => number,
//   hideDetails: boolean = false,
// ): number {
//   const grandTotal =
//     agent.grand_total !== undefined
//       ? Number(agent.grand_total)
//       : Number(agent.self_business || 0) + Number(agent.team_business || 0);

//   // ── Agent banner ──────────────────────────────────────────────────────────
//   const summaryRows = Math.max(
//     agent.self_business_summary?.length ?? 0,
//     agent.team_business_summary?.length ?? 0,
//     0
//   );
//   let requiredHeight = 28 + (2 + Math.max(summaryRows, 1)) * ROW_H + 5;
//   const availableOnNewPage = PAGE_H - MARGIN_Y * 2 - 10;
//   if (requiredHeight > availableOnNewPage) {
//     requiredHeight = availableOnNewPage; // clamp to avoid infinite page breaks
//   }

//   // Check if we need a new page for the banner + summaries
//   if (y + requiredHeight > PAGE_H - MARGIN_Y - 10) {
//     pdf.addPage();
//     y = onNewPage();
//   }

//   // Banner background (filled slate-blue, thick left accent line)
//   drawFilledRect(pdf, MARGIN_X, y, CONTENT_W, 24, [239, 246, 255]);
//   drawFilledRect(pdf, MARGIN_X, y, 1.5, 24, [30, 58, 95]);

//   // Agent name + code + rank
//   const nameText = `${agent.name.toUpperCase()} (${agent.agent_code}) · ${agent.rank}`;
//   drawText(
//     pdf,
//     trunc(nameText, 70),
//     MARGIN_X + 4,
//     y + 6,
//     9,
//     [30, 58, 95],
//     true,
//   );

//   // Divider
//   pdf.setDrawColor(191, 219, 254);
//   pdf.setLineWidth(0.2);
//   pdf.line(MARGIN_X + 3, y + 8, MARGIN_X + CONTENT_W - 3, y + 8);

//   // Business figures on one row
//   const col1 = MARGIN_X + 4;
//   const col2 = MARGIN_X + CONTENT_W / 3 + 2;
//   const col3 = MARGIN_X + (CONTENT_W * 2) / 3 + 2;

//   drawText(
//     pdf,
//     `Self Business: ${fmt(agent.self_business)}`,
//     col1,
//     y + 13,
//     8,
//     [30, 41, 59],
//   );
//   drawText(
//     pdf,
//     `Team Business: ${fmt(agent.team_business)}`,
//     col2,
//     y + 13,
//     8,
//     [30, 41, 59],
//   );
//   drawText(
//     pdf,
//     `Total Business: ${fmt(grandTotal)}`,
//     col3,
//     y + 13,
//     8,
//     [5, 150, 105],
//     true,
//   );

//   // Commission figures on second row
//   const selfComm = (agent.self_business_summary || []).reduce(
//     (s, item) => s + (Number(item.commission) || 0),
//     0
//   );
//   const teamComm = (agent.team_business_summary || []).reduce(
//     (s, item) => s + (Number(item.commission) || 0),
//     0
//   );
//   const totalComm = selfComm + teamComm;

//   drawText(
//     pdf,
//     `Self Comm: ${fmt(selfComm)}`,
//     col1,
//     y + 19,
//     8,
//     [30, 41, 59],
//   );
//   drawText(
//     pdf,
//     `Team Comm: ${fmt(teamComm)}`,
//     col2,
//     y + 19,
//     8,
//     [30, 41, 59],
//   );
//   drawText(
//     pdf,
//     `Total Comm: ${fmt(totalComm)}`,
//     col3,
//     y + 19,
//     8,
//     [5, 150, 105],
//     true,
//   );

//   y += 28;

//   // ── Summary tables (side by side) ─────────────────────────────────────────
//   const halfW = (CONTENT_W - 4) / 2;

//   // Self summary columns
//   const selfCols: ColDef[] = [
//     {
//       header: "Plan Name",
//       width: halfW * 0.50,
//       align: "left",
//       getter: (r) => String(r.plan_name ?? ""),
//     },
//     {
//       header: "Amount",
//       width: halfW * 0.25,
//       align: "right",
//       getter: (r) => fmt(r.amount as number),
//     },
//     {
//       header: "Comm.",
//       width: halfW * 0.25,
//       align: "right",
//       getter: (r) => fmt(r.commission as number),
//     },
//   ];
//   // Team summary columns
//   const teamCols: ColDef[] = [
//     {
//       header: "Plan Name",
//       width: halfW * 0.50,
//       align: "left",
//       getter: (r) => String(r.plan_name ?? ""),
//     },
//     {
//       header: "Amount",
//       width: halfW * 0.25,
//       align: "right",
//       getter: (r) => fmt(r.amount as number),
//     },
//     {
//       header: "Comm.",
//       width: halfW * 0.25,
//       align: "right",
//       getter: (r) => fmt(r.commission as number),
//     },
//   ];

//   // Render both tables starting at same y — take max resulting y
//   const selfY = { value: y };
//   drawTable(
//     pdf,
//     agent.self_business_summary ?? [],
//     selfCols,
//     MARGIN_X,
//     y,
//     halfW,
//     selfY,
//     onNewPage,
//     agent.name,
//     agent.agent_code,
//     "SELF BUSINESS SUMMARY",
//   );

//   const teamY = { value: y };
//   drawTable(
//     pdf,
//     agent.team_business_summary ?? [],
//     teamCols,
//     MARGIN_X + halfW + 4,
//     y,
//     halfW,
//     teamY,
//     onNewPage,
//     agent.name,
//     agent.agent_code,
//     "TEAM BUSINESS SUMMARY",
//   );

//   y = Math.max(selfY.value, teamY.value) + 6;

//   if (!hideDetails) {
//     // ── Business details table ────────────────────────────────────────────────
//     const detailCols: ColDef[] = [
//     {
//       header: "Plan Name",
//       width: CONTENT_W * 0.24,
//       align: "left",
//       getter: (r) => String(r.plan_name ?? ""),
//     },
//     {
//       header: "Date",
//       width: CONTENT_W * 0.12,
//       align: "left",
//       getter: (r) => fmtDate(r.trans_date as string),
//     },
//     {
//       header: "Policy No",
//       width: CONTENT_W * 0.16,
//       align: "left",
//       getter: (r) => String(r.policy_no ?? ""),
//     },
//     {
//       header: "Member Name",
//       width: CONTENT_W * 0.22,
//       align: "left",
//       getter: (r) => String(r.member_name ?? "").toUpperCase(),
//     },
//     {
//       header: "Amount",
//       width: CONTENT_W * 0.13,
//       align: "right",
//       getter: (r) => fmt(r.amount as number),
//     },
//     {
//       header: "Comm.",
//       width: CONTENT_W * 0.13,
//       align: "right",
//       getter: (r) => fmt(r.commission as number),
//     },
//   ];

//   const detailY = { value: y };
//   const detailRows = agent.business_details ?? [];

//   drawTable(
//     pdf,
//     detailRows,
//     detailCols,
//     MARGIN_X,
//     y,
//     CONTENT_W,
//     detailY,
//     onNewPage,
//     agent.name,
//     agent.agent_code,
//     "SELF BUSINESS DETAILS",
//   );
//   y = detailY.value;

//   // Total row
//   if (detailRows.length > 0) {
//     const detailTotal = (agent.business_details ?? []).reduce(
//       (s, r) => s + (Number(r.amount) || 0),
//       0,
//     );
//     const detailCommissionTotal = (agent.business_details ?? []).reduce(
//       (s, r) => s + (Number(r.commission) || 0),
//       0,
//     );
//     drawFilledRect(pdf, MARGIN_X, y, CONTENT_W, ROW_H, [248, 250, 255]);

//     // Draw top/bottom borders
//     pdf.setDrawColor(203, 213, 225);
//     pdf.setLineWidth(0.4);
//     pdf.line(MARGIN_X, y, MARGIN_X + CONTENT_W, y);
//     pdf.line(MARGIN_X, y + ROW_H, MARGIN_X + CONTENT_W, y + ROW_H);

//     // Draw left/right borders
//     pdf.line(MARGIN_X, y, MARGIN_X, y + ROW_H);
//     pdf.line(MARGIN_X + CONTENT_W, y, MARGIN_X + CONTENT_W, y + ROW_H);

//     drawText(
//       pdf,
//       "Total",
//       MARGIN_X + CELL_PAD,
//       y + ROW_H - CELL_PAD - 0.5,
//       8,
//       [30, 58, 95],
//       true,
//     );
//     drawText(
//       pdf,
//       fmt(detailTotal),
//       MARGIN_X + CONTENT_W - (CONTENT_W * 0.13) - CELL_PAD,
//       y + ROW_H - CELL_PAD - 0.5,
//       8,
//       [5, 150, 105],
//       true,
//       "right",
//     );
//     drawText(
//       pdf,
//       fmt(detailCommissionTotal),
//       MARGIN_X + CONTENT_W - CELL_PAD,
//       y + ROW_H - CELL_PAD - 0.5,
//       8,
//       [5, 150, 105],
//       true,
//       "right",
//     );
//     y += ROW_H;
//   }
// }

//   y += 6; // spacing between agents
//   return y;
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Public API
// // ─────────────────────────────────────────────────────────────────────────────

// export interface GeneratePDFOptions {
//   /** Called with 0–100 as each agent is rendered. */
//   onProgress?: (percent: number) => void;
//   title?: string;
//   baseTitle?: string;
//   orgName?: string;
//   orgAddress?: string;
//   orgEmail?: string;
//   fromDate?: string;
//   toDate?: string;
//   hideDetails?: boolean;
// }

// /**
//  * Generates a PDF from a flat agent list using **pure jsPDF vector text**.
//  *
//  * - Zero canvas / bitmap allocations — no html2canvas needed
//  * - O(1) memory — each page is streamed into the PDF buffer and released
//  * - Works for 10,000+ agents without crashing
//  * - Yields to the event loop every 10 agents so the UI stays responsive
//  */
// export async function generatePDF(
//   agents: FlatAgent[],
//   options: GeneratePDFOptions = {},
// ): Promise<void> {
//   const {
//     onProgress,
//     title = "Collector_Team_Business_Report",
//     baseTitle,
//     orgName = "",
//     orgAddress = "",
//     orgEmail = "",
//     fromDate = "",
//     toDate = "",
//     hideDetails = false,
//   } = options;

//   // Pre-load corporate logo once to reuse across page headers
//   const logoBase64 = await loadLogoBase64();

//   // Dynamic import — keeps jsPDF out of the main bundle
//   const { default: jsPDF } = await import("jspdf");

//   const pdf = new jsPDF({
//     unit: "mm",
//     format: "a4",
//     orientation: "portrait",
//   }) as unknown as PDF;

//   let isFirstPage = true;

//   const resetPageY = () => {
//     // Called at the top of every new page to reset cursor and draw page header
//     return drawPageHeader(
//       pdf,
//       MARGIN_Y,
//       orgName,
//       orgAddress,
//       orgEmail,
//       logoBase64,
//       fromDate,
//       toDate,
//       baseTitle,
//     );
//   };

//   let y = drawPageHeader(
//     pdf,
//     MARGIN_Y,
//     orgName,
//     orgAddress,
//     orgEmail,
//     logoBase64,
//     fromDate,
//     toDate,
//     baseTitle,
//   );
//   isFirstPage = false;

//   for (let i = 0; i < agents.length; i++) {
//     const agent = agents[i];

//     // If remaining space on the current page is less than 40mm, move to new page
//     if (y + 40 > PAGE_H - MARGIN_Y) {
//       pdf.addPage();
//       y = resetPageY();
//     }

//     y = drawAgentSection(pdf, agent, y, resetPageY, hideDetails);

//     // Report progress
//     onProgress?.(Math.round(((i + 1) / agents.length) * 100));

//     // Yield to event loop every 10 agents so React can update the progress UI
//     if ((i + 1) % 10 === 0) {
//       await new Promise<void>((resolve) => setTimeout(resolve, 0));
//     }
//   }

//   pdf.save(`${title}.pdf`);
//   void isFirstPage; // silence unused-var warning
// }

// // Keep old export name for backward compat — it now delegates to generatePDF
// export { generatePDF as generateChunkedPDF };
// export type { GeneratePDFOptions as ChunkedPDFOptions };


// // ─────────────────────────────────────────────────────────────────────────────
// // Achievement Details PDF
// // ─────────────────────────────────────────────────────────────────────────────

// export interface AchievementPDFOptions {
//   achievementData: any;
//   orgName?: string;
//   orgAddress?: string;
//   orgEmail?: string;
//   fromDate?: string;
//   toDate?: string;
//   title?: string;
//   onProgress?: (percent: number) => void;
// }

// function achievementPercent(
//   value: string | number | null | undefined,
// ): string {
//   return `${(Number(value) || 0).toFixed(2)}%`;
// }

// export async function generateAchievementPDF(
//   options: AchievementPDFOptions,
// ): Promise<void> {
//   const {
//     achievementData,
//     orgName = "",
//     orgAddress = "",
//     orgEmail = "",
//     fromDate = "",
//     toDate = "",
//     title = "Achievement_Details_Report",
//     onProgress,
//   } = options;

//   const overview = achievementData?.overview ?? {};

//   const agents = Array.isArray(achievementData?.agents)
//     ? [...achievementData.agents].sort(
//         (a: any, b: any) =>
//           Number(b?.Business_Amount || 0) -
//           Number(a?.Business_Amount || 0),
//       )
//     : [];

//   const isEligible = Number(overview?.Is_Eligible) === 1;

//   const maxLeg = Math.min(
//     Math.max(Number(overview?.Max_Leg_Percentage) || 0, 0),
//     100,
//   );

//   const otherLeg = Math.min(
//     Math.max(Number(overview?.Other_Legs_Percentage) || 0, 0),
//     100,
//   );

//   const logoBase64 = await loadLogoBase64();

//   const { default: jsPDF } = await import("jspdf");

//   const pdf = new jsPDF({
//     unit: "mm",
//     format: "a4",
//     orientation: "portrait",
//   }) as unknown as PDF;

//   const resetPage = () =>
//     drawPageHeader(
//       pdf,
//       MARGIN_Y,
//       orgName,
//       orgAddress,
//       orgEmail,
//       logoBase64,
//       fromDate,
//       toDate,
//       "ACHIEVEMENT DETAILS REPORT",
//     );

//   let y = resetPage();

//   const newPageIfNeeded = (height: number) => {
//     if (y + height > PAGE_H - MARGIN_Y) {
//       pdf.addPage();
//       y = resetPage();
//     }
//   };

//   // ---------------------------------------------------------------------------
//   // SUMMARY
//   // ---------------------------------------------------------------------------

//   newPageIfNeeded(40);

//   const halfWidth = CONTENT_W / 2;

//   drawFilledRect(
//     pdf,
//     MARGIN_X,
//     y,
//     halfWidth,
//     16,
//     [255, 255, 255],
//     [203, 213, 225],
//   );

//   drawFilledRect(
//     pdf,
//     MARGIN_X + halfWidth,
//     y,
//     halfWidth,
//     16,
//     isEligible ? [236, 253, 245] : [254, 242, 242],
//     [203, 213, 225],
//   );

//   drawText(
//     pdf,
//     "AGENT / OVERVIEW",
//     MARGIN_X + 3,
//     y + 5,
//     7,
//     [100, 116, 139],
//     true,
//   );

//   drawText(
//     pdf,
//     trunc(String(overview?.Name || "Branch Overview"), 42),
//     MARGIN_X + 3,
//     y + 10,
//     9,
//     [30, 58, 95],
//     true,
//   );

//   drawText(
//     pdf,
//     String(
//       overview?.Agent_Code ||
//         achievementData?.agent_code ||
//         "ALL AGENTS",
//     ),
//     MARGIN_X + 3,
//     y + 14,
//     7,
//     [100, 116, 139],
//   );

//   drawText(
//     pdf,
//     "ELIGIBILITY STATUS",
//     MARGIN_X + halfWidth + 3,
//     y + 5,
//     7,
//     [100, 116, 139],
//     true,
//   );

//   drawText(
//     pdf,
//     isEligible ? "ELIGIBLE" : "NOT ELIGIBLE",
//     MARGIN_X + halfWidth + 3,
//     y + 10,
//     9,
//     isEligible ? [5, 150, 105] : [185, 28, 28],
//     true,
//   );

//   drawText(
//     pdf,
//     `Max Leg: ${achievementPercent(
//       overview?.Max_Leg_Percentage,
//     )}`,
//     MARGIN_X + halfWidth + 3,
//     y + 14,
//     7,
//     [100, 116, 139],
//   );

//   y += 16;

//   drawFilledRect(
//     pdf,
//     MARGIN_X,
//     y,
//     halfWidth,
//     16,
//     [255, 255, 255],
//     [203, 213, 225],
//   );

//   drawFilledRect(
//     pdf,
//     MARGIN_X + halfWidth,
//     y,
//     halfWidth,
//     16,
//     [255, 255, 255],
//     [203, 213, 225],
//   );

//   drawText(
//     pdf,
//     "TOTAL GROUP VOLUME",
//     MARGIN_X + 3,
//     y + 5,
//     7,
//     [100, 116, 139],
//     true,
//   );

//   drawText(
//     pdf,
//     fmt(overview?.Total_Group_Volume),
//     MARGIN_X + 3,
//     y + 11,
//     10,
//     [15, 23, 42],
//     true,
//   );

//   drawText(
//     pdf,
//     "MAX LEG VOLUME",
//     MARGIN_X + halfWidth + 3,
//     y + 5,
//     7,
//     [100, 116, 139],
//     true,
//   );

//   drawText(
//     pdf,
//     fmt(overview?.Max_Leg_Volume),
//     MARGIN_X + halfWidth + 3,
//     y + 11,
//     10,
//     [15, 23, 42],
//     true,
//   );

//   y += 22;

//   // ---------------------------------------------------------------------------
//   // 60 / 40 BAR
//   // ---------------------------------------------------------------------------

//   newPageIfNeeded(38);

//   drawFilledRect(
//     pdf,
//     MARGIN_X,
//     y,
//     CONTENT_W,
//     36,
//     [255, 255, 255],
//     [203, 213, 225],
//   );

//   drawText(
//     pdf,
//     "60-40 VOLUME BREAKDOWN",
//     MARGIN_X + 3,
//     y + 6,
//     8.5,
//     [30, 58, 95],
//     true,
//   );

//   drawText(
//     pdf,
//     "Maximum single leg must not exceed 60% of total group volume.",
//     MARGIN_X + 3,
//     y + 11,
//     6.5,
//     [100, 116, 139],
//   );

//   const barX = MARGIN_X + 4;
//   const barY = y + 18;
//   const barW = CONTENT_W - 8;
//   const barH = 8;

//   const maxW = (barW * maxLeg) / 100;
//   const otherW = (barW * otherLeg) / 100;

//   drawFilledRect(
//     pdf,
//     barX,
//     barY,
//     barW,
//     barH,
//     [241, 245, 249],
//   );

//   if (maxW > 0) {
//     drawFilledRect(
//       pdf,
//       barX,
//       barY,
//       maxW,
//       barH,
//       isEligible
//         ? [37, 99, 235]
//         : [220, 38, 38],
//     );
//   }

//   if (otherW > 0) {
//     drawFilledRect(
//       pdf,
//       barX + maxW,
//       barY,
//       otherW,
//       barH,
//       [5, 150, 105],
//     );
//   }

//   const limitX = barX + barW * 0.6;

//   pdf.setDrawColor(51, 65, 85);
//   pdf.setLineWidth(0.5);
//   pdf.line(
//     limitX,
//     barY - 2,
//     limitX,
//     barY + barH + 3,
//   );

//   drawText(
//     pdf,
//     "60% Limit",
//     limitX,
//     barY - 3.5,
//     5.5,
//     [71, 85, 105],
//     true,
//     "center",
//   );

//   if (maxLeg >= 7) {
//     drawText(
//       pdf,
//       achievementPercent(maxLeg),
//       barX + maxW / 2,
//       barY + 5.3,
//       6,
//       [255, 255, 255],
//       true,
//       "center",
//     );
//   }

//   if (otherLeg >= 7) {
//     drawText(
//       pdf,
//       achievementPercent(otherLeg),
//       barX + maxW + otherW / 2,
//       barY + 5.3,
//       6,
//       [255, 255, 255],
//       true,
//       "center",
//     );
//   }

//   drawText(
//     pdf,
//     `Max Leg: ${achievementPercent(
//       overview?.Max_Leg_Percentage,
//     )}`,
//     barX,
//     y + 31.5,
//     6.5,
//     [71, 85, 105],
//   );

//   drawText(
//     pdf,
//     `Other Legs: ${achievementPercent(
//       overview?.Other_Legs_Percentage,
//     )}`,
//     barX + barW,
//     y + 31.5,
//     6.5,
//     [71, 85, 105],
//     false,
//     "right",
//   );

//   y += 43;

//   // ---------------------------------------------------------------------------
//   // AGENT TABLE
//   // ---------------------------------------------------------------------------

//   newPageIfNeeded(22);

//   drawText(
//     pdf,
//     achievementData?.agent_code
//       ? "DOWNLINE AGENTS"
//       : "BRANCH AGENTS",
//     MARGIN_X,
//     y + 5,
//     8.5,
//     [30, 58, 95],
//     true,
//   );

//   drawText(
//     pdf,
//     `Total agents: ${agents.length}`,
//     MARGIN_X,
//     y + 10,
//     6.5,
//     [100, 116, 139],
//   );

//   y += 13;

//   const columns: ColDef[] = [
//     {
//       header: "Sl.",
//       width: CONTENT_W * 0.07,
//       align: "left",
//       getter: (r) => String(r.__slNo),
//     },
//     {
//       header: "Agent Name",
//       width: CONTENT_W * 0.28,
//       align: "left",
//       getter: (r) =>
//         `${String(r?.Name || "—")}${
//           Number(r?.Is_Top_Performer) === 1
//             ? " • Top Performer"
//             : ""
//         }`,
//     },
//     {
//       header: "Agent Code",
//       width: CONTENT_W * 0.17,
//       align: "left",
//       getter: (r) => String(r?.Agent_Code || "—"),
//     },
//     {
//       header: "Business Amount",
//       width: CONTENT_W * 0.20,
//       align: "right",
//       getter: (r) => fmt(r?.Business_Amount),
//     },
//     {
//       header: "Share",
//       width: CONTENT_W * 0.14,
//       align: "right",
//       getter: (r) =>
//         achievementPercent(r?.Share_Percentage),
//     },
//     {
//       header: "Status",
//       width: CONTENT_W * 0.14,
//       align: "left",
//       getter: (r) =>
//         Number(r?.Is_Top_Performer) === 1
//           ? "Top"
//           : "—",
//     },
//   ];

//   const tableRows = agents.map(
//     (row: any, index: number) => ({
//       ...row,
//       __slNo: index + 1,
//     }),
//   );

//   const tableY = { value: y };

//   drawTable(
//     pdf,
//     tableRows,
//     columns,
//     MARGIN_X,
//     y,
//     CONTENT_W,
//     tableY,
//     resetPage,
//     undefined,
//     undefined,
//     "AGENT PERFORMANCE",
//   );

//   y = tableY.value + 5;

//   // Footer
//   if (y + 8 > PAGE_H - MARGIN_Y) {
//     pdf.addPage();
//     y = resetPage();
//   }

//   drawText(
//     pdf,
//     `Report generated for: ${
//       overview?.Agent_Code ||
//       achievementData?.agent_code ||
//       "Branch Overview"
//     }`,
//     MARGIN_X,
//     y,
//     6.5,
//     [100, 116, 139],
//   );

//   drawText(
//     pdf,
//     "PrioBank",
//     MARGIN_X + CONTENT_W,
//     y,
//     6.5,
//     [100, 116, 139],
//     false,
//     "right",
//   );

//   onProgress?.(100);

//   pdf.save(`${title}.pdf`);
// }


/**
 * generatePDF.ts
 *
 * Pure jsPDF text-based PDF generator — NO html2canvas, NO canvas bitmaps.
 * Memory usage is O(1) regardless of agent count because we write text
 * directly to the PDF vector format, page by page.
 *
 * Uses the `jspdf` package already installed in the project.
 */

import type { FlatAgent } from "@/src/types/teamBusiness";

// ─────────────────────────────────────────────────────────────────────────────
// Formatting helpers (pure functions, no DOM)
// ─────────────────────────────────────────────────────────────────────────────

function fmt(v: string | number | undefined | null): string {
  if (v === undefined || v === null) return "Rs.0.00";
  const n = typeof v === "string" ? parseFloat(v) : v;
  if (isNaN(n)) return "Rs.0.00";
  // Use Rs. prefix — rupee symbol may not render in all jsPDF font sets
  return `Rs.${n.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function fmtDate(d: string | null | undefined): string {
  if (!d) return "-";
  try {
    const dt = new Date(d);
    if (isNaN(dt.getTime())) return d;
    return `${String(dt.getDate()).padStart(2, "0")}-${String(
      dt.getMonth() + 1,
    ).padStart(2, "0")}-${dt.getFullYear()}`;
  } catch {
    return d;
  }
}

/** Truncate text so it fits inside a given mm-width column (rough estimate). */
function trunc(text: string, maxChars: number): string {
  if (!text) return "";
  return text.length > maxChars ? text.slice(0, maxChars - 1) + "…" : text;
}

/** Helper to fetch and load local logo image as base64 string */
async function loadLogoBase64(): Promise<string | null> {
  try {
    const res = await fetch("/logo2.jpeg");
    if (!res.ok) return null;
    const blob = await res.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Layout constants (A4 portrait, all values in mm)
// ─────────────────────────────────────────────────────────────────────────────

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN_X = 10;
const MARGIN_Y = 15;
const CONTENT_W = PAGE_W - MARGIN_X * 2; // 190 mm
const LINE_H = 5; // standard line height
const CELL_PAD = 1.5;
const ROW_H = LINE_H + CELL_PAD * 2; // ~8 mm per table row

// ─────────────────────────────────────────────────────────────────────────────
// jsPDF wrapper types (minimal — avoids needing @types/jspdf)
// ─────────────────────────────────────────────────────────────────────────────

type PDF = {
  addPage(): void;
  text(
    text: string | string[],
    x: number,
    y: number,
    opts?: Record<string, unknown>,
  ): void;
  setFontSize(size: number): void;
  setFont(name: string, style?: string): void;
  setTextColor(r: number, g: number, b: number): void;
  setFillColor(r: number, g: number, b: number): void;
  setDrawColor(r: number, g: number, b: number): void;
  setLineWidth(w: number): void;
  rect(x: number, y: number, w: number, h: number, style?: string): void;
  line(x1: number, y1: number, x2: number, y2: number): void;
  save(filename: string): void;
  getTextWidth(text: string): number;
  internal: { pageSize: { getWidth(): number; getHeight(): number } };
  addImage(
    imageData: string | HTMLImageElement | HTMLCanvasElement | Uint8Array,
    format: string,
    x: number,
    y: number,
    w: number,
    h: number,
    alias?: string,
    compression?: string,
    rotation?: number,
  ): void;
};

// ─────────────────────────────────────────────────────────────────────────────
// Drawing helpers
// ─────────────────────────────────────────────────────────────────────────────

function drawFilledRect(
  pdf: PDF,
  x: number,
  y: number,
  w: number,
  h: number,
  fillRGB: [number, number, number],
  strokeRGB?: [number, number, number],
): void {
  pdf.setFillColor(...fillRGB);
  if (strokeRGB) {
    pdf.setDrawColor(...strokeRGB);
    pdf.rect(x, y, w, h, "FD");
  } else {
    pdf.setDrawColor(...fillRGB);
    pdf.rect(x, y, w, h, "F");
  }
}

function drawText(
  pdf: PDF,
  text: string,
  x: number,
  y: number,
  size: number,
  rgb: [number, number, number],
  bold = false,
  align: "left" | "right" | "center" = "left",
): void {
  pdf.setFontSize(size);
  pdf.setFont("helvetica", bold ? "bold" : "normal");
  pdf.setTextColor(...rgb);
  pdf.text(text, x, y, align !== "left" ? { align } : undefined);
}

// ─────────────────────────────────────────────────────────────────────────────
// Page header (organisation info + report title)
// ─────────────────────────────────────────────────────────────────────────────

function drawPageHeader(
  pdf: PDF,
  y: number,
  orgName: string,
  orgAddress: string,
  orgEmail: string,
  logoBase64: string | null,
  fromDate?: string,
  toDate?: string,
  baseTitle?: string,
): number {
  if (logoBase64) {
    try {
      pdf.addImage(logoBase64, "JPEG", MARGIN_X, y, 15, 15);
    } catch (err) {
      console.error("Error drawing logo", err);
    }
  }

  // Org details (left aligned next to the logo)
  const textX = logoBase64 ? MARGIN_X + 18 : MARGIN_X;

  drawText(pdf, trunc(orgName, 60), textX, y + 2, 12, [30, 58, 95], true);
  drawText(pdf, trunc(orgAddress, 80), textX, y + 7, 8, [100, 116, 139]);
  drawText(pdf, `Email: ${orgEmail}`, textX, y + 11, 8, [100, 116, 139]);

  // Thick rule
  pdf.setDrawColor(30, 58, 95);
  pdf.setLineWidth(0.6);
  pdf.line(MARGIN_X, y + 17, MARGIN_X + CONTENT_W, y + 17);

  // Thin rule
  pdf.setDrawColor(147, 197, 253);
  pdf.setLineWidth(0.2);
  pdf.line(MARGIN_X, y + 18.2, MARGIN_X + CONTENT_W, y + 18.2);

  y += 24;

  // Report title (centered below headers)
  let reportTitleStr = baseTitle || "COLLECTOR TEAM BUSINESS REPORT";
  if (fromDate && toDate) {
    reportTitleStr += ` (${fromDate} TO ${toDate})`;
  } else if (fromDate && !baseTitle) {
    reportTitleStr += ` (${fromDate})`;
  } else if (toDate && !baseTitle) {
    reportTitleStr += ` (TO ${toDate})`;
  }

  drawText(
    pdf,
    reportTitleStr,
    MARGIN_X + CONTENT_W / 2,
    y,
    10,
    [30, 58, 95],
    true,
    "center",
  );
  y += 7;

  return y;
}

// ─────────────────────────────────────────────────────────────────────────────
// Table renderer
// ─────────────────────────────────────────────────────────────────────────────

interface ColDef {
  header: string;
  width: number; // mm
  align: "left" | "right";
  getter: (row: any) => string;
}

function drawTable(
  pdf: PDF,
  rows: any[],
  cols: ColDef[],
  startX: number,
  startY: number,
  tableWidth: number,
  currentY: { value: number },
  onNewPage: () => number,
  agentName?: string,
  agentCode?: string,
  tableTitle?: string,
): void {
  let y = startY;

  // Title row if provided
  if (tableTitle) {
    drawFilledRect(pdf, startX, y, tableWidth, ROW_H, [239, 246, 255]);
    drawText(
      pdf,
      tableTitle.toUpperCase(),
      startX + CELL_PAD + 1,
      y + ROW_H - CELL_PAD - 0.5,
      8.5,
      [30, 58, 95],
      true,
    );

    // Draw borders for title row
    pdf.setDrawColor(203, 213, 225);
    pdf.setLineWidth(0.4);
    pdf.line(startX, y, startX + tableWidth, y);
    pdf.line(startX, y + ROW_H, startX + tableWidth, y + ROW_H);
    pdf.line(startX, y, startX, y + ROW_H);
    pdf.line(startX + tableWidth, y, startX + tableWidth, y + ROW_H);

    y += ROW_H;
  }

  // Header row
  let cx = startX;
  for (const col of cols) {
    drawFilledRect(pdf, cx, y, col.width, ROW_H, [248, 250, 252]);
    const maxChars = col.align === "right" ? Math.floor(col.width / 1.1) : Math.floor(col.width / 1.8);
    drawText(
      pdf,
      trunc(col.header, maxChars),
      col.align === "right" ? cx + col.width - CELL_PAD : cx + CELL_PAD,
      y + ROW_H - CELL_PAD - 0.5,
      8,
      [30, 58, 95],
      true,
      col.align,
    );
    cx += col.width;
  }

  // Header top & bottom borders, and left/right borders
  pdf.setDrawColor(203, 213, 225);
  pdf.setLineWidth(0.4);

  if (!tableTitle) {
    // Only draw header top border if there was no title row
    pdf.setDrawColor(226, 232, 240);
    pdf.setLineWidth(0.3);
    pdf.line(startX, y, startX + tableWidth, y);
    pdf.setDrawColor(203, 213, 225);
    pdf.setLineWidth(0.4);
  }

  pdf.line(startX, y + ROW_H, startX + tableWidth, y + ROW_H);
  pdf.line(startX, y, startX, y + ROW_H);
  pdf.line(startX + tableWidth, y, startX + tableWidth, y + ROW_H);

  y += ROW_H;

  if (rows.length === 0) {
    drawFilledRect(pdf, startX, y, tableWidth, ROW_H, [255, 255, 255]);
    drawText(
      pdf,
      "No data",
      startX + tableWidth / 2,
      y + ROW_H - CELL_PAD - 0.5,
      7.5,
      [148, 163, 184],
      false,
      "center",
    );

    pdf.setDrawColor(203, 213, 225);
    pdf.setLineWidth(0.4);
    pdf.line(startX, y + ROW_H, startX + tableWidth, y + ROW_H);
    pdf.line(startX, y, startX, y + ROW_H);
    pdf.line(startX + tableWidth, y, startX + tableWidth, y + ROW_H);

    y += ROW_H;
  }

  for (let ri = 0; ri < rows.length; ri++) {
    // Page break check — leave 20mm buffer at bottom
    if (y + ROW_H > PAGE_H - MARGIN_Y - 20) {
      pdf.addPage();
      y = onNewPage();

      // Reprint agent name and code continuation info if provided
      // if (agentName && agentCode) {
      //   drawText(
      //     pdf,
      //     `Agent: ${agentName.toUpperCase()} (${agentCode}) - Continued`,
      //     startX,
      //     y,
      //     7.5,
      //     [30, 58, 95],
      //     true
      //   );
      //   y += ROW_H;
      // }

      // Reprint title row if provided
      if (tableTitle) {
        drawFilledRect(pdf, startX, y, tableWidth, ROW_H, [239, 246, 255]);

        const continuationTitle =
          agentName && agentCode
            ? `${tableTitle.toUpperCase()} - ${agentName.toUpperCase()} (${agentCode})`
            : tableTitle.toUpperCase();

        drawText(
          pdf,
          continuationTitle,
          startX + CELL_PAD + 1,
          y + ROW_H - CELL_PAD - 0.5,
          8.5,
          [30, 58, 95],
          true,
        );

        pdf.setDrawColor(203, 213, 225);
        pdf.setLineWidth(0.4);
        pdf.line(startX, y, startX + tableWidth, y);
        pdf.line(startX, y + ROW_H, startX + tableWidth, y + ROW_H);
        pdf.line(startX, y, startX, y + ROW_H);
        pdf.line(startX + tableWidth, y, startX + tableWidth, y + ROW_H);

        y += ROW_H;
      }

      // Reprint column headers on the new page
      let cxHeader = startX;
      for (const col of cols) {
        drawFilledRect(pdf, cxHeader, y, col.width, ROW_H, [248, 250, 252]);
        const maxChars = col.align === "right" ? Math.floor(col.width / 1.1) : Math.floor(col.width / 1.8);
        drawText(
          pdf,
          trunc(col.header, maxChars),
          col.align === "right"
            ? cxHeader + col.width - CELL_PAD
            : cxHeader + CELL_PAD,
          y + ROW_H - CELL_PAD - 0.5,
          8,
          [30, 58, 95],
          true,
          col.align,
        );
        cxHeader += col.width;
      }

      // Repeated header top & bottom borders, and left/right borders
      pdf.setDrawColor(203, 213, 225);
      pdf.setLineWidth(0.4);

      if (!tableTitle) {
        pdf.setDrawColor(226, 232, 240);
        pdf.setLineWidth(0.3);
        pdf.line(startX, y, startX + tableWidth, y);
        pdf.setDrawColor(203, 213, 225);
        pdf.setLineWidth(0.4);
      }

      pdf.line(startX, y + ROW_H, startX + tableWidth, y + ROW_H);
      pdf.line(startX, y, startX, y + ROW_H);
      pdf.line(startX + tableWidth, y, startX + tableWidth, y + ROW_H);

      y += ROW_H;
    }

    const fillRGB: [number, number, number] =
      ri % 2 === 0 ? [248, 250, 255] : [255, 255, 255];
    cx = startX;
    for (const col of cols) {
      drawFilledRect(pdf, cx, y, col.width, ROW_H, fillRGB);
      const maxChars = col.align === "right" ? Math.floor(col.width / 1.1) : Math.floor(col.width / 1.8);
      const cellText = trunc(col.getter(rows[ri]), maxChars);
      drawText(
        pdf,
        cellText,
        col.align === "right" ? cx + col.width - CELL_PAD : cx + CELL_PAD,
        y + ROW_H - CELL_PAD - 0.5,
        7.5,
        [51, 65, 85],
        false,
        col.align,
      );
      cx += col.width;
    }

    // Row borders
    pdf.setDrawColor(203, 213, 225);
    pdf.setLineWidth(0.4);
    pdf.line(startX, y, startX, y + ROW_H);
    pdf.line(startX + tableWidth, y, startX + tableWidth, y + ROW_H);

    // Row bottom separator line (except for the last row)
    if (ri < rows.length - 1) {
      pdf.setDrawColor(226, 232, 240);
      pdf.setLineWidth(0.2);
      pdf.line(startX, y + ROW_H, startX + tableWidth, y + ROW_H);
    } else {
      // Solid bottom border for the last row
      pdf.setDrawColor(203, 213, 225);
      pdf.setLineWidth(0.4);
      pdf.line(startX, y + ROW_H, startX + tableWidth, y + ROW_H);
    }

    y += ROW_H;
  }

  currentY.value = y;
}


// ─────────────────────────────────────────────────────────────────────────────
// New / Renewal report helpers
// ─────────────────────────────────────────────────────────────────────────────

function asReportRows(value: any): any[] {
  return Array.isArray(value) ? value : [];
}

function readReportRows(
  agent: any,
  directKeys: string[],
  nestedKeys: string[] = [],
): any[] {
  for (const key of directKeys) {
    if (Array.isArray(agent?.[key])) return agent[key];
  }

  const summaries = agent?.business_summaries ?? {};
  const details = agent?.business_details;

  for (const key of nestedKeys) {
    if (Array.isArray(summaries?.[key])) {
      return summaries[key];
    }

    if (
      details &&
      !Array.isArray(details) &&
      Array.isArray(details?.[key])
    ) {
      return details[key];
    }
  }

  return [];
}

function getPDFReportBusinessData(agent: any) {
  return {
    totalSelfSummary: readReportRows(
      agent,
      ["self_business_summary", "total_self_summary"],
      ["total_self_summary"],
    ),
    totalTeamSummary: readReportRows(
      agent,
      ["team_business_summary", "total_team_summary"],
      ["total_team_summary"],
    ),

    newSelfSummary: readReportRows(
      agent,
      [
        "new_self_business_summary",
        "new_self_summary",
        "newSelfBusinessSummary",
      ],
      ["new_self_summary"],
    ),
    newTeamSummary: readReportRows(
      agent,
      [
        "new_team_business_summary",
        "new_team_summary",
        "newTeamBusinessSummary",
      ],
      ["new_team_summary"],
    ),

    renewalSelfSummary: readReportRows(
      agent,
      [
        "renewal_self_business_summary",
        "renewal_self_summary",
        "renewalSelfBusinessSummary",
      ],
      ["renewal_self_summary"],
    ),
    renewalTeamSummary: readReportRows(
      agent,
      [
        "renewal_team_business_summary",
        "renewal_team_summary",
        "renewalTeamBusinessSummary",
      ],
      ["renewal_team_summary"],
    ),

    totalDetails: readReportRows(
      agent,
      ["business_details", "total_business_details"],
      ["total_business"],
    ),
    newBusiness: readReportRows(
      agent,
      [
        "new_business",
        "new_business_details",
        "newBusiness",
        "newBusinessDetails",
      ],
      ["new_business", "new_business_details"],
    ),
    renewalBusiness: readReportRows(
      agent,
      [
        "renewal_business",
        "renewal_business_details",
        "renewalBusiness",
        "renewalBusinessDetails",
      ],
      ["renewal_business", "renewal_business_details"],
    ),
  };
}

function reportRowPlan(item: any): string {
  return String(item?.plan_name ?? item?.Plan_Name ?? "—");
}

function reportRowDate(item: any): string {
  return item?.trans_date ?? item?.Trans_Date ?? "";
}

function reportRowPolicy(item: any): string {
  return String(item?.policy_no ?? item?.Policy_No ?? "—");
}

function reportRowMember(item: any): string {
  return String(item?.member_name ?? item?.Member_Name ?? "—");
}

function reportRowAmount(item: any): number {
  return Number(item?.amount ?? item?.Amount ?? 0) || 0;
}

function reportRowCommission(item: any): number {
  return Number(item?.commission ?? item?.Commission ?? 0) || 0;
}

function reportRowsAmount(rows: any[]): number {
  return rows.reduce(
    (sum, row) => sum + reportRowAmount(row),
    0,
  );
}

function reportRowsCommission(rows: any[]): number {
  return rows.reduce(
    (sum, row) => sum + reportRowCommission(row),
    0,
  );
}

function ensureTableStartSpace(
  pdf: PDF,
  y: number,
  onNewPage: () => number,
  extraRows = 4,
): number {
  // Keep section title + column header + at least one data/empty row + total
  // together. This prevents an orphaned table header at the bottom of a page.
  const required = ROW_H * extraRows + 4;

  if (y + required > PAGE_H - MARGIN_Y - 10) {
    pdf.addPage();
    return onNewPage();
  }

  return y;
}

function drawSummarySection(
  pdf: PDF,
  title: string,
  rows: any[],
  y: number,
  onNewPage: () => number,
): number {
  const amount = reportRowsAmount(rows);
  const commission = reportRowsCommission(rows);

  const cols: ColDef[] = [
    {
      header: "Plan Name",
      width: CONTENT_W * 0.50,
      align: "left",
      getter: (r) => reportRowPlan(r),
    },
    {
      header: "Amount",
      width: CONTENT_W * 0.25,
      align: "right",
      getter: (r) => fmt(reportRowAmount(r)),
    },
    {
      header: "Commission",
      width: CONTENT_W * 0.25,
      align: "right",
      getter: (r) => fmt(reportRowCommission(r)),
    },
  ];

  y = ensureTableStartSpace(
    pdf,
    y,
    onNewPage,
    rows.length > 0 ? 4 : 5,
  );

  const tableY = { value: y };

  drawTable(
    pdf,
    rows,
    cols,
    MARGIN_X,
    y,
    CONTENT_W,
    tableY,
    onNewPage,
    undefined,
    undefined,
    title,
  );

  y = tableY.value;

  drawFilledRect(
    pdf,
    MARGIN_X,
    y,
    CONTENT_W,
    ROW_H,
    [248, 250, 255],
  );

  pdf.setDrawColor(203, 213, 225);
  pdf.setLineWidth(0.4);
  pdf.line(MARGIN_X, y, MARGIN_X + CONTENT_W, y);
  pdf.line(
    MARGIN_X,
    y + ROW_H,
    MARGIN_X + CONTENT_W,
    y + ROW_H,
  );
  pdf.line(MARGIN_X, y, MARGIN_X, y + ROW_H);
  pdf.line(
    MARGIN_X + CONTENT_W,
    y,
    MARGIN_X + CONTENT_W,
    y + ROW_H,
  );

  drawText(
    pdf,
    "Total",
    MARGIN_X + CELL_PAD,
    y + ROW_H - CELL_PAD - 0.5,
    8,
    [30, 58, 95],
    true,
  );

  drawText(
    pdf,
    fmt(amount),
    MARGIN_X + CONTENT_W * 0.75 - CELL_PAD,
    y + ROW_H - CELL_PAD - 0.5,
    8,
    [5, 150, 105],
    true,
    "right",
  );

  drawText(
    pdf,
    fmt(commission),
    MARGIN_X + CONTENT_W - CELL_PAD,
    y + ROW_H - CELL_PAD - 0.5,
    8,
    [5, 150, 105],
    true,
    "right",
  );

  return y + ROW_H + 4;
}

function drawBusinessDetailSection(
  pdf: PDF,
  title: string,
  rows: any[],
  y: number,
  onNewPage: () => number,
): number {
  const cols: ColDef[] = [
    {
      header: "Plan Name",
      width: CONTENT_W * 0.24,
      align: "left",
      getter: (r) => reportRowPlan(r),
    },
    {
      header: "Date",
      width: CONTENT_W * 0.12,
      align: "left",
      getter: (r) => fmtDate(reportRowDate(r)),
    },
    {
      header: "Policy No",
      width: CONTENT_W * 0.16,
      align: "left",
      getter: (r) => reportRowPolicy(r),
    },
    {
      header: "Member Name",
      width: CONTENT_W * 0.22,
      align: "left",
      getter: (r) =>
        reportRowMember(r).toUpperCase(),
    },
    {
      header: "Amount",
      width: CONTENT_W * 0.13,
      align: "right",
      getter: (r) => fmt(reportRowAmount(r)),
    },
    {
      header: "Commission",
      width: CONTENT_W * 0.13,
      align: "right",
      getter: (r) =>
        fmt(reportRowCommission(r)),
    },
  ];

  y = ensureTableStartSpace(
    pdf,
    y,
    onNewPage,
    rows.length > 0 ? 4 : 5,
  );

  const tableY = { value: y };

  drawTable(
    pdf,
    rows,
    cols,
    MARGIN_X,
    y,
    CONTENT_W,
    tableY,
    onNewPage,
    undefined,
    undefined,
    title,
  );

  y = tableY.value;

  const amount = reportRowsAmount(rows);
  const commission = reportRowsCommission(rows);

  drawFilledRect(
    pdf,
    MARGIN_X,
    y,
    CONTENT_W,
    ROW_H,
    [248, 250, 255],
  );

  pdf.setDrawColor(203, 213, 225);
  pdf.setLineWidth(0.4);

  pdf.line(
    MARGIN_X,
    y,
    MARGIN_X + CONTENT_W,
    y,
  );

  pdf.line(
    MARGIN_X,
    y + ROW_H,
    MARGIN_X + CONTENT_W,
    y + ROW_H,
  );

  pdf.line(
    MARGIN_X,
    y,
    MARGIN_X,
    y + ROW_H,
  );

  pdf.line(
    MARGIN_X + CONTENT_W,
    y,
    MARGIN_X + CONTENT_W,
    y + ROW_H,
  );

  drawText(
    pdf,
    "Total",
    MARGIN_X + CELL_PAD,
    y + ROW_H - CELL_PAD - 0.5,
    8,
    [30, 58, 95],
    true,
  );

  drawText(
    pdf,
    fmt(amount),
    MARGIN_X + CONTENT_W * 0.87 - CELL_PAD,
    y + ROW_H - CELL_PAD - 0.5,
    8,
    [5, 150, 105],
    true,
    "right",
  );

  drawText(
    pdf,
    fmt(commission),
    MARGIN_X + CONTENT_W - CELL_PAD,
    y + ROW_H - CELL_PAD - 0.5,
    8,
    [5, 150, 105],
    true,
    "right",
  );

  return y + ROW_H + 6;
}

// ─────────────────────────────────────────────────────────────────────────────
// Agent section renderer
// ─────────────────────────────────────────────────────────────────────────────

function estimateAgentHeight(agent: FlatAgent): number {
  const report = getPDFReportBusinessData(agent);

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

  return 120 + summaryRows * ROW_H * 6 + detailRows * ROW_H * 3 + 40;
}

function drawAgentSection(
  pdf: PDF,
  agent: FlatAgent,
  y: number,
  onNewPage: () => number,
  hideDetails: boolean = false,
  fullDetails: boolean = true,
): number {
  const report = getPDFReportBusinessData(agent);

  const grandTotal =
    agent.grand_total !== undefined
      ? Number(agent.grand_total)
      : Number(agent.self_business || 0) +
        Number(agent.team_business || 0);

  const totalSelfCommission = reportRowsCommission(
    report.totalSelfSummary,
  );
  const totalTeamCommission = reportRowsCommission(
    report.totalTeamSummary,
  );

  const summaryRows = Math.max(
    report.totalSelfSummary.length,
    report.totalTeamSummary.length,
    report.newSelfSummary.length,
    report.newTeamSummary.length,
    report.renewalSelfSummary.length,
    report.renewalTeamSummary.length,
    1,
  );

  const requiredHeight =
    34 + summaryRows * ROW_H * 2;

  if (y + Math.min(requiredHeight, 120) > PAGE_H - MARGIN_Y - 10) {
    pdf.addPage();
    y = onNewPage();
  }

  // Agent banner
  drawFilledRect(
    pdf,
    MARGIN_X,
    y,
    CONTENT_W,
    24,
    [239, 246, 255],
  );

  drawFilledRect(
    pdf,
    MARGIN_X,
    y,
    1.5,
    24,
    [30, 58, 95],
  );

  const nameText = `${agent.name.toUpperCase()} (${agent.agent_code}) · ${agent.rank}`;

  const branchName = String(
    (agent as any).branch_name ??
      (agent as any).Branch_Name ??
      (agent as any).branch ??
      (agent as any).Branch ??
      "",
  ).trim();

  drawText(
    pdf,
    trunc(nameText, branchName ? 55 : 70),
    MARGIN_X + 4,
    y + 6,
    9,
    [30, 58, 95],
    true,
  );

  if (branchName) {
    drawText(
      pdf,
      `Branch: ${trunc(branchName.toUpperCase(), 30)}`,
      MARGIN_X + CONTENT_W - 4,
      y + 6,
      8,
      [30, 41, 59],
      false,
      "right",
    );
  }

  pdf.setDrawColor(191, 219, 254);
  pdf.setLineWidth(0.2);

  pdf.line(
    MARGIN_X + 3,
    y + 8,
    MARGIN_X + CONTENT_W - 3,
    y + 8,
  );

  const col1 = MARGIN_X + 4;
  const col2 = MARGIN_X + CONTENT_W / 3 + 2;
  const col3 = MARGIN_X + (CONTENT_W * 2) / 3 + 2;

  drawText(
    pdf,
    `Self Business: ${fmt(agent.self_business)}`,
    col1,
    y + 13,
    8,
    [30, 41, 59],
  );

  drawText(
    pdf,
    `Team Business: ${fmt(agent.team_business)}`,
    col2,
    y + 13,
    8,
    [30, 41, 59],
  );

  drawText(
    pdf,
    `Total Business: ${fmt(grandTotal)}`,
    col3,
    y + 13,
    8,
    [5, 150, 105],
    true,
  );

  drawText(
    pdf,
    `Self Comm: ${fmt(totalSelfCommission)}`,
    col1,
    y + 19,
    8,
    [30, 41, 59],
  );

  drawText(
    pdf,
    `Team Comm: ${fmt(totalTeamCommission)}`,
    col2,
    y + 19,
    8,
    [30, 41, 59],
  );

  drawText(
    pdf,
    `Total Comm: ${fmt(
      totalSelfCommission + totalTeamCommission,
    )}`,
    col3,
    y + 19,
    8,
    [5, 150, 105],
    true,
  );

  y += 31;

  // Total summaries
  if (y + 30 > PAGE_H - MARGIN_Y - 10) {
    pdf.addPage();
    y = onNewPage();
  }

  drawText(
    pdf,
    "TOTAL BUSINESS",
    MARGIN_X,
    y,
    9,
    [30, 58, 95],
    true,
  );

  y += 4;

  y = drawSummarySection(
    pdf,
    "TOTAL SELF BUSINESS SUMMARY",
    report.totalSelfSummary,
    y,
    onNewPage,
  );

  y = drawSummarySection(
    pdf,
    "TOTAL TEAM BUSINESS SUMMARY",
    report.totalTeamSummary,
    y,
    onNewPage,
  );

  // New Business — only for full-detail main-member reports
  if (fullDetails && y + ROW_H * 6 > PAGE_H - MARGIN_Y - 10) {
    pdf.addPage();
    y = onNewPage();
  }

  if (fullDetails) {
  drawText(
    pdf,
    "NEW BUSINESS",
    MARGIN_X,
    y,
    9,
    [30, 58, 95],
    true,
  );

  y += 4;

  y = drawSummarySection(
    pdf,
    "NEW SELF BUSINESS SUMMARY",
    report.newSelfSummary,
    y,
    onNewPage,
  );

  y = drawSummarySection(
    pdf,
    "NEW TEAM BUSINESS SUMMARY",
    report.newTeamSummary,
    y,
    onNewPage,
  );

  if (fullDetails) {
    if (!hideDetails) {
      y = drawBusinessDetailSection(
        pdf,
        "NEW BUSINESS DETAILS",
        report.newBusiness,
        y,
        onNewPage,
      );
    }
  }

  }

  // Renewal Business — only for full-detail main-member reports
  if (fullDetails && y + ROW_H * 6 > PAGE_H - MARGIN_Y - 10) {
    pdf.addPage();
    y = onNewPage();
  }

  if (fullDetails) {
  drawText(
    pdf,
    "RENEWAL BUSINESS",
    MARGIN_X,
    y,
    9,
    [5, 95, 70],
    true,
  );

  y += 4;

  y = drawSummarySection(
    pdf,
    "RENEWAL SELF BUSINESS SUMMARY",
    report.renewalSelfSummary,
    y,
    onNewPage,
  );

  y = drawSummarySection(
    pdf,
    "RENEWAL TEAM BUSINESS SUMMARY",
    report.renewalTeamSummary,
    y,
    onNewPage,
  );

  if (!hideDetails) {
    y = drawBusinessDetailSection(
      pdf,
      "RENEWAL BUSINESS DETAILS",
      report.renewalBusiness,
      y,
      onNewPage,
    );
  }

  }

  // Legacy fallback for existing records that only contain business_details.
  if (
    !hideDetails &&
    report.totalDetails.length > 0 &&
    report.newBusiness.length === 0 &&
    report.renewalBusiness.length === 0
  ) {
    y = ensureTableStartSpace(
      pdf,
      y,
      onNewPage,
      4,
    );

    y = drawBusinessDetailSection(
      pdf,
      "BUSINESS DETAILS",
      report.totalDetails,
      y,
      onNewPage,
    );
  }

  return y + 6;
}


// ─────────────────────────────────────────────────────────────────────────────
// Combined report: main member gets FULL New/Renewal detail,
// team members keep the normal/standard report.
// ─────────────────────────────────────────────────────────────────────────────

function buildMainPersonPDFAgent(
  mainPersonBusinessData: any,
  fallbackAgent?: any,
): FlatAgent {
  const selected =
    mainPersonBusinessData?.selected_agent ??
    mainPersonBusinessData?.agent ??
    {};

  const totalSummary =
    mainPersonBusinessData?.total_summary ?? {};

  return {
    ...(fallbackAgent ?? {}),
    ...(mainPersonBusinessData ?? {}),
    ...selected,
    name:
      selected?.name ??
      selected?.Name ??
      mainPersonBusinessData?.name ??
      mainPersonBusinessData?.Name ??
      fallbackAgent?.name ??
      "Main Member",
    agent_code:
      selected?.agent_code ??
      selected?.Agent_Code ??
      mainPersonBusinessData?.agent_code ??
      mainPersonBusinessData?.Agent_Code ??
      fallbackAgent?.agent_code ??
      "—",
    rank:
      selected?.rank ??
      selected?.Rank ??
      mainPersonBusinessData?.rank ??
      mainPersonBusinessData?.Rank ??
      fallbackAgent?.rank ??
      "—",
    self_business:
      totalSummary?.Self_Business ??
      selected?.self_business ??
      mainPersonBusinessData?.self_business ??
      fallbackAgent?.self_business ??
      0,
    team_business:
      totalSummary?.Total_Team_Business ??
      selected?.team_business ??
      mainPersonBusinessData?.team_business ??
      fallbackAgent?.team_business ??
      0,
    grand_total:
      totalSummary?.Total_Business ??
      selected?.grand_total ??
      mainPersonBusinessData?.grand_total ??
      fallbackAgent?.grand_total ??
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
}

// ─────────────────────────────────────────────────────────────────────────────
// Team Business report renderer — mirrors the on-screen preview in
// components/collectors/teamBusiness/PreviewReport.tsx. All sizes are the
// preview's CSS pixel values scaled from its 730px content width to CONTENT_W.
// ─────────────────────────────────────────────────────────────────────────────

type RGB = [number, number, number];

type TBPDF = PDF & {
  roundedRect(
    x: number,
    y: number,
    w: number,
    h: number,
    rx: number,
    ry: number,
    style?: string,
  ): void;
  circle(x: number, y: number, r: number, style?: string): void;
  splitTextToSize(text: string, maxWidth: number): string[];
};

const TB_PX = CONTENT_W / 730;
const tbPx = (n: number) => n * TB_PX;
const tbPt = (n: number) => (n * TB_PX) / 0.3528;

const TB_C: Record<string, RGB> = {
  navy: [30, 58, 95],
  text: [51, 65, 85],
  dark: [30, 41, 59],
  green: [5, 150, 105],
  muted: [148, 163, 184],
  slate: [100, 116, 139],
  white: [255, 255, 255],
  border: [203, 213, 225],
  headBg: [248, 250, 252],
  rowEven: [248, 250, 255],
  rowOdd: [255, 255, 255],
  bannerBg: [239, 246, 255],
  bannerBorder: [147, 197, 253],
  bannerDivider: [191, 219, 254],
  newBg: [248, 251, 255],
  newBorder: [191, 219, 254],
  renewalBg: [247, 255, 251],
  renewalBorder: [167, 243, 208],
  renewalTitle: [6, 95, 70],
};

const TB_FS = {
  cell: tbPt(12),
  label: tbPt(13),
  name: tbPt(15),
  org: tbPt(18),
  orgSub: tbPt(13),
  title: tbPt(12),
  mainLabel: tbPt(11),
};

const TB_CELL_PX = tbPx(8);
const TB_CELL_PY = tbPx(6);
const TB_LINE_H = tbPx(18);
const TB_ROW_H = TB_CELL_PY * 2 + TB_LINE_H;
const TB_BORDER_W = tbPx(1);
const TB_LABEL_H = tbPx(13 * 1.5);
const TB_LABEL_GAP = tbPx(4);

const tbBaseline = (top: number, lineH: number, sizePt: number) =>
  top + lineH / 2 + sizePt * 0.3528 * 0.35;

function tbFit(pdf: PDF, text: string, maxW: number): string {
  if (pdf.getTextWidth(text) <= maxW) return text;
  let t = text;
  while (t.length > 1 && pdf.getTextWidth(`${t}…`) > maxW) t = t.slice(0, -1);
  return `${t}…`;
}

const tbRupeeCache = new Map<
  string,
  { data: string; ratio: number; alias: string }
>();

// Standard PDF fonts have no ₹ glyph, so it is rasterised once per colour.
function tbRupeeGlyph(color: RGB, bold: boolean) {
  const key = `${color.join("-")}-${bold ? "b" : "n"}`;
  const cached = tbRupeeCache.get(key);
  if (cached) return cached;
  if (typeof document === "undefined") return null;

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const size = 200;
  const font = `${bold ? "bold " : ""}${size}px monospace`;
  ctx.font = font;
  const w = Math.ceil(ctx.measureText("₹").width) + 4;
  canvas.width = w;
  canvas.height = size;
  ctx.font = font;
  ctx.fillStyle = `rgb(${color.join(",")})`;
  ctx.textBaseline = "alphabetic";
  ctx.fillText("₹", 2, size * 0.78);

  const glyph = {
    data: canvas.toDataURL("image/png"),
    ratio: w / size,
    alias: `tb-rupee-${key}`,
  };
  tbRupeeCache.set(key, glyph);
  return glyph;
}

function tbMoney(
  pdf: PDF,
  value: string | number | undefined | null,
  x: number,
  baseline: number,
  sizePt: number,
  color: RGB,
  bold: boolean,
  align: "left" | "right",
): void {
  const raw = typeof value === "string" ? parseFloat(value) : Number(value);
  const num = isNaN(raw) ? 0 : raw;
  const numStr = num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  pdf.setFont("courier", bold ? "bold" : "normal");
  pdf.setFontSize(sizePt);
  pdf.setTextColor(...color);

  const numW = pdf.getTextWidth(numStr);
  const em = sizePt * 0.3528;
  const glyph = tbRupeeGlyph(color, bold);
  const prefix = glyph ? "" : "Rs.";
  const prefixW = glyph ? em * glyph.ratio : pdf.getTextWidth(prefix);

  const numX = align === "right" ? x - numW : x + prefixW;
  const symX = numX - prefixW;

  if (glyph) {
    pdf.addImage(
      glyph.data,
      "PNG",
      symX,
      baseline - em * 0.78,
      prefixW,
      em,
      glyph.alias,
    );
  } else {
    pdf.text(prefix, symX, baseline);
  }
  pdf.text(numStr, numX, baseline);
}

interface TBContainer {
  x: number;
  w: number;
  startY: number;
  first: boolean;
  fill: RGB;
  stroke: RGB;
  radius: number;
  layer: number;
}

/**
 * Lays content out top-to-bottom, buffering draw calls per page so container
 * backgrounds (cards / business boxes) are painted beneath their content even
 * when a container spans several pages.
 */
class TBLayout {
  y: number;
  readonly bottom = PAGE_H - MARGIN_Y;
  private layers: Array<Array<() => void>> = [[], [], []];
  private containers: TBContainer[] = [];

  constructor(
    readonly pdf: TBPDF,
    startY: number,
  ) {
    this.y = startY;
  }

  add(layer: number, fn: () => void) {
    this.layers[layer].push(fn);
  }

  fits(h: number) {
    return this.y + h <= this.bottom;
  }

  ensure(h: number) {
    if (!this.fits(h)) this.newPage();
  }

  newPage() {
    const segEnd = Math.min(this.y + 1.5, this.bottom + 2);
    for (const c of this.containers) this.emitSegment(c, segEnd, false);
    this.flush();
    this.pdf.addPage();
    this.y = MARGIN_Y;
    for (const c of this.containers) {
      c.startY = this.y;
      c.first = false;
    }
    this.y += this.containers.length * 2.5;
  }

  flush() {
    for (const layer of this.layers) {
      for (const fn of layer) fn();
      layer.length = 0;
    }
  }

  open(x: number, w: number, fill: RGB, stroke: RGB, radius: number) {
    this.containers.push({
      x,
      w,
      startY: this.y,
      first: true,
      fill,
      stroke,
      radius,
      layer: Math.min(this.containers.length, 1),
    });
  }

  close() {
    const c = this.containers.pop();
    if (c) this.emitSegment(c, this.y, true);
  }

  private emitSegment(c: TBContainer, endY: number, last: boolean) {
    const { x, w, startY, first, fill, stroke, radius } = c;
    const pdf = this.pdf;
    this.add(c.layer, () => {
      const h = endY - startY;
      if (h <= 0) return;
      pdf.setLineWidth(TB_BORDER_W);
      if (first && last) {
        pdf.setFillColor(...fill);
        pdf.setDrawColor(...stroke);
        pdf.roundedRect(x, startY, w, h, radius, radius, "FD");
        return;
      }
      drawFilledRect(pdf, x, startY, w, h, fill);
      pdf.setDrawColor(...stroke);
      pdf.setLineWidth(TB_BORDER_W);
      pdf.line(x, startY, x, endY);
      pdf.line(x + w, startY, x + w, endY);
      if (first) pdf.line(x, startY, x + w, startY);
      if (last) pdf.line(x, endY, x + w, endY);
    });
  }
}

function tbCellBox(
  pdf: PDF,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: RGB,
): void {
  pdf.setLineWidth(TB_BORDER_W);
  drawFilledRect(pdf, x, y, w, h, fill, TB_C.border);
}

function tbCellText(
  pdf: PDF,
  lines: string[],
  x: number,
  y: number,
  w: number,
  h: number,
  align: "left" | "right" | "center",
  opts: {
    font?: "helvetica" | "courier";
    style?: "normal" | "bold" | "italic";
    color?: RGB;
  } = {},
): void {
  pdf.setFont(opts.font ?? "helvetica", opts.style ?? "normal");
  pdf.setFontSize(TB_FS.cell);
  pdf.setTextColor(...(opts.color ?? TB_C.text));
  const top = y + (h - lines.length * TB_LINE_H) / 2;
  lines.forEach((line, i) => {
    const base = tbBaseline(top + i * TB_LINE_H, TB_LINE_H, TB_FS.cell);
    if (align === "right") {
      pdf.text(line, x + w - TB_CELL_PX, base, { align: "right" });
    } else if (align === "center") {
      pdf.text(line, x + w / 2, base, { align: "center" });
    } else {
      pdf.text(line, x + TB_CELL_PX, base);
    }
  });
}

function tbHeaderRow(
  pdf: PDF,
  x: number,
  y: number,
  widths: number[],
  headers: string[],
  aligns: Array<"left" | "right">,
): void {
  let cx = x;
  headers.forEach((header, i) => {
    tbCellBox(pdf, cx, y, widths[i], TB_ROW_H, TB_C.headBg);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(TB_FS.cell);
    const text = tbFit(pdf, header, widths[i] - TB_CELL_PX * 2);
    tbCellText(pdf, [text], cx, y, widths[i], TB_ROW_H, aligns[i], {
      style: "bold",
      color: TB_C.navy,
    });
    cx += widths[i];
  });
}

function tbEmptyRow(pdf: PDF, x: number, y: number, w: number): void {
  tbCellBox(pdf, x, y, w, TB_ROW_H, TB_C.white);
  tbCellText(pdf, ["No data available"], x, y, w, TB_ROW_H, "center", {
    style: "italic",
    color: TB_C.muted,
  });
}

function tbMoneyCell(
  pdf: PDF,
  value: number,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: RGB,
  total = false,
): void {
  tbCellBox(pdf, x, y, w, h, fill);
  tbMoney(
    pdf,
    value,
    x + w - TB_CELL_PX,
    tbBaseline(y, h, TB_FS.cell),
    TB_FS.cell,
    total ? TB_C.green : TB_C.text,
    total,
    "right",
  );
}

function tbSectionLabel(
  pdf: PDF,
  text: string,
  x: number,
  y: number,
  color: RGB = TB_C.navy,
  sizePt: number = TB_FS.label,
  lineH: number = TB_LABEL_H,
  letterSpacingEm = 0.03,
): void {
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(sizePt);
  pdf.setTextColor(...color);
  pdf.text(text.toUpperCase(), x, tbBaseline(y, lineH, sizePt), {
    charSpace: sizePt * 0.3528 * letterSpacingEm,
  });
}

function tbSummaryPair(
  L: TBLayout,
  x: number,
  w: number,
  left: { title: string; rows: any[] },
  right: { title: string; rows: any[] },
): void {
  const pdf = L.pdf;
  const gap = tbPx(12);
  const halfW = (w - gap) / 2;
  const xs = [x, x + halfW + gap];
  const widths = [halfW * 0.36, halfW * 0.31, halfW * 0.33];

  const sides = [left, right].map((s) => ({
    ...s,
    amount: reportRowsAmount(s.rows),
    commission: reportRowsCommission(s.rows),
    count: s.rows.length > 0 ? s.rows.length + 1 : 1,
  }));

  L.ensure(TB_LABEL_H + TB_LABEL_GAP + TB_ROW_H * 3);

  const labelY = L.y;
  L.add(2, () =>
    sides.forEach((s, i) => tbSectionLabel(pdf, s.title, xs[i], labelY)),
  );
  L.y += TB_LABEL_H + TB_LABEL_GAP;

  const drawHead = () => {
    const hy = L.y;
    L.add(2, () =>
      xs.forEach((bx) =>
        tbHeaderRow(
          pdf,
          bx,
          hy,
          widths,
          ["Plan Name", "Amount", "Commission"],
          ["left", "right", "right"],
        ),
      ),
    );
    L.y += TB_ROW_H;
  };

  drawHead();

  const rowCount = Math.max(...sides.map((s) => s.count));
  for (let i = 0; i < rowCount; i++) {
    if (!L.fits(TB_ROW_H)) {
      L.newPage();
      drawHead();
    }

    const ry = L.y;
    sides.forEach((s, si) => {
      const bx = xs[si];

      if (s.rows.length === 0) {
        if (i === 0) L.add(2, () => tbEmptyRow(pdf, bx, ry, halfW));
        return;
      }

      if (i < s.rows.length) {
        const row = s.rows[i];
        const fill = i % 2 === 0 ? TB_C.rowEven : TB_C.rowOdd;
        L.add(2, () => {
          tbCellBox(pdf, bx, ry, widths[0], TB_ROW_H, fill);
          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(TB_FS.cell);
          const plan = tbFit(
            pdf,
            reportRowPlan(row),
            widths[0] - TB_CELL_PX * 2,
          );
          tbCellText(pdf, [plan], bx, ry, widths[0], TB_ROW_H, "left");
          tbMoneyCell(
            pdf,
            reportRowAmount(row),
            bx + widths[0],
            ry,
            widths[1],
            TB_ROW_H,
            fill,
          );
          tbMoneyCell(
            pdf,
            reportRowCommission(row),
            bx + widths[0] + widths[1],
            ry,
            widths[2],
            TB_ROW_H,
            fill,
          );
        });
        return;
      }

      if (i === s.rows.length) {
        L.add(2, () => {
          tbCellBox(pdf, bx, ry, widths[0], TB_ROW_H, TB_C.rowEven);
          tbCellText(pdf, ["Total"], bx, ry, widths[0], TB_ROW_H, "left", {
            style: "bold",
            color: TB_C.navy,
          });
          tbMoneyCell(
            pdf,
            s.amount,
            bx + widths[0],
            ry,
            widths[1],
            TB_ROW_H,
            TB_C.rowEven,
            true,
          );
          tbMoneyCell(
            pdf,
            s.commission,
            bx + widths[0] + widths[1],
            ry,
            widths[2],
            TB_ROW_H,
            TB_C.rowEven,
            true,
          );
        });
      }
    });

    L.y += TB_ROW_H;
  }
}

function tbDetailsTable(
  L: TBLayout,
  x: number,
  w: number,
  title: string,
  rows: any[],
): void {
  const pdf = L.pdf;
  const headers = [
    "Plan Name",
    "Trans. Date",
    "Policy No",
    "Member Name",
    "Amount",
    "Commission",
  ];
  const aligns: Array<"left" | "right"> = [
    "left",
    "left",
    "left",
    "left",
    "right",
    "right",
  ];
  const widths = [0.2, 0.13, 0.17, 0.22, 0.14, 0.14].map((p) => w * p);
  const colX = widths.map(
    (_, i) => x + widths.slice(0, i).reduce((a, b) => a + b, 0),
  );

  L.y += tbPx(12);
  L.ensure(TB_LABEL_H + TB_LABEL_GAP + TB_ROW_H * 3);

  const labelY = L.y;
  L.add(2, () => tbSectionLabel(pdf, title, x, labelY));
  L.y += TB_LABEL_H + TB_LABEL_GAP;

  const drawHead = () => {
    const hy = L.y;
    L.add(2, () => tbHeaderRow(pdf, x, hy, widths, headers, aligns));
    L.y += TB_ROW_H;
  };

  drawHead();

  if (rows.length === 0) {
    const ry = L.y;
    L.add(2, () => tbEmptyRow(pdf, x, ry, w));
    L.y += TB_ROW_H;
    return;
  }

  const wrap = (
    text: string,
    colW: number,
    font: "helvetica" | "courier",
  ): string[] => {
    pdf.setFont(font, "normal");
    pdf.setFontSize(TB_FS.cell);
    const lines = pdf.splitTextToSize(text, colW - TB_CELL_PX * 2);
    return lines.length > 0 ? lines : [""];
  };

  rows.forEach((row, idx) => {
    const plan = wrap(reportRowPlan(row), widths[0], "helvetica");
    const policy = wrap(reportRowPolicy(row), widths[2], "courier");
    const member = wrap(
      reportRowMember(row).toUpperCase(),
      widths[3],
      "helvetica",
    );
    const h =
      TB_CELL_PY * 2 +
      TB_LINE_H * Math.max(plan.length, policy.length, member.length, 1);

    if (!L.fits(h)) {
      L.newPage();
      drawHead();
    }

    const ry = L.y;
    const fill = idx % 2 === 0 ? TB_C.rowEven : TB_C.rowOdd;
    const date = row ? reportRowDate(row) : "";

    L.add(2, () => {
      tbCellBox(pdf, colX[0], ry, widths[0], h, fill);
      tbCellText(pdf, plan, colX[0], ry, widths[0], h, "left");

      tbCellBox(pdf, colX[1], ry, widths[1], h, fill);
      tbCellText(
        pdf,
        [date ? fmtDate(date).replace(/^-$/, "—") : "—"],
        colX[1],
        ry,
        widths[1],
        h,
        "left",
      );

      tbCellBox(pdf, colX[2], ry, widths[2], h, fill);
      tbCellText(pdf, policy, colX[2], ry, widths[2], h, "left", {
        font: "courier",
      });

      tbCellBox(pdf, colX[3], ry, widths[3], h, fill);
      tbCellText(pdf, member, colX[3], ry, widths[3], h, "left");

      tbMoneyCell(pdf, reportRowAmount(row), colX[4], ry, widths[4], h, fill);
      tbMoneyCell(
        pdf,
        reportRowCommission(row),
        colX[5],
        ry,
        widths[5],
        h,
        fill,
      );
    });

    L.y += h;
  });

  if (!L.fits(TB_ROW_H)) {
    L.newPage();
    drawHead();
  }

  const ty = L.y;
  const amount = reportRowsAmount(rows);
  const commission = reportRowsCommission(rows);
  const labelW = widths[0] + widths[1] + widths[2] + widths[3];

  L.add(2, () => {
    tbCellBox(pdf, x, ty, labelW, TB_ROW_H, TB_C.rowEven);
    tbCellText(pdf, ["Total"], x, ty, labelW, TB_ROW_H, "left", {
      style: "bold",
      color: TB_C.navy,
    });
    tbMoneyCell(
      pdf,
      amount,
      colX[4],
      ty,
      widths[4],
      TB_ROW_H,
      TB_C.rowEven,
      true,
    );
    tbMoneyCell(
      pdf,
      commission,
      colX[5],
      ty,
      widths[5],
      TB_ROW_H,
      TB_C.rowEven,
      true,
    );
  });

  L.y += TB_ROW_H;
}

const TB_BANNER = {
  padX: tbPx(12),
  padY: tbPx(10),
  gap: tbPx(6),
  nameLH: tbPx(15 * 1.5),
  rowLH: tbPx(18),
  rowGap: tbPx(8),
};

const TB_BANNER_H =
  TB_BANNER.padY * 2 +
  TB_BANNER.nameLH +
  TB_BANNER.gap * 2 +
  TB_BORDER_W +
  TB_BANNER.rowLH * 2 +
  TB_BANNER.rowGap;

function tbBanner(
  L: TBLayout,
  x: number,
  w: number,
  agent: any,
  values: {
    self: number | string;
    team: number | string;
    total: number;
    selfComm: number;
    teamComm: number;
  },
): void {
  const pdf = L.pdf;
  const top = L.y;
  const { padX, padY, gap, nameLH, rowLH, rowGap } = TB_BANNER;

  L.add(2, () => {
    pdf.setLineWidth(TB_BORDER_W);
    pdf.setFillColor(...TB_C.bannerBg);
    pdf.setDrawColor(...TB_C.bannerBorder);
    pdf.roundedRect(x, top, w, TB_BANNER_H, tbPx(6), tbPx(6), "FD");

    const nameTop = top + padY;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(TB_FS.name);
    pdf.setTextColor(...TB_C.navy);
    const nameText = tbFit(
      pdf,
      `${String(agent?.name ?? "").toUpperCase()} (${
        agent?.agent_code ?? "—"
      }) · ${agent?.rank ?? "—"}`,
      w - padX * 2,
    );
    pdf.text(nameText, x + padX, tbBaseline(nameTop, nameLH, TB_FS.name));

    const dividerY = nameTop + nameLH + gap;
    pdf.setDrawColor(...TB_C.bannerDivider);
    pdf.setLineWidth(TB_BORDER_W);
    pdf.line(x + padX, dividerY, x + w - padX, dividerY);

    const gridTop = dividerY + TB_BORDER_W + gap;
    const colGap = tbPx(16);
    const colW = (w - padX * 2 - colGap * 2) / 3;

    const cells: Array<[string, number | string, boolean]> = [
      ["Self Business:", values.self, false],
      ["Team Business:", values.team, false],
      ["Total Business:", values.total, true],
      ["Self Commission:", values.selfComm, false],
      ["Team Commission:", values.teamComm, false],
      ["Total Commission:", values.selfComm + values.teamComm, true],
    ];

    cells.forEach(([label, value, highlight], i) => {
      const cx = x + padX + (i % 3) * (colW + colGap);
      const base = tbBaseline(
        gridTop + Math.floor(i / 3) * (rowLH + rowGap),
        rowLH,
        TB_FS.cell,
      );
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(TB_FS.cell);
      pdf.setTextColor(...TB_C.dark);
      pdf.text(label, cx, base);
      const labelW = pdf.getTextWidth(`${label} `);
      tbMoney(
        pdf,
        value,
        cx + labelW,
        base,
        TB_FS.cell,
        highlight ? TB_C.green : TB_C.dark,
        highlight,
        "left",
      );
    });
  });

  L.y += TB_BANNER_H;
}

function tbBusinessBox(
  L: TBLayout,
  x: number,
  w: number,
  cfg: {
    heading: string;
    headingColor: RGB;
    fill: RGB;
    stroke: RGB;
    selfTitle: string;
    selfRows: any[];
    teamTitle: string;
    teamRows: any[];
    detailTitle: string;
    detailRows: any[];
    showDetails: boolean;
  },
): void {
  const pdf = L.pdf;
  const pad = tbPx(10);
  const headingH = tbPx(13 * 1.5);

  L.ensure(pad + headingH + tbPx(8) + TB_LABEL_H + TB_LABEL_GAP + TB_ROW_H * 3);
  L.open(x, w, cfg.fill, cfg.stroke, tbPx(6));
  L.y += pad;

  const headingY = L.y;
  L.add(2, () =>
    tbSectionLabel(
      pdf,
      cfg.heading,
      x + pad,
      headingY,
      cfg.headingColor,
      TB_FS.label,
      headingH,
      0,
    ),
  );
  L.y += headingH + tbPx(8);

  tbSummaryPair(
    L,
    x + pad,
    w - pad * 2,
    { title: cfg.selfTitle, rows: cfg.selfRows },
    { title: cfg.teamTitle, rows: cfg.teamRows },
  );

  if (cfg.showDetails) {
    tbDetailsTable(L, x + pad, w - pad * 2, cfg.detailTitle, cfg.detailRows);
  }

  L.y += pad;
  L.close();
  L.y += tbPx(12);
}

function tbAgentSection(
  L: TBLayout,
  agent: FlatAgent,
  fullDetails: boolean,
  hideDetails: boolean,
): void {
  const report = getPDFReportBusinessData(agent);
  const a: any = agent;

  const grandTotal =
    a.grand_total !== undefined
      ? Number(a.grand_total)
      : Number(a.self_business || 0) + Number(a.team_business || 0);

  const cardPad = tbPx(16);
  const innerX = MARGIN_X + cardPad;
  const innerW = CONTENT_W - cardPad * 2;

  L.y += tbPx(8);
  L.ensure(
    cardPad +
      TB_BANNER_H +
      tbPx(12) +
      TB_LABEL_H +
      TB_LABEL_GAP +
      TB_ROW_H * 3,
  );

  L.open(MARGIN_X, CONTENT_W, TB_C.white, TB_C.border, tbPx(8));
  L.y += cardPad;

  tbBanner(L, innerX, innerW, a, {
    self: a.self_business ?? 0,
    team: a.team_business ?? 0,
    total: isNaN(grandTotal) ? 0 : grandTotal,
    selfComm: reportRowsCommission(report.totalSelfSummary),
    teamComm: reportRowsCommission(report.totalTeamSummary),
  });
  L.y += tbPx(12);

  tbSummaryPair(
    L,
    innerX,
    innerW,
    { title: "Total Self Business Summary", rows: report.totalSelfSummary },
    { title: "Total Team Business Summary", rows: report.totalTeamSummary },
  );
  L.y += tbPx(12);

  if (fullDetails) {
    tbBusinessBox(L, innerX, innerW, {
      heading: "NEW BUSINESS",
      headingColor: TB_C.navy,
      fill: TB_C.newBg,
      stroke: TB_C.newBorder,
      selfTitle: "New Self Business Summary",
      selfRows: report.newSelfSummary,
      teamTitle: "New Team Business Summary",
      teamRows: report.newTeamSummary,
      detailTitle: "New Business Details",
      detailRows: report.newBusiness,
      showDetails: !hideDetails,
    });

    tbBusinessBox(L, innerX, innerW, {
      heading: "RENEWAL BUSINESS",
      headingColor: TB_C.renewalTitle,
      fill: TB_C.renewalBg,
      stroke: TB_C.renewalBorder,
      selfTitle: "Renewal Self Business Summary",
      selfRows: report.renewalSelfSummary,
      teamTitle: "Renewal Team Business Summary",
      teamRows: report.renewalTeamSummary,
      detailTitle: "Renewal Business Details",
      detailRows: report.renewalBusiness,
      showDetails: !hideDetails,
    });
  }

  if (
    !hideDetails &&
    report.totalDetails.length > 0 &&
    report.newBusiness.length === 0 &&
    report.renewalBusiness.length === 0
  ) {
    L.y += tbPx(12);
    tbDetailsTable(L, innerX, innerW, "Business Details", report.totalDetails);
  }

  L.y += cardPad;
  L.close();
  L.y += tbPx(12);
}

async function tbLoadRoundLogo(): Promise<string | null> {
  const src = await loadLogoBase64();
  if (!src || typeof document === "undefined") return src;

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const size = 240;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(src);
        return;
      }
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      const scale = Math.max(size / img.width, size / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

function tbPageHeader(
  pdf: TBPDF,
  logo: string | null,
  orgName: string,
  orgAddress: string,
  orgEmail: string,
  fromDate: string,
  toDate: string,
): number {
  const y0 = MARGIN_Y;
  const circleD = tbPx(75);
  const gap = tbPx(20);
  const maxTextW = CONTENT_W - (logo ? circleD + gap : 0);

  pdf.setFont("times", "bold");
  pdf.setFontSize(TB_FS.org);
  const nameText = tbFit(pdf, orgName, maxTextW);
  const nameW = pdf.getTextWidth(nameText);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(TB_FS.orgSub);
  const addrText = tbFit(pdf, orgAddress, maxTextW);
  const emailText = tbFit(pdf, `Email: ${orgEmail}`, maxTextW);
  const textW = Math.max(
    nameW,
    pdf.getTextWidth(addrText),
    pdf.getTextWidth(emailText),
  );

  const groupW = (logo ? circleD + gap : 0) + textW;
  const gx = MARGIN_X + (CONTENT_W - groupW) / 2;

  const nameLH = tbPx(18 * 1.2);
  const subLH = tbPx(13 * 1.5);
  const textH = nameLH + tbPx(2) + subLH * 2;
  const blockH = Math.max(logo ? circleD : 0, textH);

  if (logo) {
    const cx = gx + circleD / 2;
    const cy = y0 + blockH / 2;
    pdf.setFillColor(...TB_C.white);
    pdf.setDrawColor(...TB_C.bannerBorder);
    pdf.setLineWidth(tbPx(1.5));
    pdf.circle(cx, cy, circleD / 2 - tbPx(0.75), "FD");
    const imgD = tbPx(60);
    try {
      pdf.addImage(logo, "PNG", cx - imgD / 2, cy - imgD / 2, imgD, imgD, "tb-logo");
    } catch (err) {
      console.error("Error drawing logo", err);
    }
  }

  const tx = logo ? gx + circleD + gap : gx;
  let ty = y0 + (blockH - textH) / 2;

  pdf.setFont("times", "bold");
  pdf.setFontSize(TB_FS.org);
  pdf.setTextColor(...TB_C.navy);
  pdf.text(nameText, tx, tbBaseline(ty, nameLH, TB_FS.org));
  ty += nameLH + tbPx(2);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(TB_FS.orgSub);
  pdf.setTextColor(...TB_C.slate);
  pdf.text(addrText, tx, tbBaseline(ty, subLH, TB_FS.orgSub));
  ty += subLH;
  pdf.text(emailText, tx, tbBaseline(ty, subLH, TB_FS.orgSub));

  let y = y0 + blockH + tbPx(15);

  drawFilledRect(pdf, MARGIN_X, y, CONTENT_W, tbPx(3), TB_C.navy);
  y += tbPx(3) + tbPx(1);
  drawFilledRect(pdf, MARGIN_X, y, CONTENT_W, tbPx(1), TB_C.bannerBorder);
  y += tbPx(1) + tbPx(12);

  const title = `COLLECTOR TEAM BUSINESS REPORT ( ${fromDate} TO ${toDate})`;
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(TB_FS.title);
  pdf.setTextColor(...TB_C.navy);
  const charSpace = tbPx(12 * 0.15);
  const titleW = pdf.getTextWidth(title) + charSpace * (title.length - 1);
  pdf.text(
    title,
    MARGIN_X + (CONTENT_W - titleW) / 2,
    tbBaseline(y, TB_LINE_H, TB_FS.title),
    { charSpace },
  );

  return y + TB_LINE_H + tbPx(14);
}

export interface CombinedTeamBusinessPDFOptions {
  mainPersonBusinessData: any;
  mainPersonAgent?: FlatAgent | null;
  teamAgents: FlatAgent[];
  onProgress?: (percent: number) => void;
  title?: string;
  orgName?: string;
  orgAddress?: string;
  orgEmail?: string;
  fromDate?: string;
  toDate?: string;
  hideDetails?: boolean;
}

export async function generateTeamBusinessWithMainPersonPDF(
  options: CombinedTeamBusinessPDFOptions,
): Promise<void> {
  const {
    mainPersonBusinessData,
    mainPersonAgent,
    teamAgents,
    onProgress,
    title = "Collector_Team_Business_Report",
    orgName = "",
    orgAddress = "",
    orgEmail = "",
    fromDate = "",
    toDate = "",
    hideDetails = false,
  } = options;

  const logo = await tbLoadRoundLogo();

  const { default: jsPDF } = await import("jspdf");

  const pdf = new jsPDF({
    unit: "mm",
    format: "a4",
    orientation: "portrait",
  }) as unknown as TBPDF;

  const L = new TBLayout(
    pdf,
    tbPageHeader(pdf, logo, orgName, orgAddress, orgEmail, fromDate, toDate),
  );

  const mainAgent =
    mainPersonAgent ??
    buildMainPersonPDFAgent(
      mainPersonBusinessData,
    );

  // Main member: full total + New + Renewal + transaction details.
  if (mainAgent) {
    const labelH = tbPx(11 * 1.5);
    L.ensure(labelH + tbPx(6) + TB_BANNER_H + TB_ROW_H * 4);
    const labelY = L.y;
    L.add(2, () =>
      tbSectionLabel(
        pdf,
        "Main Member — Full Business Details",
        MARGIN_X,
        labelY,
        TB_C.navy,
        TB_FS.mainLabel,
        labelH,
        0.08,
      ),
    );
    L.y += labelH + tbPx(6);

    tbAgentSection(L, mainAgent, true, hideDetails);
    L.y += tbPx(16);
  }

  // Team members: standard/normal details only.
  for (let i = 0; i < teamAgents.length; i++) {
    tbAgentSection(L, teamAgents[i], false, hideDetails);

    const completed =
      i + 1 + (mainAgent ? 1 : 0);

    onProgress?.(
      Math.round(
        (completed /
          Math.max(
            teamAgents.length +
              (mainAgent ? 1 : 0),
            1,
          )) *
          100,
      ),
    );

    if ((i + 1) % 10 === 0) {
      await new Promise<void>((resolve) =>
        setTimeout(resolve, 0),
      );
    }
  }

  L.flush();
  pdf.save(`${title}.pdf`);
}

// ─────────────────────────────────────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────────────────────────────────────

export interface GeneratePDFOptions {
  /** Called with 0–100 as each agent is rendered. */
  onProgress?: (percent: number) => void;
  title?: string;
  baseTitle?: string;
  orgName?: string;
  orgAddress?: string;
  orgEmail?: string;
  fromDate?: string;
  toDate?: string;
  hideDetails?: boolean;
}

/**
 * Generates a PDF from a flat agent list using **pure jsPDF vector text**.
 *
 * - Zero canvas / bitmap allocations — no html2canvas needed
 * - O(1) memory — each page is streamed into the PDF buffer and released
 * - Works for 10,000+ agents without crashing
 * - Yields to the event loop every 10 agents so the UI stays responsive
 */
export async function generatePDF(
  agents: FlatAgent[],
  options: GeneratePDFOptions = {},
): Promise<void> {
  const {
    onProgress,
    title = "Collector_Team_Business_Report",
    baseTitle,
    orgName = "",
    orgAddress = "",
    orgEmail = "",
    fromDate = "",
    toDate = "",
    hideDetails = false,
  } = options;

  // Pre-load corporate logo once to reuse across page headers
  const logoBase64 = await loadLogoBase64();

  // Dynamic import — keeps jsPDF out of the main bundle
  const { default: jsPDF } = await import("jspdf");

  const pdf = new jsPDF({
    unit: "mm",
    format: "a4",
    orientation: "portrait",
  }) as unknown as PDF;

  let isFirstPage = true;

  const resetPageY = () => {
    // Called at the top of every new page to reset cursor and draw page header
    return drawPageHeader(
      pdf,
      MARGIN_Y,
      orgName,
      orgAddress,
      orgEmail,
      logoBase64,
      fromDate,
      toDate,
      baseTitle,
    );
  };

  let y = drawPageHeader(
    pdf,
    MARGIN_Y,
    orgName,
    orgAddress,
    orgEmail,
    logoBase64,
    fromDate,
    toDate,
    baseTitle,
  );
  isFirstPage = false;

  for (let i = 0; i < agents.length; i++) {
    const agent = agents[i];

    // If remaining space on the current page is less than 40mm, move to new page
    if (y + 40 > PAGE_H - MARGIN_Y) {
      pdf.addPage();
      y = resetPageY();
    }

    y = drawAgentSection(pdf, agent, y, resetPageY, hideDetails);

    // Report progress
    onProgress?.(Math.round(((i + 1) / agents.length) * 100));

    // Yield to event loop every 10 agents so React can update the progress UI
    if ((i + 1) % 10 === 0) {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
  }

  pdf.save(`${title}.pdf`);
  void isFirstPage; // silence unused-var warning
}

// Keep old export name for backward compat — it now delegates to generatePDF
export { generatePDF as generateChunkedPDF };
export type { GeneratePDFOptions as ChunkedPDFOptions };

// ─────────────────────────────────────────────────────────────────────────────
// Collector Payout Voucher PDF
// Mirrors the Collector Payout preview: agent banner (with branch) followed by
// Self / Team business summary tables side by side.
// ─────────────────────────────────────────────────────────────────────────────

export interface PayoutVoucherPDFOptions {
  onProgress?: (percent: number) => void;
  title?: string;
  baseTitle?: string;
  orgName?: string;
  orgAddress?: string;
  orgEmail?: string;
}

const PAYOUT_BORDER: [number, number, number] = [203, 213, 225];
const PAYOUT_HEAD_BG: [number, number, number] = [248, 250, 252];
const PAYOUT_ROW_EVEN: [number, number, number] = [248, 250, 255];
const PAYOUT_ROW_ODD: [number, number, number] = [255, 255, 255];
const PAYOUT_NAVY: [number, number, number] = [30, 58, 95];
const PAYOUT_TEXT: [number, number, number] = [51, 65, 85];
const PAYOUT_DARK: [number, number, number] = [30, 41, 59];
const PAYOUT_GREEN: [number, number, number] = [5, 150, 105];
const PAYOUT_MUTED: [number, number, number] = [148, 163, 184];

const payoutSum = (rows: any[], key: "amount" | "commission") =>
  rows.reduce((total, row) => total + (Number(row?.[key]) || 0), 0);

function drawLabelValue(
  pdf: PDF,
  label: string,
  value: string,
  x: number,
  y: number,
  highlight = false,
): void {
  drawText(pdf, label, x, y, 8, PAYOUT_DARK, true);
  pdf.setFontSize(8);
  pdf.setFont("helvetica", "bold");
  const labelW = pdf.getTextWidth(label);
  drawText(
    pdf,
    value,
    x + labelW + 1.2,
    y,
    8,
    highlight ? PAYOUT_GREEN : PAYOUT_DARK,
    highlight,
  );
}

function drawPayoutCell(
  pdf: PDF,
  text: string,
  x: number,
  y: number,
  w: number,
  align: "left" | "right",
  fill: [number, number, number],
  color: [number, number, number],
  bold = false,
  italic = false,
): void {
  drawFilledRect(pdf, x, y, w, ROW_H, fill, PAYOUT_BORDER);
  const maxChars = Math.max(4, Math.floor(w / 1.7));
  pdf.setFontSize(7.5);
  pdf.setFont("helvetica", italic ? "italic" : bold ? "bold" : "normal");
  pdf.setTextColor(...color);
  pdf.text(
    trunc(text, maxChars),
    align === "right" ? x + w - CELL_PAD : x + CELL_PAD,
    y + ROW_H - CELL_PAD - 1,
    align === "right" ? { align: "right" } : undefined,
  );
}

function drawPayoutAgentSection(
  pdf: PDF,
  agent: any,
  y: number,
  onNewPage: () => number,
): number {
  const selfRows: any[] = Array.isArray(agent?.self_business_summary)
    ? agent.self_business_summary
    : [];
  const teamRows: any[] = Array.isArray(agent?.team_business_summary)
    ? agent.team_business_summary
    : [];

  const selfAmount = payoutSum(selfRows, "amount");
  const selfCommission = payoutSum(selfRows, "commission");
  const teamAmount = payoutSum(teamRows, "amount");
  const teamCommission = payoutSum(teamRows, "commission");

  const grandTotal =
    agent?.grand_total !== undefined
      ? Number(agent.grand_total)
      : Number(agent?.self_business || 0) + Number(agent?.team_business || 0);

  const bannerSelfComm = agent?.self_commission ?? selfCommission;
  const bannerTeamComm = agent?.team_commission ?? teamCommission;
  const bannerTotalComm =
    agent?.total_commission ?? selfCommission + teamCommission;

  const branchName = String(
    agent?.branch_name ?? agent?.Branch_Name ?? agent?.branch ?? agent?.Branch ?? "",
  ).trim();

  const BANNER_H = 23;
  const GAP = 4;
  const halfW = (CONTENT_W - GAP) / 2;
  const leftX = MARGIN_X;
  const rightX = MARGIN_X + halfW + GAP;
  const colW = [halfW * 0.44, halfW * 0.28, halfW * 0.28];

  // Keep banner + table headers + first rows together
  if (y + BANNER_H + 8 + ROW_H * 3 > PAGE_H - MARGIN_Y) {
    pdf.addPage();
    y = onNewPage();
  }

  // ── Banner ──
  drawFilledRect(
    pdf,
    MARGIN_X,
    y,
    CONTENT_W,
    BANNER_H,
    [239, 246, 255],
    [147, 197, 253],
  );

  const nameText = `${String(agent?.name ?? "").toUpperCase()} (${
    agent?.agent_code ?? "-"
  }) · ${agent?.rank ?? "-"}`;

  drawText(
    pdf,
    trunc(nameText, branchName ? 58 : 80),
    MARGIN_X + 4,
    y + 6.5,
    10,
    PAYOUT_NAVY,
    true,
  );

  if (branchName) {
    pdf.setFontSize(8);
    pdf.setFont("helvetica", "normal");
    const branchValue = trunc(branchName.toUpperCase(), 30);
    const valueW = pdf.getTextWidth(branchValue);
    const rightEdge = MARGIN_X + CONTENT_W - 4;
    drawText(pdf, branchValue, rightEdge, y + 6.5, 8, PAYOUT_DARK, false, "right");
    drawText(
      pdf,
      "Branch:",
      rightEdge - valueW - 1.2,
      y + 6.5,
      8,
      PAYOUT_DARK,
      true,
      "right",
    );
  }

  pdf.setDrawColor(191, 219, 254);
  pdf.setLineWidth(0.2);
  pdf.line(MARGIN_X + 3, y + 9.5, MARGIN_X + CONTENT_W - 3, y + 9.5);

  const c1 = MARGIN_X + 4;
  const c2 = MARGIN_X + CONTENT_W / 3 + 2;
  const c3 = MARGIN_X + (CONTENT_W * 2) / 3 + 2;

  drawLabelValue(pdf, "Self Business:", fmt(agent?.self_business), c1, y + 14.5);
  drawLabelValue(pdf, "Team Business:", fmt(agent?.team_business), c2, y + 14.5);
  drawLabelValue(pdf, "Grand Total:", fmt(grandTotal), c3, y + 14.5, true);

  drawLabelValue(pdf, "Self Commission:", fmt(bannerSelfComm), c1, y + 19.5);
  drawLabelValue(pdf, "Team Commission:", fmt(bannerTeamComm), c2, y + 19.5);
  drawLabelValue(pdf, "Total Commission:", fmt(bannerTotalComm), c3, y + 19.5, true);

  y += BANNER_H + 6;

  // ── Summary tables (side by side) ──
  const drawTableHeads = (atY: number) => {
    drawText(pdf, "SELF BUSINESS SUMMARY", leftX, atY, 9, PAYOUT_NAVY, true);
    drawText(pdf, "TEAM BUSINESS SUMMARY", rightX, atY, 9, PAYOUT_NAVY, true);
    const headY = atY + 2;
    for (const baseX of [leftX, rightX]) {
      drawPayoutCell(pdf, "Plan Name", baseX, headY, colW[0], "left", PAYOUT_HEAD_BG, PAYOUT_NAVY, true);
      drawPayoutCell(pdf, "Amount", baseX + colW[0], headY, colW[1], "right", PAYOUT_HEAD_BG, PAYOUT_NAVY, true);
      drawPayoutCell(pdf, "Commission", baseX + colW[0] + colW[1], headY, colW[2], "right", PAYOUT_HEAD_BG, PAYOUT_NAVY, true);
    }
    return headY + ROW_H;
  };

  const drawSideRow = (
    baseX: number,
    rows: any[],
    index: number,
    atY: number,
    totals: { amount: number; commission: number },
    emptyText: string,
  ) => {
    if (rows.length === 0) {
      if (index === 0) {
        drawFilledRect(pdf, baseX, atY, halfW, ROW_H, PAYOUT_ROW_ODD, PAYOUT_BORDER);
        pdf.setFontSize(7.5);
        pdf.setFont("helvetica", "italic");
        pdf.setTextColor(...PAYOUT_MUTED);
        pdf.text(emptyText, baseX + halfW / 2, atY + ROW_H - CELL_PAD - 1, {
          align: "center",
        });
      }
      return;
    }

    if (index < rows.length) {
      const row = rows[index];
      const fill = index % 2 === 0 ? PAYOUT_ROW_EVEN : PAYOUT_ROW_ODD;
      drawPayoutCell(pdf, String(row?.plan_name ?? "-"), baseX, atY, colW[0], "left", fill, PAYOUT_TEXT);
      drawPayoutCell(pdf, fmt(row?.amount), baseX + colW[0], atY, colW[1], "right", fill, PAYOUT_TEXT);
      drawPayoutCell(pdf, fmt(row?.commission), baseX + colW[0] + colW[1], atY, colW[2], "right", fill, PAYOUT_TEXT);
      return;
    }

    if (index === rows.length) {
      drawPayoutCell(pdf, "Total", baseX, atY, colW[0], "left", PAYOUT_ROW_EVEN, PAYOUT_NAVY, true);
      drawPayoutCell(pdf, fmt(totals.amount), baseX + colW[0], atY, colW[1], "right", PAYOUT_ROW_EVEN, PAYOUT_GREEN, true);
      drawPayoutCell(pdf, fmt(totals.commission), baseX + colW[0] + colW[1], atY, colW[2], "right", PAYOUT_ROW_EVEN, PAYOUT_GREEN, true);
    }
  };

  y = drawTableHeads(y);

  const selfCount = selfRows.length > 0 ? selfRows.length + 1 : 1;
  const teamCount = teamRows.length > 0 ? teamRows.length + 1 : 1;
  const rowCount = Math.max(selfCount, teamCount);

  for (let i = 0; i < rowCount; i++) {
    if (y + ROW_H > PAGE_H - MARGIN_Y) {
      pdf.addPage();
      y = drawTableHeads(onNewPage() + 2);
    }

    drawSideRow(
      leftX,
      selfRows,
      i,
      y,
      { amount: selfAmount, commission: selfCommission },
      "No self business summary",
    );
    drawSideRow(
      rightX,
      teamRows,
      i,
      y,
      { amount: teamAmount, commission: teamCommission },
      "No team business summary",
    );

    y += ROW_H;
  }

  return y + 8;
}

export async function generatePayoutVoucherPDF(
  agents: any[],
  options: PayoutVoucherPDFOptions = {},
): Promise<void> {
  const {
    onProgress,
    title = "Collector_Payout_Report",
    baseTitle = "PAYOUT VOUCHER",
    orgName = "",
    orgAddress = "",
    orgEmail = "",
  } = options;

  const logoBase64 = await loadLogoBase64();
  const { default: jsPDF } = await import("jspdf");

  const pdf = new jsPDF({
    unit: "mm",
    format: "a4",
    orientation: "portrait",
  }) as unknown as PDF;

  const resetPageY = () =>
    drawPageHeader(
      pdf,
      MARGIN_Y,
      orgName,
      orgAddress,
      orgEmail,
      logoBase64,
      "",
      "",
      baseTitle,
    );

  let y = resetPageY();

  if (agents.length === 0) {
    drawText(
      pdf,
      "No business details data available.",
      MARGIN_X + CONTENT_W / 2,
      y + 10,
      9,
      PAYOUT_MUTED,
      false,
      "center",
    );
  }

  for (let i = 0; i < agents.length; i++) {
    y = drawPayoutAgentSection(pdf, agents[i], y, resetPageY);

    if (i < agents.length - 1 && y - 4 < PAGE_H - MARGIN_Y) {
      pdf.setDrawColor(148, 163, 184);
      pdf.setLineWidth(0.4);
      pdf.line(MARGIN_X, y - 4, MARGIN_X + CONTENT_W, y - 4);
      y += 2;
    }

    onProgress?.(Math.round(((i + 1) / agents.length) * 100));

    if ((i + 1) % 10 === 0) {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
  }

  pdf.save(`${title}.pdf`);
}


// ─────────────────────────────────────────────────────────────────────────────
// Achievement Details PDF
// ─────────────────────────────────────────────────────────────────────────────

export interface AchievementPDFOptions {
  achievementData: any;
  orgName?: string;
  orgAddress?: string;
  orgEmail?: string;
  fromDate?: string;
  toDate?: string;
  title?: string;
  onProgress?: (percent: number) => void;
}

function achievementPercent(
  value: string | number | null | undefined,
): string {
  return `${(Number(value) || 0).toFixed(2)}%`;
}

export async function generateAchievementPDF(
  options: AchievementPDFOptions,
): Promise<void> {
  const {
    achievementData,
    orgName = "",
    orgAddress = "",
    orgEmail = "",
    fromDate = "",
    toDate = "",
    title = "Achievement_Details_Report",
    onProgress,
  } = options;

  const overview = achievementData?.overview ?? {};

  const agents = Array.isArray(achievementData?.agents)
    ? [...achievementData.agents].sort((a: any, b: any) => {
        const total = (row: any) => {
          const self =
            Number(
              row?.Self_Business_Amount ??
                row?.Self_Business ??
                row?.Self_Amount ??
                row?.Business_Self ??
                0,
            ) || 0;
          const team =
            Number(
              row?.Team_Business_Amount ??
                row?.Team_Business ??
                row?.Team_Amount ??
                row?.Business_Team ??
                0,
            ) || 0;
          const biz = Number(row?.Business_Amount);
          if (
            !Number.isNaN(biz) &&
            row?.Business_Amount !== null &&
            row?.Business_Amount !== undefined
          ) {
            return biz;
          }
          return self + team;
        };
        return total(b) - total(a);
      })
    : [];

  const isEligible = Number(overview?.Is_Eligible) === 1;

  const maxLeg = Math.min(
    Math.max(Number(overview?.Max_Leg_Percentage) || 0, 0),
    100,
  );

  const otherLeg = Math.min(
    Math.max(Number(overview?.Other_Legs_Percentage) || 0, 0),
    100,
  );

  const logoBase64 = await loadLogoBase64();

  const { default: jsPDF } = await import("jspdf");

  const pdf = new jsPDF({
    unit: "mm",
    format: "a4",
    orientation: "portrait",
  }) as unknown as PDF;

  const resetPage = () =>
    drawPageHeader(
      pdf,
      MARGIN_Y,
      orgName,
      orgAddress,
      orgEmail,
      logoBase64,
      fromDate,
      toDate,
      "ACHIEVEMENT DETAILS REPORT",
    );

  let y = resetPage();

  const newPageIfNeeded = (height: number) => {
    if (y + height > PAGE_H - MARGIN_Y) {
      pdf.addPage();
      y = resetPage();
    }
  };

  // ---------------------------------------------------------------------------
  // SUMMARY
  // ---------------------------------------------------------------------------

  newPageIfNeeded(40);

  const halfWidth = CONTENT_W / 2;

  drawFilledRect(
    pdf,
    MARGIN_X,
    y,
    halfWidth,
    16,
    [255, 255, 255],
    [203, 213, 225],
  );

  drawFilledRect(
    pdf,
    MARGIN_X + halfWidth,
    y,
    halfWidth,
    16,
    isEligible ? [236, 253, 245] : [254, 242, 242],
    [203, 213, 225],
  );

  drawText(
    pdf,
    "AGENT / OVERVIEW",
    MARGIN_X + 3,
    y + 5,
    7,
    [100, 116, 139],
    true,
  );

  drawText(
    pdf,
    trunc(String(overview?.Name || "Branch Overview"), 42),
    MARGIN_X + 3,
    y + 10,
    9,
    [30, 58, 95],
    true,
  );

  drawText(
    pdf,
    String(
      overview?.Agent_Code ||
        achievementData?.agent_code ||
        "ALL AGENTS",
    ),
    MARGIN_X + 3,
    y + 14,
    7,
    [100, 116, 139],
  );

  drawText(
    pdf,
    "ELIGIBILITY STATUS",
    MARGIN_X + halfWidth + 3,
    y + 5,
    7,
    [100, 116, 139],
    true,
  );

  drawText(
    pdf,
    isEligible ? "ELIGIBLE" : "NOT ELIGIBLE",
    MARGIN_X + halfWidth + 3,
    y + 10,
    9,
    isEligible ? [5, 150, 105] : [185, 28, 28],
    true,
  );

  drawText(
    pdf,
    `Max Leg: ${achievementPercent(
      overview?.Max_Leg_Percentage,
    )}`,
    MARGIN_X + halfWidth + 3,
    y + 14,
    7,
    [100, 116, 139],
  );

  y += 16;

  drawFilledRect(
    pdf,
    MARGIN_X,
    y,
    halfWidth,
    16,
    [255, 255, 255],
    [203, 213, 225],
  );

  drawFilledRect(
    pdf,
    MARGIN_X + halfWidth,
    y,
    halfWidth,
    16,
    [255, 255, 255],
    [203, 213, 225],
  );

  drawText(
    pdf,
    "TOTAL GROUP VOLUME",
    MARGIN_X + 3,
    y + 5,
    7,
    [100, 116, 139],
    true,
  );

  drawText(
    pdf,
    fmt(overview?.Total_Group_Volume),
    MARGIN_X + 3,
    y + 11,
    10,
    [15, 23, 42],
    true,
  );

  drawText(
    pdf,
    "MAX LEG VOLUME",
    MARGIN_X + halfWidth + 3,
    y + 5,
    7,
    [100, 116, 139],
    true,
  );

  drawText(
    pdf,
    fmt(overview?.Max_Leg_Volume),
    MARGIN_X + halfWidth + 3,
    y + 11,
    10,
    [15, 23, 42],
    true,
  );

  y += 22;

  // ---------------------------------------------------------------------------
  // 60 / 40 BAR
  // ---------------------------------------------------------------------------

  newPageIfNeeded(38);

  drawFilledRect(
    pdf,
    MARGIN_X,
    y,
    CONTENT_W,
    36,
    [255, 255, 255],
    [203, 213, 225],
  );

  drawText(
    pdf,
    "60-40 VOLUME BREAKDOWN",
    MARGIN_X + 3,
    y + 6,
    8.5,
    [30, 58, 95],
    true,
  );

  drawText(
    pdf,
    "Maximum single leg must not exceed 60% of total group volume.",
    MARGIN_X + 3,
    y + 11,
    6.5,
    [100, 116, 139],
  );

  const barX = MARGIN_X + 4;
  const barY = y + 18;
  const barW = CONTENT_W - 8;
  const barH = 8;

  const maxW = (barW * maxLeg) / 100;
  const otherW = (barW * otherLeg) / 100;

  drawFilledRect(
    pdf,
    barX,
    barY,
    barW,
    barH,
    [241, 245, 249],
  );

  if (maxW > 0) {
    drawFilledRect(
      pdf,
      barX,
      barY,
      maxW,
      barH,
      isEligible
        ? [37, 99, 235]
        : [220, 38, 38],
    );
  }

  if (otherW > 0) {
    drawFilledRect(
      pdf,
      barX + maxW,
      barY,
      otherW,
      barH,
      [5, 150, 105],
    );
  }

  const limitX = barX + barW * 0.6;

  pdf.setDrawColor(51, 65, 85);
  pdf.setLineWidth(0.5);
  pdf.line(
    limitX,
    barY - 2,
    limitX,
    barY + barH + 3,
  );

  drawText(
    pdf,
    "60% Limit",
    limitX,
    barY - 3.5,
    5.5,
    [71, 85, 105],
    true,
    "center",
  );

  if (maxLeg >= 7) {
    drawText(
      pdf,
      achievementPercent(maxLeg),
      barX + maxW / 2,
      barY + 5.3,
      6,
      [255, 255, 255],
      true,
      "center",
    );
  }

  if (otherLeg >= 7) {
    drawText(
      pdf,
      achievementPercent(otherLeg),
      barX + maxW + otherW / 2,
      barY + 5.3,
      6,
      [255, 255, 255],
      true,
      "center",
    );
  }

  drawText(
    pdf,
    `Max Leg: ${achievementPercent(
      overview?.Max_Leg_Percentage,
    )}`,
    barX,
    y + 31.5,
    6.5,
    [71, 85, 105],
  );

  drawText(
    pdf,
    `Other Legs: ${achievementPercent(
      overview?.Other_Legs_Percentage,
    )}`,
    barX + barW,
    y + 31.5,
    6.5,
    [71, 85, 105],
    false,
    "right",
  );

  y += 43;

  // ---------------------------------------------------------------------------
  // AGENT TABLE
  // ---------------------------------------------------------------------------

  newPageIfNeeded(22);

  drawText(
    pdf,
    achievementData?.agent_code
      ? "DOWNLINE AGENTS"
      : "BRANCH AGENTS",
    MARGIN_X,
    y + 5,
    8.5,
    [30, 58, 95],
    true,
  );

  drawText(
    pdf,
    `Total agents: ${agents.length}`,
    MARGIN_X,
    y + 10,
    6.5,
    [100, 116, 139],
  );

  y += 13;

  const columns: ColDef[] = [
    {
      header: "Sl.",
      width: CONTENT_W * 0.07,
      align: "left",
      getter: (r) => String(r.__slNo),
    },
    {
      header: "Agent Name",
      width: CONTENT_W * 0.27,
      align: "left",
      getter: (r) =>
        `${String(r?.Name || "—")}${
          Number(r?.Is_Top_Performer) === 1
            ? " • Top Performer"
            : ""
        }`,
    },
    {
      header: "Agent Code",
      width: CONTENT_W * 0.14,
      align: "left",
      getter: (r) => String(r?.Agent_Code || "—"),
    },
    {
      header: "Self",
      width: CONTENT_W * 0.14,
      align: "right",
      getter: (r) =>
        fmt(
          r?.Self_Business_Amount ??
            r?.Self_Business ??
            r?.Self_Amount ??
            r?.Business_Self ??
            0,
        ),
    },
    {
      header: "Team",
      width: CONTENT_W * 0.14,
      align: "right",
      getter: (r) =>
        fmt(
          r?.Team_Business_Amount ??
            r?.Team_Business ??
            r?.Team_Amount ??
            r?.Business_Team ??
            0,
        ),
    },
    {
      header: "Contribution",
      width: CONTENT_W * 0.12,
      align: "right",
      getter: (r) =>
        achievementPercent(r?.Share_Percentage),
    },
    {
      header: "Status",
      width: CONTENT_W * 0.12,
      align: "left",
      getter: (r) =>
        Number(r?.Is_Top_Performer) === 1
          ? "Top"
          : "—",
    },
  ];

  const tableRows = agents.map(
    (row: any, index: number) => ({
      ...row,
      __slNo: index + 1,
    }),
  );

  const tableY = { value: y };

  drawTable(
    pdf,
    tableRows,
    columns,
    MARGIN_X,
    y,
    CONTENT_W,
    tableY,
    resetPage,
    undefined,
    undefined,
    "AGENT PERFORMANCE",
  );

  y = tableY.value + 5;

  // Footer
  if (y + 8 > PAGE_H - MARGIN_Y) {
    pdf.addPage();
    y = resetPage();
  }

  drawText(
    pdf,
    `Report generated for: ${
      overview?.Agent_Code ||
      achievementData?.agent_code ||
      "Branch Overview"
    }`,
    MARGIN_X,
    y,
    6.5,
    [100, 116, 139],
  );

  drawText(
    pdf,
    "PrioBank",
    MARGIN_X + CONTENT_W,
    y,
    6.5,
    [100, 116, 139],
    false,
    "right",
  );

  onProgress?.(100);

  pdf.save(`${title}.pdf`);
}