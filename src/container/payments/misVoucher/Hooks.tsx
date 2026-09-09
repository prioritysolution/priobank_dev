"use client";

import { useDispatch } from "react-redux";
import { useState, useEffect, useCallback } from "react";

import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import getCookieData from "@/src/utils/getCookieData";
import {
  getMisPayListAllApi,
  getMisPayListApi,
  getOperateBranchApi,
  payoutMisApi,
} from "./MisVoucherApi";
import {
  setMisPayListAll,
  setOperateBranch,
  setVoucherData,
} from "./MisVoucherReducer";
import { setPagination } from "@/src/container/collection/addInstallment/AddInstallmentReducer";
import { format } from "date-fns";
import toast from "react-hot-toast";

export const useMisVoucherHook = () => {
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
    formData: yup.string().required("From date is required"),
    toDate: yup.string().required("To date is required"),
    branch: yup.string().required("Branch is required"),
  });

  const form = useForm<any>({
    resolver: yupResolver(formSchema),
    defaultValues: {
      formData: "",
      toDate: "",
      branch: "",
    },
  });

  const resetForm = () => {
    form.reset({
      formData: "",
      toDate: "",
      branch: "",
    });
  };

  const getMisPayListApiCall = async (
    frm_date: string,
    to_date: string,
    branch_id: string,
    page_no: string,
  ) => {
    try {
      const res = await getMisPayListApi(frm_date, to_date, branch_id, page_no);
      const resAll = await getMisPayListAllApi(
        frm_date,
        to_date,
        branch_id,
        page_no,
      );
      if (res?.status === 200) {
        dispatch(setVoucherData(res.data.data));
        dispatch(setPagination(res.data.pagination));
        dispatch(setMisPayListAll(resAll.data.details));
      }
    } catch (error) {
      dispatch(setVoucherData([]));
      dispatch(setPagination(null));
      dispatch(setMisPayListAll([]));
    }
  };

  const getOperateBranchApiCall = async (branch_id: string) => {
    try {
      const res = await getOperateBranchApi(branch_id);
      if (res?.status === 200) {
        dispatch(setOperateBranch(res.data.details));
      }
    } catch (error) {
      dispatch(setOperateBranch([]));
    }
  };

  const onSubmit = useCallback(
    async (data: any, currentPage: string = "1") => {
      console.log("onSubmit=", data);

      await getMisPayListApiCall(
        data.formData ? format(new Date(data.formData), "yyyy-MM-dd") : "",
        data.toDate ? format(new Date(data.toDate), "yyyy-MM-dd") : "",
        data.branch,
        currentPage,
      );
    },
    [getMisPayListApiCall],
  );

  const handlePayoutMIS = async (data: any) => {
    console.log("handlePayoutMIS=", data);
    try {
      const payload = {
        trans_date: data.date ? format(new Date(data.date), "yyyy-MM-dd") : "",
        frm_date: data.formDate
          ? format(new Date(data.formDate), "yyyy-MM-dd")
          : "",
        to_date: data.toDate ? format(new Date(data.toDate), "yyyy-MM-dd") : "",
        trans_no: data.transactionNumber,
        branch_id: data.branch,
        pay_data: data.selectedRows,
      };
      const res = await payoutMisApi(payload);
      if (res?.status === 200) {
        toast.success(res.data.details);
        resetForm();
        dispatch(setVoucherData([]));
        dispatch(setPagination(null));
      }
    } catch (error) {
      console.log("error=", error);
    }
  };

  return {
    form,
    onSubmit,
    orgBranchId,
    getMisPayListApiCall,
    getOperateBranchApiCall,
    handlePayoutMIS,
    resetForm,
  };
};
