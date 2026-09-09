"use client";

import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";

import { getLoanStatementApi } from "./AccountStatementApi";
import type { LoanApplRow } from "@/src/components/loanServices/groupFormation/ApplSearchDialog";
import {
  setAccountInfo,
  setStatementList,
  clearAccountStatement,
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

export const useAccountStatementHook = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => {
      dispatch(clearAccountStatement());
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

  const handleSelectAccount = (row: LoanApplRow) => {
    const applNo = String(row.Appl_No || "").trim();
    if (!applNo) {
      toast.error("Invalid application number");
      return;
    }
    form.setValue("accountNo", applNo, {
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
            outstanding: normalizeAmount(row.Outstanding),
            overDue: normalizeAmount(row.Over_Due),
          }),
        );

        dispatch(setAccountInfo(account));
        dispatch(setStatementList(statement));
        toast.success("Account statement loaded");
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
    loading,
  };
};
