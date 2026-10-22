"use client";

import { useEffect, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import { ChevronDown, CreditCard, Printer } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/src/lib/utils";
import getCookieData from "@/src/utils/getCookieData";

const fmtMoney = (val: any) => {
  if (val === null || val === undefined || val === "") return "—";
  const num = Number(val);
  if (Number.isNaN(num)) return String(val);
  return `₹ ${num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const fmtDate = (val: any) => {
  if (!val) return "—";
  try {
    return format(new Date(val), "dd-MM-yyyy");
  } catch {
    return String(val);
  }
};

const isOverdue = (row: any) => Number(row.Is_OverDue) === 1;

type InstlStatus = "paid" | "partial" | "overdue" | "pending";

const STATUS_META: Record<
  InstlStatus,
  { label: string; badge: string; row: string }
> = {
  paid: {
    label: "Paid",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    row: "bg-emerald-50/40 text-slate-500",
  },
  partial: {
    label: "Partly Paid",
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
    row: "text-slate-700",
  },
  overdue: {
    label: "Overdue",
    badge: "bg-red-50 text-red-700 ring-red-200",
    row: "bg-red-50/60 text-red-800",
  },
  pending: {
    label: "Pending",
    badge: "bg-slate-50 text-slate-600 ring-slate-200",
    row: "text-slate-700",
  },
};

const getInstlStatus = (row: any, lastPaidNo: number): InstlStatus => {
  const flag = String(
    row?.Paid_Status ?? row?.Instl_Status ?? "",
  ).toLowerCase();
  const instlAmt = Number(row?.Instl_Amount) || 0;
  const paidAmt = Number(row?.Paid_Amount) || 0;

  if (flag.startsWith("partial")) return "partial";
  if (
    flag === "paid" ||
    Number(row?.Is_Paid) === 1 ||
    (instlAmt > 0 && paidAmt >= instlAmt) ||
    Number(row?.Instl_No) <= lastPaidNo
  )
    return "paid";
  if (paidAmt > 0) return "partial";
  return isOverdue(row) ? "overdue" : "pending";
};

const printCell: React.CSSProperties = {
  border: "1px solid #000",
  padding: "5px 6px",
  fontSize: "11px",
};

const PrintableSchedule = ({
  account,
  schedule,
}: {
  account: any;
  schedule: any[];
}) => {
  const [orgName, setOrgName] = useState<string | null>(null);
  const [orgAddress, setOrgAddress] = useState<string | null>(null);
  const [orgEmail, setOrgEmail] = useState<string | null>(null);

  useEffect(() => {
    setOrgName(getCookieData<string | null>("PriOrgName"));
    setOrgAddress(getCookieData<string | null>("PriOrgAdd"));
    setOrgEmail(getCookieData<string | null>("PriOrgMail"));
  }, []);

  const info: [string, string][] = [
    ["Account No.", String(account?.Account_No ?? "—")],
    ["Appl No.", String(account?.Appl_No ?? "—")],
    ["Member", account?.Member_Code_Name || account?.Member_Name || "—"],
    ["Product", account?.Loan_Product_Name || "—"],
    ["Sanc Amount", fmtMoney(account?.Sanc_Amount)],
    ["Installment Amt", fmtMoney(account?.Install_Amount)],
  ];

  const lastPaidNo = Number(account?.Last_Paid_Instl_No) || 0;

  const totals = schedule.reduce(
    (sum, row) => ({
      instl: sum.instl + (Number(row.Instl_Amount) || 0),
      prn: sum.prn + (Number(row.Prn_Amount) || 0),
      intt: sum.intt + (Number(row.Intt_Amount) || 0),
    }),
    { instl: 0, prn: 0, intt: 0 },
  );

  return (
    <div style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>
      <div style={{ paddingBottom: 10 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            paddingBottom: 12,
          }}
        >
          <div
            style={{
              flexShrink: 0,
              border: "1px solid #cbd5e1",
              borderRadius: "50%",
              padding: 4,
              background: "#fff",
            }}
          >
            <img
              src="/logo2.jpeg"
              alt="Company Logo"
              style={{
                width: 55,
                height: 55,
                borderRadius: "50%",
                objectFit: "cover",
              }}
            />
          </div>
          <div style={{ flex: 1, textAlign: "left" }}>
            <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.2 }}>
              {orgName || "CREDIT COOPERATIVE SOCIETY LTD."}
            </div>
            <div style={{ fontSize: 11, marginTop: 3 }}>
              {orgAddress || "—"}
            </div>
            <div style={{ fontSize: 11 }}>Email: {orgEmail || "—"}</div>
          </div>
        </div>

        <div style={{ height: 1, background: "#000", marginBottom: 12 }} />

        <div
          style={{
            textAlign: "center",
            fontSize: 14,
            fontWeight: 800,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          Loan Installment Schedule
        </div>
        <div style={{ textAlign: "center", fontSize: 10, marginTop: 4 }}>
          Printed on {format(new Date(), "dd-MM-yyyy hh:mm a")}
        </div>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginTop: 10,
            fontSize: 11,
          }}
        >
          <tbody>
            {[0, 2, 4].map((start) => (
              <tr key={start}>
                {info.slice(start, start + 2).map(([label, value]) => (
                  <td key={label} style={{ padding: "3px 4px", width: "50%" }}>
                    <strong>{label}:</strong> {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead style={{ display: "table-header-group" }}>
          <tr>
            {[
              "Instl No",
              "Due Date",
              "Instl Amt",
              "Principal",
              "Interest",
              "Outstanding",
              "Status",
            ].map((head, i) => (
              <th
                key={head}
                style={{
                  ...printCell,
                  textAlign: i >= 2 && i <= 5 ? "right" : "left",
                }}
              >
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {schedule.map((row) => (
            <tr
              key={row.Schedule_Sl ?? row.Instl_No}
              style={{ pageBreakInside: "avoid" }}
            >
              <td style={printCell}>{row.Instl_No}</td>
              <td style={printCell}>{fmtDate(row.Due_Dt)}</td>
              <td style={{ ...printCell, textAlign: "right" }}>
                {fmtMoney(row.Instl_Amount)}
              </td>
              <td style={{ ...printCell, textAlign: "right" }}>
                {fmtMoney(row.Prn_Amount)}
              </td>
              <td style={{ ...printCell, textAlign: "right" }}>
                {fmtMoney(row.Intt_Amount)}
              </td>
              <td style={{ ...printCell, textAlign: "right" }}>
                {fmtMoney(row.Outs_Amount)}
              </td>
              <td style={printCell}>
                {STATUS_META[getInstlStatus(row, lastPaidNo)].label}
              </td>
            </tr>
          ))}
          <tr style={{ fontWeight: 700, background: "#f8fafc" }}>
            <td style={printCell} colSpan={2}>
              Total
            </td>
            <td style={{ ...printCell, textAlign: "right" }}>
              {fmtMoney(totals.instl)}
            </td>
            <td style={{ ...printCell, textAlign: "right" }}>
              {fmtMoney(totals.prn)}
            </td>
            <td style={{ ...printCell, textAlign: "right" }}>
              {fmtMoney(totals.intt)}
            </td>
            <td style={printCell} colSpan={2} />
          </tr>
        </tbody>
      </table>
    </div>
  );
};

const InstallmentScheduleCard = ({
  account,
  schedule,
}: {
  account: any;
  schedule: any[];
}) => {
  const [open, setOpen] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);
  const lastPaidNo = Number(account?.Last_Paid_Instl_No) || 0;
  const statuses = schedule.map((row) => getInstlStatus(row, lastPaidNo));
  const overdueCount = statuses.filter((s) => s === "overdue").length;
  const paidCount = statuses.filter((s) => s === "paid").length;

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Installment_Schedule_${account?.Account_No ?? ""}`,
    pageStyle: `
      @page { size: A4 portrait; margin: 10mm; }
      @media print {
        html, body {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
          background: #fff !important;
        }
      }
    `,
  });

  return (
    <div className="overflow-hidden rounded-2xl border border-[#e8f0f8] bg-white shadow-[0_2px_12px_rgba(21,96,189,0.06)]">
      <div
        className={cn(
          "flex items-center justify-between gap-3 px-4 pb-4 pt-5 sm:px-6",
          open && "border-b border-[#f0f6fc]",
        )}
      >
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-50 sm:h-10 sm:w-10">
            <CreditCard size={18} className="text-purple-500" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[14px] font-black leading-tight tracking-tight text-[#00264D] sm:text-[15px]">
              Installment Schedule
            </h3>
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-[#7a9bb5]">
              {schedule.length} installment(s)
              {paidCount > 0 && (
                <span className="text-emerald-600"> · {paidCount} paid</span>
              )}
              {overdueCount > 0 && (
                <span className="text-red-500"> · {overdueCount} overdue</span>
              )}
            </p>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => handlePrint()}
            title="Print schedule"
            className="flex h-9 items-center gap-1.5 rounded-xl border border-[#d0e4f5] px-3 text-[12px] font-bold text-[#1560bd] transition-all hover:border-[#1560bd] hover:bg-[#eaf3ff] active:scale-95"
          >
            <Printer size={14} />
            <span className="hidden sm:inline">Print</span>
          </button>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            title={open ? "Collapse" : "Expand"}
            aria-expanded={open}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#d0e4f5] text-[#6b90b5] transition-all hover:border-[#1560bd] hover:bg-[#eaf3ff] hover:text-[#1560bd] active:scale-95"
          >
            <ChevronDown
              size={16}
              className={cn("transition-transform", open && "rotate-180")}
            />
          </button>
        </div>
      </div>

      {open && (
        <div className="px-4 py-4 sm:px-6 sm:py-5">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-2.5">Instl No</th>
                  <th className="px-3 py-2.5">Due Date</th>
                  <th className="px-3 py-2.5 text-right">Instl Amt</th>
                  <th className="px-3 py-2.5 text-right">Principal</th>
                  <th className="px-3 py-2.5 text-right">Interest</th>
                  <th className="px-3 py-2.5 text-right">Outstanding</th>
                  <th className="px-3 py-2.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((row, idx) => {
                  const meta = STATUS_META[statuses[idx]];
                  return (
                    <tr
                      key={row.Schedule_Sl ?? row.Instl_No}
                      className={`border-t border-slate-100 ${meta.row}`}
                    >
                      <td className="px-3 py-2.5 font-semibold">
                        {row.Instl_No}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {fmtDate(row.Due_Dt)}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        {fmtMoney(row.Instl_Amount)}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        {fmtMoney(row.Prn_Amount)}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        {fmtMoney(row.Intt_Amount)}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        {fmtMoney(row.Outs_Amount)}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${meta.badge}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div style={{ display: "none" }}>
        <div ref={printRef}>
          <PrintableSchedule account={account} schedule={schedule} />
        </div>
      </div>
    </div>
  );
};

export default InstallmentScheduleCard;
