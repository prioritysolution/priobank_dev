"use client";

import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { cn } from "@/src/lib/utils";
import { format } from "date-fns";
import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { ClipLoader } from "react-spinners";
import { useReactToPrint } from "react-to-print";
import { Printer, X } from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

interface PageParameter {
  N_Pass_H: number;
  N_Pass_W: number;
  N_1st_Top: number;
  N_Up_Line: number;
  N_Dn_Line: number;
  N_Mid_Gap: number;
  N_Next_Gap: number;
  O_Pass_H: number;
  O_Pass_W: number;
  O_1st_Top: number;
  O_Up_Line: number;
  O_Dn_Line: number;
  O_Mid_Gap: number;
  O_Next_Gap: number;
}

interface TransactionRow {
  Id: number | null;
  Acct_Id: string | null;
  Trans_Date: string | null;
  Particular: string | null;
  Withdrwan: number | null;
  Deposit: number | null;
  Balance: number | null;
}

interface PageDataObject {
  Error_No: number;
  Message: string | null;
  Type_Cd: number;
  Branch_Code: string;
  Branch_Name: string;
  Branch_Address: string;
  Branch_Contact: string;
  Member_Code: string;
  Member_Id?: string | number | null;
  Name: string;
  Address: string;
  Mobile: string;
  Pol_Type: string;
  Plan_Name: string;
  Policy_Amount: string;
  Policy_Date: string;
  Policy_No: string;
  Account_No?: string | number | null;
  Open_Date?: string | null;
  Joint_Member_Id?: string | number | null;
  Joint_Member_Code?: string | null;
  Joint_Member_Name?: string | null;
  Nominee_Name?: string | null;
  Maturity_Amount: string;
  Maturity_Date: string;
  Interest_Rate: string;
  Last_Trans_Date: string | null;
  Last_Trans_Sl: string | null;
  Last_Line_No: string | null;
  Col_Name: string;
  Col_Code: string;
  Col_Mobile: string;
  Rank_Name: string;
  Policy_Id?: number | null;
  Is_Savings?: number | null;
}

