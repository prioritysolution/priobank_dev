"use client";

import { useDispatch } from "react-redux";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { useEffect, useRef } from "react";
import {
  clearStatement,
  setDetailsVisible,
  setLoading,
  setMemberInfo,
  setStatementData,
} from "./accountStatementReducer";
import { getSavingsStatementApi } from "./accountStatementApi";
import type { DepositAccountRow } from "@/src/components/depositServices/AccountSearchDialog";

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

export const useAccountStatementHook = () => {
  const dispatch = useDispatch();

  const formSchema = yup.object({
    accountNo: yup
      .string()
      .required("Account number is required")
      .matches(/^\d+$/, "Account number must contain only digits"),
  });

  const form = useForm<any>({
    resolver: yupResolver(formSchema),
    defaultValues,
  });

  // The slice outlives the page; clear it on entry and exit so a previous statement never reappears.
  const requestRef = useRef(0);

  useEffect(() => {
    dispatch(clearStatement());
    return () => {
      requestRef.current += 1;
      dispatch(clearStatement());
    };
  }, [dispatch]);

  const resetForm = () => {
    requestRef.current += 1;
    form.reset(defaultValues);
    dispatch(clearStatement());
  };

  const handleSelectAccount = (row: DepositAccountRow) => {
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

    const requestId = ++requestRef.current;
    const isStale = () => requestId !== requestRef.current;

    try {
      dispatch(setLoading(true));
      dispatch(setDetailsVisible(true));

      const res = await getSavingsStatementApi(accountNo);
      if (isStale()) return;
      const details = (res.data as any)?.details;
      const account = details?.account;
      const statement = details?.statement;

      if (
        res.status === 200 &&
        (res.data?.message === "Data Found" ||
          account?.Message === "Success" ||
          account?.Error_No === 0)
      ) {
        if (account?.Error_No && account.Error_No !== 0) {
          dispatch(clearStatement());
          toast.error(account?.Message || "Account not found");
          return;
        }

        const jointName = account?.Joint_Member_Name;
        const jointCode = account?.Joint_Member_Code;
        dispatch(
          setMemberInfo({
            memberCode: account?.Member_Code || "",
            memberName:
              account?.Member_Name ||
              account?.Member_Code_Name ||
              "—",
            accountNo: String(account?.Account_No ?? accountNo),
            productName: account?.Prod_Name || account?.Short_Name || "",
            jointHolder:
              jointCode && jointName
                ? `${jointCode} — ${jointName}`
                : jointName || "",
            openDate: account?.Open_Date
              ? formatStatementDate(account.Open_Date)
              : "",
            operationMode: account?.Operation_Mode_Name || "",
            branchName:
              account?.Branch_Name ||
              (account?.Branch_Id ? `Branch ${account.Branch_Id}` : ""),
          }),
        );

        const rows = Array.isArray(statement)
          ? statement.map((row: any, index: number) => ({
              id: String(row.SavTrns_Id ?? index + 1),
              date: formatStatementDate(row.Date),
              particulars: row.Particulars || "—",
              deposit: normalizeAmount(row.Deposit),
              withdrawal: normalizeAmount(row.Withdrawl ?? row.Withdrawal),
              balance: String(row.Balance ?? "0.00"),
            }))
          : [];

        dispatch(setStatementData(rows));
        toast.success("Account statement loaded");
      } else {
        dispatch(clearStatement());
        toast.error(
          account?.Message ||
            (typeof details === "string" ? details : null) ||
            res.data?.message ||
            "Statement not found",
        );
      }
    } catch (error: any) {
      if (isStale()) return;
      dispatch(clearStatement());
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to fetch account statement",
      );
    } finally {
      if (!isStale()) dispatch(setLoading(false));
    }
  };

  return {
    form,
    resetForm,
    fetchStatement,
    handleSelectAccount,
  };
};
