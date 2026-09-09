"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch } from "react-redux";
import getCookieData from "@/src/utils/getCookieData";

import { format } from "date-fns";
import {
  getRejectListApi,
  getApprvReceiptApi,
  getOperateBranchApi,
  getPayTypeApi,
} from "./RejectionListApi";
import {
  setRejectionList,
  setRejectionListPagination,
  setOperateBranchList,
  setPayTypeList,
  setGenReceiptData,
} from "./RejectionListReducer";

export const useCollectionrejectionList = () => {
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

  const getRejectListApiCall = async (
    branchid: string | null,
    type: string | null,
    fromdate: string | null,
    todate: string | null,
    pageno: string | null,
  ) => {
    try {
      setLoading(true);
      const res = await getRejectListApi(
        branchid || "",
        type || "",
        fromdate || "",
        todate || "",
        pageno || "",
      );

      if (res.status === 200) {
        dispatch(setRejectionList(res.data.data));
        dispatch(setRejectionListPagination(res.data.pagination));
      }
    } catch (error) {
      dispatch(setRejectionList([]));
      dispatch(setRejectionListPagination(null));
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

        getRejectListApiCall(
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
    [getRejectListApiCall],
  );

  const getApprvReceiptApiCall = async (data: any) => {
    try {
      const res = await getApprvReceiptApi(
        data.type,
        data.type_id,
        data.rec_id,
      );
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
    getRejectListApiCall,
    getOperateBranchApiCall,
    onSubmit,
    loading,
    getApprvReceiptApiCall,
    previewReceiptOpen,
    setPreviewReceiptOpen,
  };
};
