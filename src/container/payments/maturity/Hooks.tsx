"use client";

import * as yup from "yup";
import getCookieData from "@/src/utils/getCookieData";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { useForm, useWatch } from "react-hook-form";
import { format } from "date-fns";
import toast from "react-hot-toast";
import {
  calMaturityPaymentApi,
  getMaturityPolDetailsApi,
  getMemberBankDetailsApi,
  getOperateBranchApi,
  postMaturityApi,
} from "./MaturityApi";
import { setMaturityDetails, setOperateBranch } from "./MaturityReducer";

const emptyDefaults = {
  poliNo: "",
  Policy_Id: "",
  Type_Cd: "",
  duration: "",
  poliType: "",
  policyPlan: "",
  poliAmount: "",
  maturityAmount: "",
  maturityDate: "",
  roi: "",
  totalDeposit: "",
  interestAmount: "",
  totalAmount: "",
  memId: "",
  Member_Id: "",
  memName: "",
  memMobile: "",
  isPremature: "",
  purpId: "",
  purpName: "",
  paidAmount: "",
  paidDate: null as Date | null,
  closingDate: null as Date | null,
  payMode: "",
  transNo: "",
  branchId: "",
  bankIfsc: "",
  bankName: "",
  bankBranch: "",
  accountNo: "",
  holderName: "",
};

/** API: 1 = Cash, 2 = Bank */
const payModeCode = (mode: string) => {
  if (mode === "Bank") return 2;
  return 1;
};

