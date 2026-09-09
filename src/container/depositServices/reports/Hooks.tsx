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
} from "./reportsReducer";
import {
  getDepositReportsBranchApi,
  getDepositReportsProdApi,
  getSavingsReportApi,
  getSavingsReportTypeApi,
} from "./reportsApi";
import {
  REPORT_TYPES,
  REPORT_TYPE_OPTIONS,
} from "@/src/components/depositServices/reports/reportTypes";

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

const mapAcOpeningRows = (rows: any[]) =>
  (rows || []).map((row, idx) => ({
    id: String(row.Account_No ?? idx),
    branchName: str(row.Branch_Name),
    openingDate: dateStr(row.Opening_Date),
    primaryMember: str(row.Primary_Member_Code_Name),
    secondaryMember: str(row.Secondary_Member_Code_Name),
    accountNo: str(row.Account_No),
    operationMode: str(row.Operation_Mode),
    nomineeName: str(row.Nominee_Name),
    relation: str(row.Relation),
  }));

const mapTransactionRows = (rows: any[]) =>
  (rows || []).map((row, idx) => ({
    id: String(`${row.Account_No}-${row.Transaction_Date}-${idx}`),
    branchName: str(row.Branch_Name),
    transactionDate: dateStr(row.Transaction_Date),
    accountNo: str(row.Account_No),
    memberName: str(row.Member_Name),
    mode: str(row.Mode),
    deposit: money(row.Deposit),
    withdrawal: money(row.Withdrawal),
    balance: money(row.Balance),
  }));

const mapDetailedRows = (rows: any[]) =>
  (rows || []).map((row, idx) => ({
    id: String(row.Account_No ?? idx),
    branchName: str(row.Branch_Name),
    accountNo: str(row.Account_No),
    memberName: str(row.Member_Name),
    startDate: dateStr(row.Start_Date),
    openingBalance: money(row.Opening_Balance),
    depositCr: money(row.Deposit_Cr),
    withdrawalDr: money(row.Withdrawal_Dr),
    interestCr: money(row.Interest_Cr),
    closingBalance: money(row.Closing_Balance),
  }));

const mapReportRows = (optCode: string, rows: any[]) => {
  if (optCode === REPORT_TYPES.AC_OPENING) return mapAcOpeningRows(rows);
  if (optCode === REPORT_TYPES.TRANSACTION) return mapTransactionRows(rows);
  if (optCode === REPORT_TYPES.SAVINGS_DETAILED) return mapDetailedRows(rows);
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

export const useDepositReportsHook = () => {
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
          getSavingsReportTypeApi(),
          getDepositReportsProdApi(),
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
        const res = await getDepositReportsBranchApi(String(orgBranchId));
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

      const res = await getSavingsReportApi({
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
