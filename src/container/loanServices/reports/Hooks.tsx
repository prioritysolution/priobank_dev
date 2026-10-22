"use client";

import { useDispatch } from "react-redux";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import getCookieData from "@/src/utils/getCookieData";
import {
  clearReportData,
  setBranchList,
  setDetailsVisible,
  setLoading,
  setProductList,
  setReportData,
  setReportTypeList,
  setSelectedReportType,
} from "./LoanReportsReducer";
import {
  getLoanReportApi,
  getLoanReportTypeApi,
  getLoanReportsBranchApi,
  getLoanReportsProdApi,
} from "./LoanReportsApi";
import {
  REPORT_TYPES,
  REPORT_TYPE_OPTIONS,
} from "@/src/components/loanServices/reports/reportTypes";

const defaultValues = {
  reportType: "",
  branchId: "",
  productId: "",
  fromDate: "",
  toDate: "",
};

const str = (val: any) =>
  val === null || val === undefined || val === "" ? "" : String(val);

const money = (val: any) => {
  if (val === null || val === undefined || val === "") return "";
  const num = Number(val);
  if (Number.isNaN(num)) return String(val);
  return `₹ ${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const dateStr = (val: any) => {
  if (!val) return "";
  try {
    return format(new Date(val), "dd-MM-yyyy");
  } catch {
    return String(val);
  }
};

const mapApplicationRows = (rows: any[]) =>
  (rows || []).map((row, idx) => ({
    id: String(row.Application_No ?? idx),
    branchName: str(row.Branch_Name),
    applicationDate: dateStr(row.Application_Date),
    applicationNo: str(row.Application_No),
    primaryMember: str(row.Primary_Member_Code_Name),
    jointMember: str(row.Joint_Member_Code_Name),
    agentName: str(row.Agent_Name),
    guarantor: str(row.Guarantor_Code_Name),
    mortgageDetails: str(row.Mortgage_Details),
    loanPurpose: str(row.Loan_Purpose),
    applicationAmount: money(row.Application_Amount),
    chargesFees: money(row.Charges_Fees),
  }));

const mapDisbursementRows = (rows: any[]) =>
  (rows || []).map((row, idx) => ({
    id: String(row.Application_No ?? row.Account_No ?? idx),
    branchName: str(row.Branch_Name),
    groupCodeName: str(row.Group_Code_Name),
    applicationDate: dateStr(row.Application_Date),
    applicationNo: str(row.Application_No),
    applicationAmount: money(row.Application_Amount),
    primaryMember: str(row.Primary_Member_Code_Name),
    jointMember: str(row.Joint_Member_Code_Name),
    accountNo: str(row.Account_No),
    disbursementDate: dateStr(row.Disbursement_Date),
    disbursementAmount: money(row.Disbursement_Amount),
    paymentMode: str(row.Payment_Mode),
    remarks: str(row.Remarks),
  }));

const mapRepaymentRows = (rows: any[]) =>
  (rows || []).map((row, idx) => ({
    id: String(`${row.Account_No}-${row.Collection_Date}-${idx}`),
    branchName: str(row.Branch_Name),
    collectionDate: dateStr(row.Collection_Date),
    accountNo: str(row.Account_No),
    memberName: str(row.Member_Code_Name),
    noOfInstallment: str(row.No_Of_Installment),
    principalAmount: money(
      row.Collection_Prn ?? row.Coll_Prn ?? row.Prn_Amount ?? row.Principal_Amount,
    ),
    interestAmount: money(
      row.Collection_Intt ?? row.Coll_Intt ?? row.Intt_Amount ?? row.Interest_Amount,
    ),
    collectionAmount: money(row.Collection_Amount),
    collectionMode: str(row.Collection_Mode),
    outstandingAmount: money(row.Outstanding_Amount),
  }));

const mapDetailedRows = (rows: any[]) =>
  (rows || []).map((row, idx) => ({
    id: String(row.Account_No ?? idx),
    branchName: str(row.Branch_Name),
    accountNo: str(row.Account_No),
    memberName: str(row.Member_Name),
    loanDate: dateStr(row.Loan_Date),
    openingBalance: money(row.Opening_Balance),
    disbursementAmount: money(row.Disbursement_Amount),
    collectionAmount: money(row.Collection_Amount),
    outstandingAmount: money(row.Outstanding_Amount),
    interestReceivable: money(row.Interest_Receivable),
    overDueInstallment: str(row.OverDue_Installment),
    overDueAmount: money(row.OverDue_Amount),
  }));

const mapReportRows = (optCode: string, rows: any[]) => {
  if (optCode === REPORT_TYPES.APPLICATION) return mapApplicationRows(rows);
  if (optCode === REPORT_TYPES.DISBURSEMENT) return mapDisbursementRows(rows);
  if (optCode === REPORT_TYPES.REPAYMENT) return mapRepaymentRows(rows);
  if (optCode === REPORT_TYPES.LOAN_DETAILED) return mapDetailedRows(rows);
  return [];
};

const resolveErrorMessage = (payload: any) => {
  const details = payload?.details;
  if (typeof details === "string") return details;
  if (details && typeof details === "object") {
    const firstKey = Object.keys(details)[0];
    const firstVal = firstKey ? details[firstKey] : null;
    if (Array.isArray(firstVal) && firstVal[0]) return String(firstVal[0]);
    return JSON.stringify(details);
  }
  return payload?.message || "Failed to fetch report";
};

export const useLoanReportsHook = () => {
  const dispatch = useDispatch();
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);

  const formSchema = yup.object({
    reportType: yup.string().required("Report type is required"),
    branchId: yup.string().notRequired(),
    productId: yup.string().required("Product name is required"),
    fromDate: yup.mixed().required("From date is required"),
    toDate: yup.mixed().required("To date is required"),
  });

  const form = useForm<any>({
    resolver: yupResolver(formSchema),
    defaultValues,
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrgBranchId(getCookieData<number | null>("PrioBankBranchId"));
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const normalizeList = (details: any) => {
      if (Array.isArray(details)) return details;
      if (details && typeof details === "object") return [details];
      return [];
    };

    const init = async () => {
      try {
        const [typeRes, productRes] = await Promise.all([
          getLoanReportTypeApi(),
          getLoanReportsProdApi(),
        ]);

        if (cancelled) return;

        if (
          typeRes?.status === 200 &&
          (typeRes?.data?.message === "Data Found" ||
            typeRes?.data?.message === "Success")
        ) {
          dispatch(setReportTypeList(typeRes.data.details || []));
        } else {
          dispatch(setReportTypeList(REPORT_TYPE_OPTIONS));
        }

        if (productRes?.status === 200) {
          dispatch(setProductList(normalizeList(productRes.data?.details)));
        } else {
          dispatch(setProductList([]));
        }
      } catch (error: any) {
        if (cancelled) return;
        dispatch(setReportTypeList(REPORT_TYPE_OPTIONS));
        dispatch(setProductList([]));
        toast.error(
          error?.response?.data?.details ||
            error?.response?.data?.message ||
            "Failed to load report filters",
        );
      }
    };

    init();

    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  useEffect(() => {
    if (!orgBranchId) return;

    form.setValue("branchId", String(orgBranchId));

    let cancelled = false;
    const loadBranches = async () => {
      try {
        const res = await getLoanReportsBranchApi(String(orgBranchId));
        if (cancelled) return;
        if (res.status === 200) {
          dispatch(setBranchList(res.data.details || []));
        }
      } catch {
        if (cancelled) return;
        dispatch(setBranchList([]));
        toast.error("Failed to load branches");
      }
    };

    loadBranches();
    return () => {
      cancelled = true;
    };
  }, [orgBranchId, dispatch, form]);

  useEffect(() => {
    return () => {
      dispatch(clearReportData());
    };
  }, [dispatch]);

  const resetForm = () => {
    form.reset({
      ...defaultValues,
      branchId: orgBranchId ? String(orgBranchId) : "",
    });
    dispatch(clearReportData());
  };

  const formatDate = (value: any) => {
    if (!value) return "";
    if (value instanceof Date) return format(value, "yyyy-MM-dd");
    return format(new Date(value), "yyyy-MM-dd");
  };

  const onSubmit = async (data: any) => {
    const fromDate = formatDate(data.fromDate);
    const toDate = formatDate(data.toDate);
    const branchId = String(data.branchId || "0");
    const productId = String(data.productId || "");
    const optCode = String(data.reportType);

    try {
      dispatch(setLoading(true));
      dispatch(setSelectedReportType(optCode));
      dispatch(setDetailsVisible(true));

      const res = await getLoanReportApi({
        opt_code: optCode,
        product_id: productId,
        from_date: fromDate,
        to_date: toDate,
        branch_id: branchId,
      });

      const responseData = res?.data as any;
      const details = responseData?.details;

      if (
        res?.status === 200 &&
        (responseData?.message === "Data Found" ||
          responseData?.message === "Success") &&
        Array.isArray(details)
      ) {
        const rows = details.filter(
          (row: any) =>
            row?.Error_No === 0 ||
            row?.Message === "Success" ||
            row?.Application_No ||
            row?.Account_No,
        );
        dispatch(setReportData(mapReportRows(optCode, rows)));
        toast.success("Report loaded");
      } else if (
        res?.status === 200 &&
        (responseData?.message === "Data Not Found" ||
          responseData?.message === "No Data Found")
      ) {
        dispatch(setReportData([]));
        toast.error("No data found");
      } else {
        dispatch(setReportData([]));
        toast.error(resolveErrorMessage(responseData?.message));
      }
    } catch (error: any) {
      dispatch(setReportData([]));
      toast.error(
        resolveErrorMessage(error?.response?.data) ||
          error?.response?.data?.message ||
          "Failed to fetch report",
      );
    } finally {
      dispatch(setLoading(false));
    }
  };

  return {
    form,
    onSubmit,
    resetForm,
    orgBranchId,
  };
};
