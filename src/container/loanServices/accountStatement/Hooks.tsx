"use client";

import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";

import getCookieData from "@/src/utils/getCookieData";
import {
  getLoanStatementApi,
  getLoanTransAccountListApi,
} from "./AccountStatementApi";
import {
  setAccountInfo,
  setStatementList,
  setTransAccountList,
  clearAccountStatement,
  type TransAccountRow,
} from "./AccountStatementReducer";

const defaultValues = {
  accountNo: "",
};

const formatStatementDate = (value?: string) => {
  if (!value) return "—";
  try {
    return format(new Date(value), "dd-MM-yyyy");
  } catch {
    return value;
  }
};

const normalizeAmount = (value?: string | number | null) => {
  if (value === null || value === undefined || value === "") return "";
  const amount = Number(String(value).replace(/,/g, ""));
  if (Number.isNaN(amount) || amount === 0) return "";
  return String(value);
};

const normalizeTransAccounts = (details: any): TransAccountRow[] => {
  const list = Array.isArray(details) ? details : [];
  return list
    .filter((row: any) => row && typeof row === "object")
    .map((row: any) => ({
      Account_No: String(row.Account_No ?? row.account_no ?? "").trim(),
      Appl_No: row.Appl_No ? String(row.Appl_No).trim() : undefined,
      Member_Name: row.Member_Name || row.Member_Code_Name || "",
      Loan_Product: row.Loan_Product || row.Loan_Product_Name || "",
      Last_Trans_Date: row.Last_Trans_Date,
      Trans_Count: Number(row.Trans_Count ?? 0),
      Amount_Outs: row.Amount_Outs ?? row.Outstanding,
    }))
    .filter((row) => row.Account_No);
};

const matchesKeyword = (row: TransAccountRow, keyword: string) => {
  const q = keyword.toLowerCase();
  return [row.Account_No, row.Appl_No, row.Member_Name, row.Loan_Product].some(
    (value) => String(value ?? "").toLowerCase().includes(q),
  );
};

export const useAccountStatementHook = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [accountListLoading, setAccountListLoading] = useState(false);
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrgBranchId(getCookieData<number | null>("PrioBankBranchId"));
    }
    return () => {
      dispatch(clearAccountStatement());
      dispatch(setTransAccountList([]));
    };
  }, [dispatch]);

  const formSchema = yup.object({
    accountNo: yup.string().required("Account number is required"),
  });

  const form = useForm<any>({
    resolver: yupResolver(formSchema),
    defaultValues,
  });

  const resetForm = () => {
    form.reset(defaultValues);
    dispatch(clearAccountStatement());
  };

  const searchTransAccounts = async (keyword = "") => {
    const q = keyword.trim();
    setAccountListLoading(true);
    try {
      const res = await getLoanTransAccountListApi({
        keyword: q,
        branch_id: orgBranchId,
      });
      const message = res?.data?.message;
      const details = res?.data?.details;

      if (
        res?.status === 200 &&
        (message === "Data Found" || message === "Success")
      ) {
        const rows = normalizeTransAccounts(details);
        const list = q ? rows.filter((row) => matchesKeyword(row, q)) : rows;
        dispatch(setTransAccountList(list));
        if (list.length === 0) {
          toast.error("No accounts with repayment transactions found");
        }
      } else {
        dispatch(setTransAccountList([]));
        toast.error(
          typeof details === "string"
            ? details
            : "No accounts with repayment transactions found",
        );
      }
    } catch (error: any) {
      dispatch(setTransAccountList([]));
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to load transacted accounts",
      );
    } finally {
      setAccountListLoading(false);
    }
  };

  const handleSelectAccount = (row: TransAccountRow) => {
    const accountNo = String(row.Account_No || "").trim();
    if (!accountNo) {
      toast.error("Invalid account number");
      return;
    }
    form.setValue("accountNo", accountNo, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const fetchStatement = async () => {
    const isValid = await form.trigger(["accountNo"]);
    if (!isValid) return;

    const accountNo = String(form.getValues("accountNo") || "").trim();
    if (!accountNo) {
      toast.error("Enter account number");
      return;
    }

    setLoading(true);
    try {
      const res = await getLoanStatementApi(accountNo);
      const details = res?.data?.details;

      if (
        res?.status === 200 &&
        (res?.data?.message === "Data Found" ||
          res?.data?.message === "Success" ||
          details)
      ) {
        const account = details?.account || null;
        const statement = (details?.statement || []).map(
          (row: any, index: number) => ({
            id: String(index),
            date: formatStatementDate(row.Date),
            issueAmount: normalizeAmount(row.Issue_Amount),
            collectionAmount: normalizeAmount(row.Collection_Amount),
            collectionPrincipal: normalizeAmount(
              row.Collection_Prn ?? row.Coll_Prn ?? row.Prn_Amount,
            ),
            collectionInterest: normalizeAmount(
              row.Collection_Intt ?? row.Coll_Intt ?? row.Intt_Amount,
            ),
            outstanding: normalizeAmount(row.Outstanding),
            overDue: normalizeAmount(row.Over_Due),
          }),
        );

        dispatch(setAccountInfo(account));
        dispatch(setStatementList(statement));
        if (statement.length > 0) {
          toast.success("Account statement loaded");
        } else {
          toast.error("No repayment transactions found for this account");
        }
      } else {
        dispatch(clearAccountStatement());
        toast.error(res?.data?.details || "Statement not found");
      }
    } catch (error: any) {
      dispatch(clearAccountStatement());
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to fetch statement",
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    form,
    resetForm,
    fetchStatement,
    handleSelectAccount,
    searchTransAccounts,
    accountListLoading,
    loading,
  };
};
