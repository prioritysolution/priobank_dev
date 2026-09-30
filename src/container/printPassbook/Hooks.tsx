"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { useEffect, useState, useRef } from "react";
import {
  generateCertificateApi,
  getConfigApi,
  getOptionsApi,
  getPrintDataApi,
  getSbPrintDataApi,
  getSbTransDataApi,
  getTransDataApi,
  pushLogApi,
  sbPushLogApi,
} from "./printPassbookApis";
import { useDispatch, useSelector } from "react-redux";
import {
  setCertificateData,
  setConfigData,
  setInnerData,
  setOptionsData,
  setPassbookData,
} from "./printPassbookReducer";
import toast from "react-hot-toast";
import getCookieData from "@/src/utils/getCookieData";

// ─── Types ────────────────────────────────────────────────────────────────────

/** Shape returned by the hook for use in the container/component */
export interface PrintDialogProps {
  loading: boolean;
  dialougeOpen: boolean;
  setDialougeOpen: (open: boolean) => void;
  pageParameter: any;
  pageData: any[];
  showPage: string;
  showLine: string;
  handleUpdateTrans: (printedCount: number) => void;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const usePrintPassbook = () => {
  const dispatch = useDispatch();
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  useEffect(() => {
    if (typeof window !== "undefined") {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  const passbookData = useSelector(
    (state: any) => state.printPassbookSlice.passbookData,
  );
  const innerData = useSelector(
    (state: any) => state.printPassbookSlice.innerData,
  );

  // ── Local state ──────────────────────────────────────────────────────────────
  const [certificateOpen, setCertificateOpen] = useState(false);
  const [printDialogOpen, setPrintDialogOpen] = useState(false);
  const [printLoading, setPrintLoading] = useState(false);

  /** "FIRST" | "TRANS" | "INNER" | "" — which section of the passbook to display */
  const [showPage, setShowPage] = useState<"FIRST" | "TRANS" | "INNER" | "">(
    "",
  );
  /** Starting line on the physical passbook (already printed) */
  const [showLine, setShowLine] = useState("1");
  /** Data array – string[] for FIRST, TransactionRow[] for TRANS */
  const [pageData, setPageData] = useState<any[]>([]);
  /** Currently selected account id (for TRANS updates) */
  const [currentAcctId, setCurrentAcctId] = useState("");

  // ── Approved-form (select type + policy / account) ─────────────────────────
  const formSchema = yup.object({
    type: yup.string().required("Type is required"),
    poliNo: yup.string().when("type", {
      is: (val: string) => val === "1" || val === "2",
      then: (schema) => schema.required("Policy Number is required"),
      otherwise: (schema) => schema.nullable().optional(),
    }),
    accountNo: yup.string().when("type", {
      is: "3",
      then: (schema) => schema.required("Account No. is required"),
      otherwise: (schema) => schema.nullable().optional(),
    }),
    poliDate: yup.string().nullable().optional(),
    poliId: yup.string().nullable().optional(),
    lineNo: yup.string().nullable().optional(),
    Last_Trans_Sl: yup.string().nullable().optional(),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      type: "1", // Passbook selected by default
      poliNo: "",
      accountNo: "",
      poliDate: "",
      poliId: "",
      lineNo: "",
      Last_Trans_Sl: "",
    },
    mode: "onChange", // Enable validation on change
  });

  const poliDate = form.watch("poliDate");
  const prevPoliDate = useRef(poliDate);
  /** Print position from GetPrintData / PushLog — a date equal to this is not a user edit. */
  const savedPrintPosition = useRef<{ date: any; sl: any }>({
    date: "",
    sl: "",
  });

  useEffect(() => {
    if (prevPoliDate.current && prevPoliDate.current !== poliDate) {
      const saved = savedPrintPosition.current;
      const isSavedDate =
        !!saved.date && toApiDate(poliDate) === toApiDate(saved.date);
      form.setValue("Last_Trans_Sl", isSavedDate ? (saved.sl ?? "") : "");
    }
    prevPoliDate.current = poliDate;
  }, [poliDate, form]);

  const isSbType = () => String(form.getValues("type")) === "3";

  /** Apply GetPrintData header into form — policy uses Policy_Id, SB/Current uses Account_Id. */
  const applyPrintDataHeader = (detail: any) => {
    const isSb = isSbType();
    dispatch(setPassbookData(isSb ? { ...detail, Is_Savings: 1 } : detail));
    form.setValue("poliId", isSb ? detail.Account_Id : detail.Policy_Id);
    form.setValue("Last_Trans_Sl", detail.Last_Trans_Sl);
    const date =
      detail.Last_Trans_Date === null || detail.Last_Trans_Date === undefined
        ? detail.Policy_Date
        : detail.Last_Trans_Date;
    savedPrintPosition.current = { date, sl: detail.Last_Trans_Sl };
    form.setValue("poliDate", date);

    const LNo =
      detail.Last_Line_No === null ||
      detail.Last_Line_No === undefined ||
      detail.Last_Line_No === ""
        ? "1"
        : detail.Last_Line_No.toString();

    form.setValue("lineNo", LNo);
  };

  const clearPrintDataHeader = () => {
    savedPrintPosition.current = { date: "", sl: "" };
    form.setValue("poliId", "");
    form.setValue("poliDate", "");
    form.setValue("lineNo", "");
    form.setValue("Last_Trans_Sl", "");
  };

  // ── Approved-form submit (1 = Passbook, 2 = Certificate, 3 = SB/Current) ───
  const onSubmit = async (data: any) => {
    try {
      if (!data.type) {
        toast.error("Please fill in all required fields");
        return;
      }

      // SB / Current — SBPassbook GetPrintData / GetTransData / PushLog keyed by Account_Id
      if (data.type === "3") {
        const accountNo = String(data.accountNo || "").trim();
        if (!accountNo) {
          toast.error("Please enter account number");
          return;
        }
        const res = await getSbPrintDataApi(accountNo);
        if (res.data.message === "Success") {
          applyPrintDataHeader(res.data.details[0]);
        } else {
          toast.error(res.data.details || "Failed to fetch passbook data");
          clearPrintDataHeader();
        }
        return;
      }

      if (!data.poliNo) {
        toast.error("Please fill in all required fields");
        return;
      }

      if (data.type === "2") {
        // Certificate flow (unchanged)
        const res = await generateCertificateApi(data.poliNo);
        if (res.data.message === "Success") {
          dispatch(setCertificateData(res.data.details[0]));
          setCertificateOpen(true);
        } else {
          toast.error(res.data.details || "Failed to generate certificate");
        }
      } else {
        const res = await getPrintDataApi(data.poliNo);
        if (res.data.message === "Success") {
          applyPrintDataHeader(res.data.details[0]);
        } else {
          toast.error(res.data.details || "Failed to fetch passbook data");
          clearPrintDataHeader();
        }
      }
    } catch (error) {
      console.log("onSubmit error=", error);
      toast.error("An error occurred while processing your request");
    }
  };

  // ── Config / Options loaders ─────────────────────────────────────────────────
  const getConfigApiCall = async () => {
    try {
      const res = await getConfigApi();
      if (res.data.message === "Success") {
        dispatch(setConfigData(res.data.details[0]));
      }
    } catch (error) {
      console.log("getConfig error=", error);
    }
  };

  const getOptionsApiCall = async () => {
    try {
      const res = await getOptionsApi();
      if (res.data.message === "Success") {
        dispatch(setOptionsData(res.data.details));
      }
    } catch (error) {
      console.log("getOptions error=", error);
    }
  };

  /** Calendar YYYY-MM-DD without timezone shift (policy + savings PushLog). */
  const toApiDate = (value: any) => {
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

  /** Latest request wins — the auto-load effect and Next can overlap. */
  const transRequestSeq = useRef(0);

  const getTransDataApiCall = async (
    pol_id: string,
    date: string,
  ): Promise<{ rows: any[]; message: string }> => {
    const requestId = ++transRequestSeq.current;
    const last_sl = form.getValues("Last_Trans_Sl")
      ? form.getValues("Last_Trans_Sl")
      : null;
    const apiDate = toApiDate(date) || date;
    try {
      const res = isSbType()
        ? await getSbTransDataApi(pol_id, apiDate, last_sl ?? "")
        : await getTransDataApi(pol_id, apiDate, last_sl);
      const message = res?.data?.message;
      const payload = res?.data?.details ?? res?.data?.Data;
      const rows =
        (message === "Success" || message === "Data Found") &&
        Array.isArray(payload)
          ? payload
          : [];
      if (requestId === transRequestSeq.current) {
        dispatch(setInnerData(rows));
      }
      return {
        rows,
        message:
          typeof payload === "string" ? payload : String(message || ""),
      };
    } catch (error: any) {
      console.log("getTransData error=", error);
      if (requestId === transRequestSeq.current) {
        dispatch(setInnerData([]));
      }
      return {
        rows: [],
        message:
          error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to fetch transaction data",
      };
    }
  };

  const handlePassbook = async (data: any) => {
    const { option, lastSi } = data;
    try {
      console.log("handlePassbook=", data);
      const selectOption =
        option === "1" ? "FIRST" : option === "2" ? "INNER" : "TRANS";
      setShowPage(selectOption);
      setShowLine(lastSi || "1");
      setPrintDialogOpen(true);

      if (selectOption === "FIRST") return;

      const isSb = isSbType();
      const pol_id =
        form.getValues("poliId") ||
        (isSb ? passbookData?.Account_Id : passbookData?.Policy_Id);
      const date =
        toApiDate(form.getValues("poliDate")) ||
        toApiDate(passbookData?.Policy_Date);
      if (!pol_id || !date) {
        toast.error(
          isSb
            ? "Account id or last print date is missing"
            : "Policy id or last print date is missing",
        );
        return;
      }

      setPrintLoading(true);
      const { rows, message } = await getTransDataApiCall(
        String(pol_id),
        date,
      );
      if (rows.length === 0) {
        const isEmptyResult =
          !message ||
          ["Success", "Data Found", "No Data Found"].includes(message);
        toast.error(
          isEmptyResult
            ? "No new approved transactions to print after the last printed entry"
            : message,
        );
      }
    } catch (error) {
      console.log("handlePassbook error=", error);
    } finally {
      setPrintLoading(false);
    }
  };

  const pushLogApiCall = async (data: any) => {
    const isSb = isSbType();
    const polIdRaw =
      form.getValues("poliId") ||
      (isSb ? passbookData?.Account_Id : passbookData?.Policy_Id);
    const pol_id = Number(polIdRaw);
    const branch_id = Number(orgBranchId);
    const trans_sl = Number(data.trans_sl);
    const line_no = Number(data.line_no);
    const date = toApiDate(data.date) || toApiDate(new Date());
    const trans_date = toApiDate(data.trans_date);

    if (!pol_id || Number.isNaN(pol_id)) {
      toast.error("Account / Policy id missing for print log");
      return;
    }
    if (!branch_id || Number.isNaN(branch_id)) {
      toast.error("Branch id is required for print log");
      return;
    }
    if (!trans_date) {
      toast.error("Last transaction date is required for print log");
      return;
    }
    if (data.trans_sl === "" || data.trans_sl === null || Number.isNaN(trans_sl)) {
      toast.error("Last transaction serial is required for print log");
      return;
    }
    if (data.line_no === "" || data.line_no === null || Number.isNaN(line_no)) {
      toast.error("Line no is required for print log");
      return;
    }

    const logFields = { date, trans_date, trans_sl, line_no, branch_id };

    try {
      const res = isSb
        ? await sbPushLogApi({ account_id: pol_id, ...logFields })
        : await pushLogApi({ pol_id, ...logFields });
      if (res?.data?.message === "Success") {
        toast.success(
          res.data.details || "Passbook print log saved successfully",
        );

        // Keep form position in sync for next print (policy + savings)
        const nextLine =
          res.data.last_line_no !== undefined && res.data.last_line_no !== null
            ? String(Number(res.data.last_line_no) + 1)
            : String(line_no + 1);
        const nextSl =
          res.data.last_trans_sl !== undefined && res.data.last_trans_sl !== null
            ? res.data.last_trans_sl
            : trans_sl;
        const nextDate = res.data.last_trans_date
          ? toApiDate(res.data.last_trans_date)
          : trans_date;
        savedPrintPosition.current = { date: nextDate, sl: nextSl };
        form.setValue("Last_Trans_Sl", nextSl);
        form.setValue("poliDate", nextDate);
        form.setValue("lineNo", nextLine);

        if (passbookData) {
          dispatch(
            setPassbookData({
              ...passbookData,
              Last_Trans_Sl:
                res.data.last_trans_sl !== undefined &&
                res.data.last_trans_sl !== null
                  ? res.data.last_trans_sl
                  : trans_sl,
              Last_Trans_Date: res.data.last_trans_date || trans_date,
              Last_Line_No:
                res.data.last_line_no !== undefined &&
                res.data.last_line_no !== null
                  ? res.data.last_line_no
                  : line_no,
            }),
          );
        }
      } else {
        toast.error(
          res?.data?.details ||
            res?.data?.message ||
            "Failed to save print log",
        );
      }
    } catch (error: any) {
      console.log("pushLogApiCall error=", error);
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to save print log",
      );
    }
  };

  const printDialogProps = {
    loading: printLoading,
    dialougeOpen: printDialogOpen,
    setDialougeOpen: setPrintDialogOpen,
    showPage: showPage,
    showLine: showLine,
    pageData: passbookData,
    // pageData: "",
    innerData: innerData,
    // innerData: [],
    poliId: form.getValues("poliId"),
    pushLogApiCall: pushLogApiCall,
  };

  return {
    form,
    onSubmit,
    certificateOpen,
    setCertificateOpen,
    getConfigApiCall,
    getOptionsApiCall,
    handlePassbook,
    printDialogProps,
    getTransDataApiCall,
    pushLogApiCall,
  };
};
