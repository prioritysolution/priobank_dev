"use client";

import getCookieData from "@/src/utils/getCookieData";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useState, useMemo, useCallback } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import * as yup from "yup";
import toast from "react-hot-toast";
import { getOperateBranchApi, receiptPaymentApi } from "./ReceiptPaymentApi";
import {
  setOperateBranch,
  setReceiptPayment,
  setSummary,
} from "./ReceiptPaymentReducer";
import { format } from "date-fns";

export const useReceiptPayment = () => {
  const dispatch = useDispatch();

  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  useEffect(() => {
    if (typeof window !== undefined) {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");

      // Convert to string and provide fallback
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  const formSchema = yup.object({
    branch: yup.string().required("Branch is required"),
    date: yup.string().required("Date is required"),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      branch: "",
      date: "",
    },
  });

  const receiptPaymentApiCall = async (branch_id: string, date: string) => {
    try {
      const res = await receiptPaymentApi(branch_id, date);
      if (res?.status === 200) {
        // Combine details and summary into one array
        const combinedData = [
          { details: res.data.data.details },
          { summary: res.data.data.summary },
        ];
        dispatch(setReceiptPayment(combinedData));
      }
    } catch (error) {
      console.log(error);
      dispatch(setReceiptPayment([]));
    }
  };

  const getOperateBranchApiCall = async (branch_id: string) => {
    try {
      const res = await getOperateBranchApi(branch_id);
      if (res?.status === 200) {
        dispatch(setOperateBranch(res.data.details));
      }
    } catch (error) {
      console.log(error);
      dispatch(setOperateBranch([]));
    }
  };

  const onSubmit = useCallback(async (data: any) => {
    // console.log("Form data:", data);

    const formatDate = data.date ? format(data.date, "yyyy-MM-dd") : "";

    try {
      await receiptPaymentApiCall(data.branch, formatDate);
    } catch (error) {
      console.log(error);
    }
  }, []);

  return {
    form,
    onSubmit,
    receiptPaymentApiCall,
    getOperateBranchApiCall,
    orgBranchId,
    dispatch,
  };
};
