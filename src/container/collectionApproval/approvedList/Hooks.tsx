"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch } from "react-redux";
import getCookieData from "@/src/utils/getCookieData";

import toast from "react-hot-toast";
import { format } from "date-fns";
import {
  getApproveListApi,
  getApprvReceiptApi,
  getOperateBranchApi,
  getPayTypeApi,
} from "./ApprovedListApi";
import {
  setApprovedList,
  setApprovedListPagination,
  setOperateBranchList,
  setPayTypeList,
  setGenReceiptData,
} from "./ApprovedListReducer";

export const useCollectionapprovedList = () => {
  const dispatch = useDispatch();

  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [previewReceiptOpen, setPreviewReceiptOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== undefined) {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");

      // Convert to string and provide fallback
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  const formSchema = yup.object({
    formDate: yup.string(),
    toDate: yup.string(),
    paymentId: yup.string(),
    branchId: yup.string(),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      formDate: "",
      toDate: "",
      paymentId: "",
      branchId: "",
    },
  });
  const getPayTypeApiCall = async () => {
    try {
      const res = await getPayTypeApi();
      if (res.status === 200) {
        dispatch(setPayTypeList(res.data.details));
      }
    } catch (error) {
      dispatch(setPayTypeList([]));
    }
  };

  const getApproveListApiCall = async (
    branchid: string | null,
    type: string | null,
    fromdate: string | null,
    todate: string | null,
    pageno: string | null,
  ) => {
    try {
      setLoading(true);
      const res = await getApproveListApi(
        branchid || "",
        type || "",
        fromdate || "",
        todate || "",
        pageno || "",
      );

      if (res.status === 200) {
        dispatch(setApprovedList(res.data.data));
        dispatch(setApprovedListPagination(res.data.pagination));
      }
    } catch (error) {
      dispatch(setApprovedList([]));
      dispatch(setApprovedListPagination(null));
    } finally {
      setLoading(false);
    }
  };

  const getOperateBranchApiCall = async (branchid: string) => {
    try {
      const res = await getOperateBranchApi(branchid);
      if (res.status === 200) {
        dispatch(setOperateBranchList(res.data.details));
      }
    } catch (error) {
      dispatch(setOperateBranchList([]));
    }
  };

  const onSubmit = useCallback(
    (data: any, currentPage?: string) => {
      console.log("onSubmit=", data);

      try {
        // If currentPage is not provided, it means this is a form submission
        if (currentPage === undefined) {
          currentPage = "1";
        }

        const formattedFormDate = data.formDate
          ? format(data.formDate, "yyyy-MM-dd")
          : "";
        const formattedToDate = data.toDate
          ? format(data.toDate, "yyyy-MM-dd")
          : "";

        getApproveListApiCall(
          data.branchId || orgBranchId?.toString(),
          data.paymentId || "",
          formattedFormDate,
          formattedToDate,
          currentPage || "1",
        );
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    },
    [getApproveListApiCall],
  );

  const getApprvReceiptApiCall = async (data: any) => {
    try {
      const res = await getApprvReceiptApi(
        data.type,
        data.type_id,
        data.rec_id,
      );
      console.log("getApprvReceiptApiCall in =", res.data.details);
      if (res.data.message === "Success") {
        dispatch(setGenReceiptData(res?.data?.details));
        setPreviewReceiptOpen(true);
      }
    } catch (error) {
      console.error("Error getting apprv receipt:", error);
      dispatch(setGenReceiptData([]));
      throw error;
    }
  };

  return {
    orgBranchId,

    form,
    getPayTypeApiCall,
    getApproveListApiCall,
    getOperateBranchApiCall,
    onSubmit,
    loading,
    getApprvReceiptApiCall,
    previewReceiptOpen,
    setPreviewReceiptOpen,
  };
};