interface PassbookPrintDialogProps {
  loading: boolean;
  dialougeOpen: boolean;
  setDialougeOpen: (open: boolean) => void;
  pageData: PageDataObject | TransactionRow[] | null;
  innerData: any[];
  showPage: string;
  showLine: string;
  handleUpdateTrans?: (length: number) => void;
  pushLogApiCall?: (data: any) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const LINE_HEIGHT_PX = 16;
const linesToPx = (lines: number) => `${lines * LINE_HEIGHT_PX}px`;
const fmtAmt = (v: number | null | undefined) =>
  v == null ? "" : v.toFixed(2);
const fmtDate = (v: string | null | undefined) => {
  if (!v) return "";
  try {
    return format(new Date(v), "dd-MM-yyyy");
  } catch {
    return v;
  }
};

const safeArray = (len: number) => {
  const safeLen = Math.min(
    Math.max(0, isNaN(Number(len)) ? 0 : Math.floor(Number(len))),
    1000,
  );
  return Array.from({ length: safeLen });
};

// ─── First Page Preview ───────────────────────────────────────────────────────
const FirstPagePrint = ({
  param,
  data,
  showLine,
  printRef,
}: {
  param: PageParameter;
  data: string[];
  showLine: number;
  printRef: React.RefObject<HTMLDivElement | null>;
}) => {
  const rowsPerPage = Math.max(param.N_Up_Line + param.N_Dn_Line, 1);
  const fullList = [...data];

  const pages: string[][] = [];
  if (rowsPerPage > 0) {
    for (let i = 0; i < fullList.length; i += rowsPerPage) {
      pages.push(fullList.slice(i, i + rowsPerPage));
    }
  }

  const visiblePages = pages;

  const renderLine = (line: string, i: number, section: "upper" | "lower") => {
    if (!line)
      return (
        <div key={`${section}-empty-${i}`} style={{ height: linesToPx(1) }} />
      );

    const hasColon = line.includes(":");
    const [label, ...rest] = hasColon ? line.split(":") : [line];
    const value = hasColon ? rest.join(":").trim() : "";
    const isCentered =
      section === "upper" && (line === data[0] || line === data[1]);
    const isAuthorizedSignatory = line === "Authorized Signatory";
    const isSignatureLine = line.includes("_________________________");

    return (
      <div key={`${section}-${i}`}>
        {section === "upper" && line === data[0] && i > 0 && (
          <div style={{ height: linesToPx(1) }} />
        )}
        <p
          className={cn(
            "text-[14px] leading-4",
            { "text-center font-semibold": isCentered },
            { "grid grid-cols-[2fr_4fr]": hasColon && !isCentered },
            { "text-right font-semibold": isAuthorizedSignatory },
            { "text-right": isSignatureLine },
          )}
        >
          {hasColon && !isCentered ? (
            <>
              <span className="font-semibold text-nowrap flex justify-between text-[12px]">
                {label}
                <span className="font-bold">:</span>
              </span>
              <span className="pl-2 text-[12px]">{value}</span>
            </>
          ) : (
            <span className={cn({ "font-semibold": isCentered })}>
              {isCentered ? line : label}
            </span>
          )}
        </p>
        {section === "upper" && line === data[1] && (
          <div style={{ height: linesToPx(1) }} />
        )}
      </div>
    );
  };

  return (
    <div
      ref={printRef}
      className="flex flex-col"
      style={{
        width: `${param.N_Pass_W}cm`,
        marginLeft: `1cm`,
        fontFamily: "Lucida Console, monospace",
      }}
    >
      {visiblePages.map((pageRows, pageIdx) => (
        <div
          key={pageIdx}
          style={{ height: `${param.N_Pass_H}cm` }}
          className="flex flex-col w-full overflow-hidden shrink-0"
        >
          {/* Top margin */}
          <div className="flex flex-col shrink-0">
            {safeArray(
              pageIdx === 0 ? param.N_1st_Top : param.N_Next_Gap || 0,
            ).map((_, idx) => (
              <div
                key={`top-margin-${idx}`}
                style={{
                  height: linesToPx(1),
                  fontSize: "10px",
                  color: "#aaa",
                  display: "flex",
                  alignItems: "center",
                  paddingLeft: "10px",
                }}
              >
                {/* --- Top Margin Line {idx + 1} --- */}
              </div>
            ))}
          </div>

          {/* Data section */}
          <div className="flex flex-col shrink-0">
            {pageRows.map((line, i) => renderLine(line, i, "upper"))}
          </div>
        </div>
      ))}
      {/* Authorized Signatory */}
      <div className="text-right pr-4 print:absolute print:bottom-15 print:right-4">
        <span
          className="inline-block border-b border-gray-400 "
          style={{ width: "170px" }}
        />
        <p className="text-sm font-semibold text-[12px]">
          Authorized Signatory
        </p>
      </div>
    </div>
  );
};

// ─── Inner Page Preview ───────────────────────────────────────────────────

const InnerPagePrint = ({
  param,
  data,
  showLine,
  printRef,
  onLastSlChange,
}: {
  param: PageParameter;
  data: any[];
  showLine: number;
  printRef: React.RefObject<HTMLDivElement | null>;
  onLastSlChange?: (sl: string) => void;
}) => {
  const rowsPerPage = Math.max(
    (param?.N_Up_Line || 0) + (param?.N_Dn_Line || 0),
    1,
  );

  const blankCount = Math.max(showLine - 1, 0);
  const blankRows = safeArray(blankCount).map(() => "");

  // ✅ Prepare transaction rows
  const transactionStrings =
    data?.map((item) => {
      const deposit = parseFloat(item.Deposit || item.deposit || 0);
      const withdrawal = parseFloat(
        item.Withdrwan || item.withdrawal || item.Withdrawn || 0,
      );
      const balance = parseFloat(item.Balance || item.balance || 0);

      const particulars = item.Particulars || item.particulars || "";
      const transDate = item.Trans_Date || item.trans_date || "";

      return `${fmtDate(transDate)}|${particulars}|${fmtAmt(
        deposit,
      )}|${fmtAmt(withdrawal)}|${fmtAmt(balance)}`;
    }) || [];

  const fullList = [...blankRows, ...transactionStrings];

  // ✅ Pagination
  const pages: string[][] = [];
  if (rowsPerPage > 0) {
    for (let i = 0; i < fullList.length; i += rowsPerPage) {
      pages.push(fullList.slice(i, i + rowsPerPage));
    }
  }

  const skipPages = Math.floor(blankCount / rowsPerPage);
  const visiblePages = pages.slice(skipPages);

  const lastSlValue =
    visiblePages.length > 0
      ? visiblePages[visiblePages.length - 1].length.toString()
      : "";

  // ✅ Last serial callback
  useEffect(() => {
    if (lastSlValue) {
      onLastSlChange?.(lastSlValue);
    }
  }, [lastSlValue, onLastSlChange]);

  // ✅ Render each row
  const renderLine = (line: string, i: number, section: "upper" | "lower") => {
    if (!line) {
      return (
        <div
          key={`empty-${section}-${i}`}
          style={{
            display: "flex",
            height: linesToPx(1),
            fontFamily: "Lucida Console, monospace",
            boxSizing: "border-box",
          }}
        >
          {/* Empty Line */}
        </div>
      );
    }

    const parts = line.split("|");
    const [date, particulars, deposit, withdrawal, balance] = parts.map(
      (p) => p?.trim() || "",
    );

    // Calculate serial number based on line position within page
    const sl = section === "upper" ? i + 1 : (param?.N_Up_Line || 0) + i + 1;

    return (
      <div
        key={`${section}-${i}`}
        style={{
          display: "flex",
          height: linesToPx(1),
          fontFamily: "Lucida Console, monospace",
          boxSizing: "border-box",
        }}
      >
        {/* Optional Serial Number column - keeping it as it was in user's image but aligning style */}
        <span
          style={{
            width: "1.2cm",
            fontSize: "11px",
            fontFamily: "Lucida Console, monospace",
            textAlign: "left",
            paddingLeft: "14px",
            boxSizing: "border-box",
            // border: "1px solid #ddd",
          }}
        >
          {sl}
        </span>

        <span
          style={{
            width: "2.5cm",
            fontSize: "11px",
            fontFamily: "Lucida Console, monospace",
            textAlign: "center",
            boxSizing: "border-box",
            // border: "1px solid #ddd",
            paddingLeft: "18px",
          }}
        >
          {date}
        </span>

        <span
          style={{
            width: "7cm",
            fontSize: "11px",
            fontFamily: "Lucida Console, monospace",
            textAlign: "left",
            paddingLeft: "20px",
            boxSizing: "border-box",
            // border: "1px solid #ddd",
          }}
        >
          {particulars}
        </span>

        <span
          style={{
            width: "3.5cm",
            fontSize: "11px",
            textAlign: "right",
            fontFamily: "Lucida Console, monospace",
            paddingRight: "4px",
            boxSizing: "border-box",
            // border: "1px solid #ddd",
          }}
        >
          {deposit}
        </span>

        <span
          style={{
            width: "3.5cm",
            fontSize: "11px",
            textAlign: "right",
            fontFamily: "Lucida Console, monospace",
            paddingRight: "4px",
            boxSizing: "border-box",
            // border: "1px solid #ddd",
          }}
        >
          {withdrawal && parseFloat(withdrawal) > 0 ? withdrawal : ""}
        </span>

        <span
          style={{
            width: "2.8cm",
            fontSize: "11px",
            fontFamily: "Lucida Console, monospace",
            textAlign: "right",
            boxSizing: "border-box",
            paddingRight: "8px",
            // border: "1px solid #ddd",
          }}
        >
          {balance}
        </span>
      </div>
    );
  };

  return (
    <div
      ref={printRef}
      className="flex flex-col"
      style={{
        width: `${param.N_Pass_W}cm`,
        marginLeft: "1cm",
        fontFamily: "Lucida Console, monospace",
      }}
    >
      {visiblePages.map((pageRows, pageIdx) => (
        <div
          key={pageIdx}
          style={{
            minHeight: `${param.N_Pass_H}cm`,
            pageBreakAfter: "always",
            breakAfter: "page",

            // 🔥 CRITICAL FIXES
            boxSizing: "border-box",
            paddingTop: 0, // Removed paddingTop to render margin as lines
            overflow: "visible",

            // optional micro-alignment fix
            transform: "translateY(0.01px)",
          }}
          className="flex flex-col w-full shrink-0"
        >
          {/* Top margin rendered as lines for testing */}
          <div className="flex flex-col shrink-0">
            {safeArray(
              pageIdx === 0 && showLine > (param?.N_Up_Line || 0)
                ? (param.N_Next_Gap || 0) +
                (param.N_Mid_Gap || 0) +
                (param.N_Up_Line || 0)
                : param.N_Next_Gap || 0,
            ).map((_, idx) => (
              <div
                key={`top-margin-${idx}`}
                style={{
                  height: linesToPx(1),
                  fontSize: "10px",
                  color: "#aaa",
                  display: "flex",
                  alignItems: "center",
                  paddingLeft: "10px",
                }}
              >
                {/* --- Top Margin Line {idx + 1} --- */}
              </div>
            ))}
          </div>

          {/* Upper section */}
          {!(pageIdx === 0 && showLine > (param?.N_Up_Line || 0)) && (
            <div
              style={{ minHeight: linesToPx(param.N_Up_Line) }}
              className="flex flex-col shrink-0"
            >
              {pageRows
                .slice(0, param.N_Up_Line)
                .map((line, i) => renderLine(line, i, "upper"))}
            </div>
          )}

          {/* Middle gap rendered as lines for testing */}
          {!(pageIdx === 0 && showLine > (param?.N_Up_Line || 0)) && (
            <div className="flex flex-col shrink-0">
              {safeArray(param.N_Mid_Gap || 0).map((_, idx) => (
                <div
                  key={`mid-gap-${idx}`}
                  style={{
                    height: linesToPx(1),
                    fontSize: "10px",
                    color: "#aaa",
                    display: "flex",
                    alignItems: "center",
                    paddingLeft: "10px",
                    boxSizing: "border-box",
                  }}
                >
                  {/* --- Mid Gap Line {idx + 1} --- */}
                </div>
              ))}
            </div>
          )}

          {/* Lower section */}
          <div
            style={{ minHeight: linesToPx(param.N_Dn_Line) }}
            className="flex flex-col shrink-0"
          >
            {pageRows
              .slice(param.N_Up_Line)
              .map((line, i) => renderLine(line, i, "lower"))}
          </div>
        </div>
      ))}
    </div>
  );
};

const TransPagePrint = ({
  param,
  data,
  showLine,
  printRef,
  onLastSlChange,
}: {
  param: PageParameter;
  data: any[];
  showLine: number;
  printRef: React.RefObject<HTMLDivElement | null>;
  onLastSlChange?: (lastSl: string) => void;
}) => {
  const rowsPerPage = Math.max(
    (param?.O_Up_Line || 0) + (param?.O_Dn_Line || 0),
    1,
  );

  const blankCount = Math.max(showLine - 1, 0);
  const blankRows = safeArray(blankCount).map(() => "");

  // ✅ Prepare transaction rows
  const transactionStrings =
    data?.map((item) => {
      const deposit = parseFloat(item.Deposit || item.deposit || 0);
      const withdrawal = parseFloat(
        item.Withdrwan || item.withdrawal || item.Withdrawn || 0,
      );
      const balance = parseFloat(item.Balance || item.balance || 0);

      const particulars = item.Particulars || item.particulars || "";
      const transDate = item.Trans_Date || item.trans_date || "";

      return `${fmtDate(transDate)}|${particulars}|${fmtAmt(
        deposit,
      )}|${fmtAmt(withdrawal)}|${fmtAmt(balance)}`;
    }) || [];

  const fullList = [...blankRows, ...transactionStrings];

  // ✅ Pagination
  const pages: string[][] = [];
  if (rowsPerPage > 0) {
    for (let i = 0; i < fullList.length; i += rowsPerPage) {
      pages.push(fullList.slice(i, i + rowsPerPage));
    }
  }

  const skipPages = Math.floor(blankCount / rowsPerPage);
  const visiblePages = pages.slice(skipPages);

  const lastSlValue =
    visiblePages.length > 0
      ? visiblePages[visiblePages.length - 1].length.toString()
      : "";

  // ✅ Last serial callback
  useEffect(() => {
    if (lastSlValue) {
      onLastSlChange?.(lastSlValue);
    }
  }, [lastSlValue, onLastSlChange]);

  // ✅ Render each row
  const renderLine = (line: string, i: number, section: "upper" | "lower") => {
    if (!line) {
      return (
        <div
          key={`empty-${section}-${i}`}
          style={{
            display: "flex",
            height: linesToPx(1),
            fontFamily: "Lucida Console, monospace",
            boxSizing: "border-box",
          }}
        ></div>
      );
    }

    const parts = line.split("|");
    const [date, particulars, deposit, withdrawal, balance] = parts.map(
      (p) => p?.trim() || "",
    );

    return (
      <div
        key={`${section}-${i}`}
        style={{
          display: "flex",
          height: linesToPx(1),
          fontFamily: "Lucida Console, monospace",
          boxSizing: "border-box",
        }}
      >
        <span
          style={{
            width: "2.5cm",
            fontSize: "11px",
            fontFamily: "Lucida Console, monospace",
            textAlign: "left",
            // paddingRight: "2px",
            paddingLeft: "14px",
            // border: "1px solid black",
            boxSizing: "border-box",
          }}
        >
          {date}
        </span>

        <span
          style={{
            width: "7cm",
            fontSize: "11px",
            fontFamily: "Lucida Console, monospace",
            textAlign: "left",
            paddingLeft: "2px",
            // border: "1px solid black",
            boxSizing: "border-box",
          }}
        >
          {particulars}
        </span>

        <span
          style={{
            width: "3.5cm",
            fontSize: "11px",
            textAlign: "right",
            fontFamily: "Lucida Console, monospace",
            paddingRight: "4px",
            // border: "1px solid black",
            boxSizing: "border-box",
          }}
        >
          {deposit}
        </span>

        <span
          style={{
            width: "3.5cm",
            fontSize: "11px",
            textAlign: "right",
            fontFamily: "Lucida Console, monospace",
            paddingRight: "4px",
            // border: "1px solid black",
            boxSizing: "border-box",
          }}
        >
          {withdrawal && parseFloat(withdrawal) > 0 ? withdrawal : ""}
        </span>

        <span
          style={{
            width: "2.8cm",
            fontSize: "11px",
            fontFamily: "Lucida Console, monospace",
            textAlign: "right",
            // border: "1px solid black",
            boxSizing: "border-box",
            paddingRight: "4px",
          }}
        >
          {balance}
        </span>
      </div>
    );
  };

  return (
    <div
      ref={printRef}
      className="flex flex-col"
      style={{
        width: `${param.O_Pass_W}cm`,
        marginLeft: "1cm",
        fontFamily: "Lucida Console, monospace",
      }}
    >
      {visiblePages.map((pageRows, pageIdx) => (
        <div
          key={pageIdx}
          style={{
            minHeight: `${param.O_Pass_H}cm`,
            pageBreakAfter: "always",
            breakAfter: "page",

            // 🔥 CRITICAL FIXES
            boxSizing: "border-box",
            paddingTop: 0, // Removed paddingTop to render margin as lines
            overflow: "visible",

            // optional micro-alignment fix
            transform: "translateY(0.01px)",
          }}
          className="flex flex-col w-full shrink-0"
        >
          {/* Top margin rendered as lines for testing */}
          <div className="flex flex-col shrink-0">
            {safeArray(
              pageIdx === 0 && showLine > param.O_Up_Line
                ? (param.O_Next_Gap || 0) +
                (param.O_Mid_Gap || 0) +
                (param.O_Up_Line || 0)
                : param.O_Next_Gap || 0,
            ).map((_, idx) => (
              <div
                key={`top-margin-${idx}`}
                style={{
                  height: linesToPx(1),
                  fontSize: "10px",
                  color: "#aaa",
                  display: "flex",
                  alignItems: "center",
                  paddingLeft: "10px",
                }}
              >
                {/* --- Top Margin Line {idx + 1} --- */}
              </div>
            ))}
          </div>
          {/* Upper section */}
          {!(pageIdx === 0 && showLine > param.O_Up_Line) && (
            <div
              style={{ minHeight: linesToPx(param.O_Up_Line) }}
              className="flex flex-col shrink-0"
            >
              {pageRows
                .slice(0, param.O_Up_Line)
                .map((line, i) => renderLine(line, i, "upper"))}
            </div>
          )}

          {/* Middle gap rendered as lines for testing */}
          {!(pageIdx === 0 && showLine > param.O_Up_Line) && (
            <div className="flex flex-col shrink-0">
              {safeArray(param.O_Mid_Gap || 0).map((_, idx) => (
                <div
                  key={`mid-gap-${idx}`}
                  style={{
                    height: linesToPx(1),
                    fontSize: "10px",
                    color: "#aaa",
                    display: "flex",
                    alignItems: "center",
                    paddingLeft: "10px",
                    boxSizing: "border-box",
                  }}
                >
                  {/* --- Mid Gap Line {idx + 1} --- */}
                </div>
              ))}
            </div>
          )}

          {/* Lower section */}
          <div
            style={{ minHeight: linesToPx(param.O_Dn_Line) }}
            className="flex flex-col shrink-0"
          >
            {pageRows
              .slice(param.O_Up_Line)
              .map((line, i) => renderLine(line, i, "lower"))}
          </div>
        </div>
      ))}
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const PassbookPrintDialog = ({
  loading,
  dialougeOpen,
  setDialougeOpen,
  pageData,
  innerData,
  showPage,
  showLine,
  handleUpdateTrans,
  pushLogApiCall,
}: PassbookPrintDialogProps) => {
  // ─── State for tracking last SL number ───────────────────────────────────────────
  const [lastSlNumber, setLastSlNumber] = useState<string>("");

  // ─── Refs ───────────────────────────────────────────────────────────────────────
  const firstPageRef = useRef<HTMLDivElement>(null);
  const transPageRef = useRef<HTMLDivElement>(null);
  const innerPageRef = useRef<HTMLDivElement>(null);
  const [showPrintSuccess, setShowPrintSuccess] = useState(false);

  // Move useSelector after other hooks to maintain consistent order
  const param: PageParameter = useSelector(
    (state: any) => state.printPassbookSlice.configData,
  );

  const normalizedPage = showPage?.toUpperCase();
  const isFirstPage = normalizedPage === "FIRST";
  const isTransPage = normalizedPage === "TRANS";
  const isInnerPage = normalizedPage === "INNER";
  const showLineNum = Math.max(
    isNaN(Number(showLine)) ? 1 : Number(showLine),
    1,
  );

  // Handle null param by providing default values
  const currentParam = param
    ? {
      Pass_H: isFirstPage ? param.N_Pass_H : param.O_Pass_H,
      Pass_W: isFirstPage ? param.N_Pass_W : param.O_Pass_W,
      First_Top: isFirstPage ? param.N_1st_Top : param.O_1st_Top,
      Up_Line: isFirstPage ? param.N_Up_Line : param.O_Up_Line,
      Dn_Line: isFirstPage ? param.N_Dn_Line : param.O_Dn_Line,
      Mid_Gap: isFirstPage ? param.N_Mid_Gap : param.O_Mid_Gap,
      Next_Gap: isFirstPage ? param.N_Next_Gap : param.O_Next_Gap,
    }
    : {
      Pass_H: 0,
      Pass_W: 0,
      First_Top: 0,
      Up_Line: 0,
      Dn_Line: 0,
      Mid_Gap: 0,
      Next_Gap: 0,
    };

  const page = pageData && !Array.isArray(pageData) ? (pageData as PageDataObject) : null;

  const isSavingsPassbook =
    !!page &&
    (Number(page.Is_Savings) === 1 || Number(page.Policy_Id) >= 1000000000);

  const hasValue = (value: unknown) => {
    if (value === null || value === undefined) return false;
    return String(value).trim() !== "";
  };

  const displayOrNA = (value: unknown) => {
    if (!hasValue(value)) return "N/A";
    return String(value).trim();
  };

  const jointMemberDisplay = page
    ? [
        page.Joint_Member_Name,
        page.Joint_Member_Code,
        page.Joint_Member_Id,
      ]
        .filter((v) => hasValue(v))
        .map(String)
        .join(" - ")
    : "";

  const jointMemberName = page?.Joint_Member_Name || jointMemberDisplay;

  const rawFirstPageData: string[] = page
    ? isSavingsPassbook
      ? [
          `${page.Branch_Name || ""} (${page.Branch_Code || ""})`,
          `${page.Branch_Address || ""}`,
          "",
          `Member Id : ${displayOrNA(page.Member_Id ?? page.Member_Code)}`,
          `Member Name : ${displayOrNA(page.Name)}`,
          `Address : ${displayOrNA(page.Address)}`,
          `Contact No : ${displayOrNA(page.Mobile)}`,
          `Account Type : ${displayOrNA(page.Pol_Type)}`,
          `Account No. : ${displayOrNA(page.Account_No ?? page.Policy_No)}`,
          ...(hasValue(jointMemberName)
            ? [`Joint Member Name : ${String(jointMemberName).trim()}`]
            : []),
          ...(hasValue(page.Nominee_Name)
            ? [`Nominee Name : ${String(page.Nominee_Name).trim()}`]
            : []),
          `Open Date : ${displayOrNA(
            fmtDate(page.Open_Date || page.Policy_Date) || null,
          )}`,
        ]
      : [
          `${page.Branch_Name || ""} (${page.Branch_Code || ""})`,
          `${page.Branch_Address || ""}`,
          "",
          `Member Code : ${page.Member_Code || ""}`,
          `Member Name : ${page.Name || ""}`,
          `Address : ${page.Address || ""}`,
          `Contact No : ${page.Mobile || ""}`,
          `Policy Name : ${page.Plan_Name || ""}`,
          `Policy No. : ${page.Policy_No || ""}`,
          `Policy Amount : ${page.Policy_Amount || ""}`,
          `Date of Opening : ${page.Policy_Date ? fmtDate(page.Policy_Date) : ""}`,
          ...(page.Type_Cd === 3 || page.Type_Cd === 4
            ? [
                `ROI (%) : ${page.Interest_Rate || ""}`,
                `Maturity Amount : ${page.Maturity_Amount || ""}`,
                `Maturity Date : ${page.Maturity_Date ? fmtDate(page.Maturity_Date) : ""}`,
              ]
            : []),
        ]
    : [];

  // Calculate last page length for handleUpdateTrans
  const rowsPerPage = Math.max(currentParam.Up_Line + currentParam.Dn_Line, 1);
  const blankCount = Math.max(showLineNum - 1, 0);
  const skipPages = Math.floor(blankCount / rowsPerPage);

  // Get the appropriate data for progress tracking
  const currentDataCount = isFirstPage
    ? rawFirstPageData.length
    : Array.isArray(innerData)
      ? innerData.length
      : 0;

  const totalLines = blankCount + currentDataCount;
  const totalPages = Math.ceil(totalLines / rowsPerPage);
  const visiblePagesCount = Math.max(0, totalPages - skipPages);

  // Calculate lines on the last page
  const lastPageTotalLines =
    totalLines % rowsPerPage || (totalLines > 0 ? rowsPerPage : 0);
  const lastPageLength = lastPageTotalLines;

  const pageStyle = `
    @page {
      size: ${currentParam.Pass_W}cm ${currentParam.Pass_H}cm;
      margin: 0;
    }
    @media print {
      body { margin: 0; }
    }
  `;

  const printFirstPage = useReactToPrint({
    contentRef: firstPageRef,
    documentTitle: "Passbook – Front Page",
    pageStyle,
  });

  const printTransPage = useReactToPrint({
    contentRef: transPageRef,
    documentTitle: "Passbook – Old Inner Page",
    pageStyle,
    onAfterPrint: () => setShowPrintSuccess(true),
  });

  const printInnerPage = useReactToPrint({
    contentRef: innerPageRef,
    documentTitle: "Passbook – Inner Page",
    pageStyle,
    onAfterPrint: () => setShowPrintSuccess(true),
  });

  const handlePrint = () => {
    if (isFirstPage) printFirstPage();
    else if (isTransPage) printTransPage();
    else if (isInnerPage) printInnerPage();
  };

  const hasData = isFirstPage
    ? rawFirstPageData.length > 0
    : isTransPage
      ? Array.isArray(innerData) && innerData.length > 0
      : isInnerPage
        ? Array.isArray(innerData) && innerData.length > 0
        : false;

  const headerLabel = isFirstPage
    ? "Front Page"
    : isTransPage
      ? "Old Inner Page"
      : isInnerPage
        ? "Inner Page"
        : "No Selection";

  // Function to handle push log API call (Yes on print success)
  const handlePushLogCall = () => {
    if (!pushLogApiCall) {
      return;
    }

    const toYmd = (value: any) => {
      if (value === null || value === undefined || value === "") return "";
      if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
        return value.slice(0, 10);
      }
      const d = value instanceof Date ? value : new Date(value);
      if (Number.isNaN(d.getTime())) return "";
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    };

    const currentDate = toYmd(new Date());

    // Last printed transaction from GetTransData (policy receipts or savings SavTrns_Id)
    const lastTransData =
      innerData && Array.isArray(innerData) && innerData.length > 0
        ? (innerData[innerData.length - 1] as any)
        : null;

    const transDate = lastTransData?.Trans_Date
      ? toYmd(lastTransData.Trans_Date)
      : "";

    const transSl =
      lastTransData?.Trans_Sl ??
      lastTransData?.trans_sl ??
      lastTransData?.SavTrns_Id ??
      "";

    const lineNo =
      lastSlNumber ||
      (lastPageLength > 0 ? String(lastPageLength) : "") ||
      showLine;

    pushLogApiCall({
      date: currentDate,
      trans_date: transDate,
      trans_sl: transSl,
      line_no: lineNo,
    });
  };

  return (
    <>
      <Dialog open={dialougeOpen}>
        <DialogContent
          showCloseButton={false}
          className="
            !flex !flex-col !gap-0 !p-0
            w-full
            max-w-[calc(100vw-1rem)]
            xs:max-w-[calc(100vw-2rem)]
            sm:max-w-2xl
            md:max-w-5xl
            lg:max-w-6xl
            xl:max-w-7xl
            max-h-[95dvh]
            rounded-2xl
            border-0
            overflow-hidden
            shadow-2xl
          "
        >
          {!param ? (
            <>
              <DialogHeader>
                <DialogTitle>Loading configuration...</DialogTitle>
              </DialogHeader>
              <div className="flex items-center justify-center p-8">
                <div className="text-lg">
                  Please wait while configuration loads.
                </div>
              </div>
            </>
          ) : (
            <>
              <DialogHeader className="px-6 py-4 border-b bg-gray-50 shrink-0">
                <DialogTitle className="flex items-center gap-3 text-lg font-semibold">
                  <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
                    <svg
                      className="h-4 w-4 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                      />
                    </svg>
                  </div>
                  <span>Print Passbook</span>
                  <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full ml-2 shrink-0 font-medium">
                    {headerLabel}
                  </span>
                </DialogTitle>
              </DialogHeader>

              {/* ── Preview area — scrollable ── */}
              <div className="flex-1 min-h-0 overflow-auto bg-linear-to-br from-gray-50 to-gray-100">
                <div className="flex justify-center p-6">
                  {isFirstPage ? (
                    <FirstPagePrint
                      param={param}
                      data={rawFirstPageData}
                      showLine={showLineNum}
                      printRef={firstPageRef}
                    />
                  ) : isTransPage ? (
                    <TransPagePrint
                      param={param}
                      data={innerData}
                      showLine={showLineNum}
                      printRef={transPageRef}
                      onLastSlChange={setLastSlNumber}
                    />
                  ) : isInnerPage ? (
                    <InnerPagePrint
                      param={param}
                      data={innerData}
                      showLine={showLineNum}
                      printRef={innerPageRef}
                      onLastSlChange={setLastSlNumber}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                      <p className="text-lg font-medium">
                        No page type selected.
                      </p>
                      <p className="text-sm">
                        Select "Front Page", "Old Inner Page", or "Inner Page"
                        to preview.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* ── Footer buttons ── */}
              <div className="flex justify-between items-center px-6 py-4 border-t bg-gray-50 shrink-0">
                <div className="text-sm text-gray-500">
                  {hasData ? (
                    <span className="flex items-center gap-2">
                      <svg
                        className="h-4 w-4 text-green-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      Ready to print
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <svg
                        className="h-4 w-4 text-amber-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 15.5c-.77.833.192 2.5 1.732 2.5z"
                        />
                      </svg>
                      No data to print
                    </span>
                  )}
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="px-6 py-2 h-10 gap-2"
                    onClick={() => setDialougeOpen(false)}
                  >
                    <X className="h-4 w-4" />
                    Cancel
                  </Button>
                  <Button
                    disabled={!hasData || loading}
                    onClick={handlePrint}
                    className="px-6 py-2 h-10 gap-2 bg-blue-600 hover:bg-blue-700"
                  >
                    {loading ? (
                      <ClipLoader color="#fff" size={18} />
                    ) : (
                      <>
                        <Printer className="h-4 w-4" />
                        Print
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Print success confirmation ── */}
      <Dialog open={showPrintSuccess}>
        <DialogContent
          className="w-[90vw] max-w-sm rounded-xl p-6"
          showCloseButton={false}
        >
          <DialogTitle className="text-center text-base sm:text-lg font-medium py-2">
            Did you print successfully?
          </DialogTitle>
          <div className="flex gap-2 mt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowPrintSuccess(false)}
            >
              No
            </Button>
            <Button
              className="flex-1"
              onClick={() => {
                setShowPrintSuccess(false);
                handleUpdateTrans?.(lastPageLength);
                handlePushLogCall();
                setDialougeOpen(false)
              }}
            >
              Yes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PassbookPrintDialog;