const toNum = (v: unknown) => {
  const n = parseFloat(String(v ?? "").replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
};

const fmtAmt = (n: number) =>
  Number.isFinite(n) ? n.toFixed(2).replace(/\.00$/, "") : "";

const parseDuration = (data: any) => {
  const direct =
    data?.Duration ?? data?.Term ?? data?.Plan_Duration ?? data?.Months;
  if (direct != null && String(direct).trim() !== "") {
    return String(direct).replace(/[^\d.]/g, "");
  }
  const plan = String(data?.Plan_Name ?? "");
  const match = plan.match(/(\d+)\s*(month|yr|year|m)?/i);
  return match?.[1] ?? "";
};

const fmtDate = (value: Date | string | null | undefined) => {
  if (!value) return "";
  try {
    const d = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    return format(d, "yyyy-MM-dd");
  } catch {
    return "";
  }
};

const ensureClosingDate = (
  form: ReturnType<typeof useForm>,
  preferred?: Date | string | null,
) => {
  const existing = preferred ?? form.getValues("closingDate");
  const asStr = fmtDate(existing as Date | string | null);
  if (asStr) return asStr;

  const today = new Date();
  today.setHours(12, 0, 0, 0);
  form.setValue("closingDate", today as any);
  return fmtDate(today);
};

export const useMaturity = () => {
  const dispatch = useDispatch();
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const skipCalcRef = useRef(false);
  const lastCalcKeyRef = useRef("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  const formSchema = yup.object({
    poliNo: yup.string().required("Policy number is required"),
    Policy_Id: yup.string(),
    Type_Cd: yup.string(),
    duration: yup.string(),
    poliType: yup.string(),
    policyPlan: yup.string(),
    poliAmount: yup.string(),
    maturityAmount: yup.string().required("Maturity amount is required"),
    maturityDate: yup.string(),
    roi: yup.string().required("ROI is required"),
    totalDeposit: yup.string(),
    interestAmount: yup.string(),
    totalAmount: yup.string(),
    memId: yup.string(),
    Member_Id: yup.string(),
    memName: yup.string(),
    memMobile: yup.string(),
    isPremature: yup.string(),
    purpId: yup.string(),
    purpName: yup.string(),
    paidAmount: yup.string(),
    paidDate: yup.date().required("Payment date is required").nullable(),
    closingDate: yup.date().required("Closing date is required").nullable(),
    payMode: yup.string().required("Payment mode is required"),
    transNo: yup.string(),
    branchId: yup.string(),
    bankIfsc: yup.string(),
    bankName: yup.string(),
    bankBranch: yup.string(),
    accountNo: yup.string().when("payMode", {
      is: "Bank",
      then: (schema) =>
        schema.test(
          "has-account",
          "Member bank account details not found",
          (value) => Boolean(value && String(value).trim()),
        ),
      otherwise: (schema) => schema.notRequired(),
    }),
    holderName: yup.string(),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: emptyDefaults,
  });

  const poliNo = useWatch({ control: form.control, name: "poliNo" });
  const policyId = useWatch({ control: form.control, name: "Policy_Id" });
  const roi = useWatch({ control: form.control, name: "roi" });
  const closingDate = useWatch({ control: form.control, name: "closingDate" });
  const isPremature = useWatch({ control: form.control, name: "isPremature" });
  const payMode = useWatch({ control: form.control, name: "payMode" });
  const memberId = useWatch({ control: form.control, name: "Member_Id" });
  const memCode = useWatch({ control: form.control, name: "memId" });

  const clearPolicyFields = () => {
    form.setValue("Policy_Id", "");
    form.setValue("Type_Cd", "");
    form.setValue("duration", "");
    form.setValue("poliType", "");
    form.setValue("policyPlan", "");
    form.setValue("poliAmount", "");
    form.setValue("maturityAmount", "");
    form.setValue("maturityDate", "");
    form.setValue("roi", "");
    form.setValue("totalDeposit", "");
    form.setValue("interestAmount", "");
    form.setValue("totalAmount", "");
    form.setValue("memId", "");
    form.setValue("Member_Id", "");
    form.setValue("memName", "");
    form.setValue("memMobile", "");
    form.setValue("isPremature", "");
    form.setValue("purpId", "");
    form.setValue("purpName", "");
    form.setValue("paidAmount", "");
    form.setValue("bankIfsc", "");
    form.setValue("bankName", "");
    form.setValue("bankBranch", "");
    form.setValue("accountNo", "");
    form.setValue("holderName", "");
    form.setValue("transNo", "");
    lastCalcKeyRef.current = "";
    dispatch(setMaturityDetails(null));
  };

  const clearBankFields = () => {
    form.setValue("bankIfsc", "");
    form.setValue("bankName", "");
    form.setValue("bankBranch", "");
    form.setValue("accountNo", "");
    form.setValue("holderName", "");
  };

  const fillBankFromDetails = (details: any) => {
    form.setValue(
      "holderName",
      details?.Account_Holder ?? details?.Member_Name ?? "",
    );
    form.setValue(
      "accountNo",
      details?.Account_No != null ? String(details.Account_No) : "",
    );
    form.setValue("bankName", details?.Bank_Name ?? "");
    form.setValue("bankBranch", details?.Bank_Branch ?? "");
    form.setValue("bankIfsc", details?.IFSC ?? details?.Bank_IFSC ?? "");
  };

  const fetchMemberBankDetails = async () => {
    const memId = form.getValues("Member_Id");
    const code = form.getValues("memId");
    const key = String(memId || code || "").trim();

    if (!key) {
      clearBankFields();
      toast.error("Member details not loaded");
      return;
    }

    try {
      const res = await getMemberBankDetailsApi(key);
      if (res?.status === 200) {
        const details = res.data?.details;
        if (
          res.data?.message === "Error" ||
          (details && details.Error_No < 0)
        ) {
          const errMsg =
            typeof details === "string"
              ? details
              : details?.Message || "Failed to load bank details";
          toast.error(errMsg);
          clearBankFields();
          return;
        }

        const data = Array.isArray(details) ? details[0] : details;
        if (data) {
          fillBankFromDetails(data);
        } else {
          clearBankFields();
        }
      } else {
        clearBankFields();
        toast.error("Failed to load member bank details");
      }
    } catch {
      clearBankFields();
      toast.error("Failed to load member bank details");
    }
  };

  const applyCalcDetails = (data: any) => {
    skipCalcRef.current = true;

    // Amounts must come from CalMaturityPayment (deposit as of closing date).
    // Do NOT invent interest as (plan Maturity_Amount - Deposit).
    const deposit = toNum(
      data.Deposit_Amount ?? data.deposit_amount ?? data.Total_Deposit ?? 0,
    );
    const interest = toNum(
      data.Interest_Amount ?? data.interest_amount ?? 0,
    );
    const totalFromApi = toNum(
      data.Total_Amount ?? data.total_amount ?? 0,
    );
    const maturityFromApi = toNum(
      data.Maturity_Amount ?? data.maturity_amount ?? 0,
    );

    // Payable total is based on deposits: Total_Amount, else Deposit + Interest
    const payout =
      totalFromApi > 0
        ? totalFromApi
        : interest > 0 || deposit > 0
          ? deposit + interest
          : 0;

    const interestFinal =
      interest > 0
        ? interest
        : payout > 0 && deposit >= 0
          ? Math.max(0, payout - deposit)
          : 0;

    // Maturity Amount field = payout amount (deposit-based), not plan maturity alone
    const maturityAmt =
      payout > 0 ? payout : maturityFromApi > 0 ? maturityFromApi : 0;

    form.setValue("totalDeposit", fmtAmt(deposit));
    form.setValue("interestAmount", fmtAmt(interestFinal));
    form.setValue("totalAmount", fmtAmt(payout));
    form.setValue("maturityAmount", fmtAmt(maturityAmt));
    form.setValue("paidAmount", fmtAmt(deposit));

    if (data.Roi != null && String(data.Roi) !== "") {
      form.setValue("roi", String(data.Roi));
    }
    if (data.Maturity_Date) {
      form.setValue("maturityDate", data.Maturity_Date);
    }

    form.setValue("isPremature", String(data.Is_Premature ?? ""));
    form.setValue("purpId", String(data.Purp_Id ?? ""));
    form.setValue("purpName", data.Purp_Name ?? "");

    const closing = fmtDate(form.getValues("closingDate"));
    lastCalcKeyRef.current = `${data.Policy_Id || form.getValues("Policy_Id")}-${closing}-${String(data.Roi ?? form.getValues("roi") ?? "")}`;

    setTimeout(() => {
      skipCalcRef.current = false;
    }, 400);
  };

  const runCalMaturityPayment = async (
    polIdOverride?: string,
    closeOverride?: Date | string | null,
    roiOverride?: string,
    force: boolean = false,
  ) => {
    const polId = String(
      polIdOverride || form.getValues("Policy_Id") || "",
    ).trim();
    const closeDt = ensureClosingDate(form as any, closeOverride);
    if (!polId || !closeDt) return false;

    const roiVal = String(
      roiOverride !== undefined ? roiOverride : form.getValues("roi") || "",
    ).trim();
    const key = `${polId}-${closeDt}-${roiVal}`;
    if (!force && lastCalcKeyRef.current === key) return true;

    try {
      const res = await calMaturityPaymentApi(polId, closeDt, roiVal);
      if (res?.status === 200) {
        const details = res.data?.details ?? res.data?.data;
        if (
          res.data?.message === "Error" ||
          (details &&
            typeof details === "object" &&
            !Array.isArray(details) &&
            details.Error_No < 0)
        ) {
          const errMsg =
            typeof details === "string"
              ? details
              : details?.Message || "Failed to calculate maturity";
          toast.error(errMsg);
          return false;
        }

        const data = Array.isArray(details) ? details[0] : details;
        if (data) {
          applyCalcDetails(data);
          lastCalcKeyRef.current = key;
          return true;
        }
      }
      toast.error("Failed to calculate maturity amounts");
      return false;
    } catch {
      toast.error("Failed to calculate maturity amounts");
      return false;
    }
  };

  const fillFromDetails = async (data: any) => {
    skipCalcRef.current = true;

    form.setValue("Policy_Id", String(data.Policy_Id ?? ""));
    form.setValue("Type_Cd", String(data.Type_Cd ?? ""));
    form.setValue("duration", parseDuration(data));
    form.setValue("poliType", data.Type_Name ?? "");
    form.setValue("policyPlan", data.Plan_Name ?? "");
    form.setValue("poliAmount", String(data.Policy_Amount ?? ""));
    form.setValue("maturityDate", data.Maturity_Date ?? "");
    form.setValue("roi", String(data.Roi ?? data.ROI ?? ""));
    form.setValue("memId", data.Member_Code ?? "");
    form.setValue("Member_Id", String(data.Member_Id ?? ""));
    form.setValue("memName", data.Member_Name ?? data.Name ?? "");
    form.setValue("memMobile", data.Mobile_No ?? data.Mobile ?? "");
    form.setValue("isPremature", String(data.Is_Premature ?? ""));
    form.setValue("purpId", String(data.Purp_Id ?? ""));
    form.setValue("purpName", data.Purp_Name ?? "");
    if (data.Branch_Id) {
      form.setValue("branchId", String(data.Branch_Id));
    }

    // Amount boxes only from CalMaturityPayment (deposit / interest / total as of closing date)
    form.setValue("maturityAmount", "");
    form.setValue("totalDeposit", "");
    form.setValue("interestAmount", "");
    form.setValue("totalAmount", "");
    form.setValue("paidAmount", "");

    clearBankFields();
    dispatch(setMaturityDetails(data));

    lastCalcKeyRef.current = "";
    skipCalcRef.current = false;

    await runCalMaturityPayment(
      String(data.Policy_Id ?? ""),
      form.getValues("closingDate"),
      String(data.Roi ?? data.ROI ?? ""),
      true,
    );
  };

  useEffect(() => {
    if (!poliNo || poliNo.trim() === "") {
      clearPolicyFields();
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setFetching(true);
      try {
        const res = await getMaturityPolDetailsApi(poliNo.trim());
        if (cancelled) return;

        if (res?.status === 200) {
          const message = res.data?.message;
          const details = res.data?.details;

          if (message === "Error" || details?.Error_No < 0) {
            const errMsg =
              typeof details === "string"
                ? details
                : details?.Message || "Invalid policy";
            toast.error(errMsg);
            clearPolicyFields();
            return;
          }

          const data = Array.isArray(details) ? details[0] : details;
          if (!data || !data.Policy_Id) {
            toast.error("No maturity data found for this policy");
            clearPolicyFields();
            return;
          }

          await fillFromDetails(data);
        } else {
          toast.error("Failed to load maturity data");
          clearPolicyFields();
        }
      } catch {
        if (!cancelled) {
          toast.error("Failed to load maturity data");
          clearPolicyFields();
        }
      } finally {
        if (!cancelled) setFetching(false);
      }
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [poliNo]);

  // Load member bank details only when Payment Mode = Bank
  useEffect(() => {
    if (payMode !== "Bank") {
      if (payMode === "Cash") {
        clearBankFields();
      }
      return;
    }

    if (!memberId && !memCode) return;

    void fetchMemberBankDetails();
  }, [payMode, memberId, memCode]);

  // Recalc when Closing Date / ROI changes
  useEffect(() => {
    if (skipCalcRef.current) return;

    const polId = String(policyId || "").trim();
    const closeDt = fmtDate(closingDate);
    if (!polId || !closeDt) return;

    const roiVal = String(roi || "").trim();
    const key = `${polId}-${closeDt}-${roiVal}`;
    if (lastCalcKeyRef.current === key) return;

    let cancelled = false;
    const timer = setTimeout(() => {
      if (cancelled) return;
      void runCalMaturityPayment(polId, closingDate, roiVal, false);
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [policyId, closingDate, roi]);

  const getOperateBranchApiCall = async (branch_id: string) => {
    try {
      const res = await getOperateBranchApi(branch_id);
      if (res.status === 200) {
        dispatch(setOperateBranch(res.data.details));
      }
    } catch {
      dispatch(setOperateBranch([]));
    }
  };

  const resetForm = () => {
    form.reset({
      ...emptyDefaults,
      branchId: orgBranchId?.toString() || "",
    });
    lastCalcKeyRef.current = "";
    dispatch(setMaturityDetails(null));
  };

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      const payload: Record<string, any> = {
        pol_id: Number(data.Policy_Id) || data.Policy_Id,
        payment_date: fmtDate(data.paidDate),
        closing_date: fmtDate(data.closingDate),
        roi: data.roi !== "" && data.roi != null ? toNum(data.roi) : undefined,
        maturity_amount: toNum(data.maturityAmount),
        deposit_amount: toNum(data.totalDeposit || data.paidAmount),
        interest_amount: toNum(data.interestAmount),
        total_amount: toNum(data.totalAmount || data.maturityAmount),
        trans_mode: payModeCode(data.payMode),
        branch_id: Number(data.branchId) || data.branchId,
      };

      if (data.payMode === "Bank") {
        payload.trans_no = data.transNo || "";
        payload.account_holder = data.holderName || "";
        payload.account_no = data.accountNo || "";
        payload.bank_name = data.bankName || "";
        payload.bank_branch = data.bankBranch || "";
        payload.ifsc = data.bankIfsc || "";
      }

      const res = await postMaturityApi(payload);
      if (res.status === 200) {
        const details = res.data?.details;
        if (
          res.data?.message === "Error" ||
          (details && typeof details === "object" && details.Error_No < 0)
        ) {
          const errMsg =
            typeof details === "string"
              ? details
              : details?.Message || "Failed to post maturity payment";
          toast.error(errMsg);
          return;
        }

        toast.success(
          typeof details === "string"
            ? details
            : res.data?.message || "Maturity payment posted successfully",
        );
        resetForm();
      } else {
        toast.error(
          typeof res?.data?.details === "string"
            ? res.data.details
            : "Failed to post maturity payment",
        );
      }
    } catch {
      toast.error("Failed to post maturity payment");
    } finally {
      setLoading(false);
    }
  };

  return {
    form,
    orgBranchId,
    getOperateBranchApiCall,
    onSubmit,
    resetForm,
    loading,
    fetching,
    /** ROI editable only for premature policies */
    roiEditable: isPremature === "1",
  };
};
