"use client";

import getCookieData from "@/src/utils/getCookieData";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useState, useMemo, useCallback } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import * as yup from "yup";
import {
  apprvRejectOtherVouchApi,
  getHoOtherPendingListApi,
  getOperateBranchApi,
} from "./voucherApprovalApi";
import {
  setOperateBranch,
  setPagination,
  setVoucherApprovalList,
} from "./voucherApprovalReducer";
import { format } from "date-fns";
import toast from "react-hot-toast";

export const useVoucherApproval = () => {
  const dispatch = useDispatch();

  const [openSuccessMessage, setOpenSuccessMessage] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState("");

  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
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
    branchId: yup.string(),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      formDate: "",
      toDate: "",
      branchId: "",
    },
  });

  const getHoOtherPendingListApiCall = async (
    frm_date: string | null,
    to_date: string | null,
    branch_id: string | null,
    page_no: number | string | null,
  ) => {
    try {
      const res = await getHoOtherPendingListApi(
        frm_date || "",
        to_date || "",
        branch_id || "",
        String(page_no || ""),
      );
      if (res.status === 200) {
        dispatch(setVoucherApprovalList(res.data.data));
        dispatch(setPagination(res.data.pagination));
      }
    } catch (error) {
      console.log(error);
      dispatch(setVoucherApprovalList([]));
      dispatch(setPagination(null));
    }
  };

  const onSubmit = useCallback(
    (data: any, currentPage: string = "1") => {
      try {
        const formattedFormDate = data.formDate
          ? format(data.formDate, "yyyy-MM-dd")
          : "";
        const formattedToDate = data.toDate
          ? format(data.toDate, "yyyy-MM-dd")
          : "";

        getHoOtherPendingListApiCall(
          formattedFormDate,
          formattedToDate,
          data.branchId,
          currentPage,
        );
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    },
    [getHoOtherPendingListApiCall],
  );

  const handelapprvRejectOtherVouchApi = async (body: any) => {
    // console.log("handelapprvRejectOtherVouchApi=", body);

    const payload = {
      vouch_id: body.Voucher_Id,
      mode: body.Vouch_Type === "Approved" ? "2" : "3",
    };

    try {
      const res = await apprvRejectOtherVouchApi(payload);
      if (res.status === 200) {
        toast.success(res.data.message);
        setOpenSuccessMessage(true);
        setShowSuccessMessage(res.data.message);
        getHoOtherPendingListApiCall(null, null, "0", "1");
      }
    } catch (error) {
      toast.error(
        (error as any).response?.data?.message || "Something went wrong",
      );
    }
  };

  const getOperateBranchApiCall = async (branchid: string) => {
    try {
      const res = await getOperateBranchApi(branchid);
      if (res.status === 200) {
        dispatch(setOperateBranch(res.data.details));
      }
    } catch (error) {
      dispatch(setOperateBranch([]));
    }
  };

  return {
    form,
    onSubmit,
    handelapprvRejectOtherVouchApi,
    getHoOtherPendingListApiCall,
    getOperateBranchApiCall,
    orgBranchId,
    openSuccessMessage,
    setOpenSuccessMessage,
    showSuccessMessage,
  };
};
