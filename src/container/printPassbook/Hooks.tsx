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
  getTransDataApi,
  pushLogApi,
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
      type: "",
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

  useEffect(() => {
    if (prevPoliDate.current && prevPoliDate.current !== poliDate) {
      form.setValue("Last_Trans_Sl", "");
    }
    prevPoliDate.current = poliDate;
  }, [poliDate, form]);

  // ── Approved-form submit (1 = Passbook, 2 = Certificate, 3 = SB/Current) ───
  const onSubmit = async (data: any) => {
    try {
      if (!data.type) {
        toast.error("Please fill in all required fields");
        return;
      }

      if (data.type === "3") {
        if (!String(data.accountNo || "").trim()) {
          toast.error("Please enter account number");
          return;
        }
        // SB / Current Passbook print API to be wired when available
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
          dispatch(setPassbookData(res.data.details[0]));
          form.setValue("poliId", res.data.details[0].Policy_Id);
          form.setValue("Last_Trans_Sl", res.data.details[0].Last_Trans_Sl);
          const date =
            res.data.details[0].Last_Trans_Date === null ||
              res.data.details[0].Last_Trans_Date === undefined
              ? res.data.details[0].Policy_Date
              : res.data.details[0].Last_Trans_Date;
          form.setValue("poliDate", date);

          const LNo =
            res.data.details[0].Last_Line_No === null ||
              res.data.details[0].Last_Line_No === undefined ||
              res.data.details[0].Last_Line_No === ""
              ? "1"
              : res.data.details[0].Last_Line_No.toString();

          form.setValue("lineNo", LNo);
        } else {
          toast.error(res.data.details || "Failed to fetch passbook data");
          // Clear form fields on error
          form.setValue("poliId", "");
          form.setValue("poliDate", "");
          form.setValue("lineNo", "");
          form.setValue("Last_Trans_Sl", "");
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

  const getTransDataApiCall = async (pol_id: string, date: string) => {
    const last_sl = form.getValues("Last_Trans_Sl")
      ? form.getValues("Last_Trans_Sl")
      : null;
    try {
      const res = await getTransDataApi(pol_id, date, last_sl || "");
      if (res.data.message === "Success") {
        dispatch(setInnerData(res.data.details));
      }
    } catch (error) {
      console.log("getTransData error=", error);
      dispatch(setInnerData([]));
    }
  };

  const handlePassbook = async (data: any) => {
    const { option, lastSi } = data;
    try {
      console.log("handlePassbook=", data);
      setPrintDialogOpen(true);
      const selectOption =
        option === "1" ? "FIRST" : option === "2" ? "INNER" : "TRANS";
      setShowPage(selectOption);
      setShowLine(lastSi || "1");
    } catch (error) {
      console.log("handlePassbook error=", error);
    }
  };

  const pushLogApiCall = async (data: any) => {
    console.log("pushLogApiCall=", data);
    const payload = {
      pol_id: form.getValues("poliId"),
      date: data.date,
      trans_date: data.trans_date,
      trans_sl: data.trans_sl,
      line_no: data.line_no,
      branch_id: orgBranchId,
    };
    try {
      await pushLogApi(payload);
    } catch (error) {
      console.log("pushLogApiCall error=", error);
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
