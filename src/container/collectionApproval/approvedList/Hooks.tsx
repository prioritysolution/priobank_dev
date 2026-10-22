"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch } from "react-redux";
import getCookieData from "@/src/utils/getCookieData";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";

import { format, isValid, parseISO } from "date-fns";
import {
  deleteCollectionApi,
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

const formatDateValue = (value: unknown) => {
  if (!value) return "";
  if (value instanceof Date) {
    return isValid(value) ? format(value, "yyyy-MM-dd") : "";
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
    const parsed = parseISO(trimmed);
    return isValid(parsed) ? format(parsed, "yyyy-MM-dd") : "";
  }
  return "";
};

export const useCollectionapprovedList = () => {
  const dispatch = useDispatch();

  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [previewReceiptOpen, setPreviewReceiptOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");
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
        dispatch(setPayTypeList(res.data.details || []));
      }
    } catch (error) {
      dispatch(setPayTypeList([]));
    }
  };

  const getApproveListApiCall = useCallback(
    async (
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
          const list = res.data?.data ?? res.data?.details ?? [];
          dispatch(setApprovedList(Array.isArray(list) ? list : []));
          dispatch(setApprovedListPagination(res.data?.pagination ?? null));
        } else {
          dispatch(setApprovedList([]));
          dispatch(setApprovedListPagination(null));
        }
      } catch (error) {
        dispatch(setApprovedList([]));
        dispatch(setApprovedListPagination(null));
      } finally {
        setLoading(false);
      }
    },
    [dispatch],
  );

  const getOperateBranchApiCall = async (branchid: string) => {
    try {
      const res = await getOperateBranchApi(branchid);
      if (res.status === 200) {
        dispatch(setOperateBranchList(res.data.details || []));
      }
    } catch (error) {
      dispatch(setOperateBranchList([]));
    }
  };

  const onSubmit = useCallback(
    (data: any, currentPage?: string) => {
      try {
        const pageNo = currentPage === undefined ? "1" : currentPage;
        const branchId =
          data?.branchId?.toString?.() || orgBranchId?.toString() || "";

        getApproveListApiCall(
          branchId,
          data?.paymentId || "",
          formatDateValue(data?.formDate),
          formatDateValue(data?.toDate),
          pageNo || "1",
        );
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    },
    [getApproveListApiCall, orgBranchId],
  );

  const getApprvReceiptApiCall = async (data: any) => {
    try {
      const res = await getApprvReceiptApi(
        data.type,
        data.type_id,
        data.rec_id,
      );
      const details = res?.data?.details ?? res?.data?.Data ?? null;
      const hasDetails = Array.isArray(details)
        ? details.length > 0
        : !!details &&
          typeof details === "object" &&
          Object.values(details).some((v) =>
            Array.isArray(v) ? v.length > 0 : v !== null && v !== undefined,
          );

      if (res?.status === 200 && hasDetails) {
        dispatch(setGenReceiptData(details));
        setPreviewReceiptOpen(true);
      } else {
        dispatch(setGenReceiptData([]));
        toast.error(res?.data?.message || "Receipt data not found");
      }
    } catch (error) {
      console.error("Error getting apprv receipt:", error);
      dispatch(setGenReceiptData([]));
      toast.error(
        (error as any)?.response?.data?.message || "Failed to load receipt",
      );
    }
  };

  const deleteCollectionApiCall = async (row: any): Promise<boolean> => {
    try {
      const res = await deleteCollectionApi(
        row.Type_Cd.toString(),
        row.Type_Id.toString(),
        row.Receipt_Id.toString(),
      );
      if (res?.status === 200) {
        toast.success(res?.data?.message || "Collection deleted successfully");
        onSubmit(form.getValues());
        return true;
      }
      return false;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete collection"));
      return false;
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
    deleteCollectionApiCall,
    previewReceiptOpen,
    setPreviewReceiptOpen,
  };
};
