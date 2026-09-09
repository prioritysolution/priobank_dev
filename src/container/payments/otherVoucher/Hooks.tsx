"use client";

import { useDispatch } from "react-redux";
import { useState, useEffect, useCallback } from "react";

import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import getCookieData from "@/src/utils/getCookieData";
import {
  getPurposeApi,
  getVouchTypeApi,
  postOtherVoucherApi,
} from "./otherVoucherApi";
import { setPurpose, setVouchType } from "./otherVoucherReducer";
import { format } from "date-fns";
import toast from "react-hot-toast";

export const useOtherVoucherHook = () => {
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
    voucherData: yup.string().required("Voucher data is required"),
    vocherType: yup.string().required("Voucher type is required"),
    purpose: yup.string().required("Purpose is required"),
    particular: yup.string().required("Particular is required"),
    amount: yup.string().required("Amount is required"),
    transMode: yup.string().required("Transaction mode is required"),
    tranNo: yup.string().when("transMode", {
      is: "Online",
      then: (schema) =>
        schema.required("Transaction number is required for online payments"),
      otherwise: (schema) => schema.notRequired(),
    }),
  });

  const form = useForm<any>({
    resolver: yupResolver(formSchema),
    defaultValues: {
      voucherData: "",
      vocherType: "",
      purpose: "",
      particular: "",
      amount: "",
      transMode: "",
      tranNo: "",
    },
  });

  const resetForm = () => {
    form.reset({
      voucherData: "",
      vocherType: "",
      purpose: "",
      particular: "",
      amount: "",
      transMode: "",
      tranNo: "",
    });
  };

  const getVouchTypeApiCall = async () => {
    try {
      const res = await getVouchTypeApi();
      if (res.status === 200) {
        dispatch(setVouchType(res.data.details));
      }
    } catch (error) {
      dispatch(setVouchType([]));
    }
  };

  const getPurposeApiCall = async () => {
    try {
      const res = await getPurposeApi();
      if (res.status === 200) {
        dispatch(setPurpose(res.data.details));
      }
    } catch (error) {
      dispatch(setPurpose([]));
    }
  };

  const onSubmit = async (data: any) => {
    console.log("onSubmit=", data);

    try {
      const payload = {
        date: data.voucherData ? format(data.voucherData, "yyyy-MM-dd") : "",
        vouch_type: data.vocherType,
        purpose: data.purpose,
        particular: data.particular,
        amount: data.amount,
        trans_mode: data.transMode === "Cash" ? "1" : "2",
        branch_id: orgBranchId?.toString(),
        ref_no: data.tranNo,
      };

      const res = await postOtherVoucherApi(payload);
      if (res.status === 200) {
        toast.success(res.data.details);
        resetForm();
      }
    } catch (error) {
      toast.error("Failed to create voucher");
    }
  };

  return {
    form,
    getVouchTypeApiCall,
    getPurposeApiCall,
    onSubmit,
    resetForm,
  };
};
