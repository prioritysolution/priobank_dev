"use client";

import { useDispatch } from "react-redux";
import { useState, useEffect, useCallback } from "react";

import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import getCookieData from "@/src/utils/getCookieData";
import {
  deleteCollectorApi,
  getCollectorPendingListApi,
  getRankApi,
  updateCollectorProfileApi,
} from "./PendingApi";
import { CollectorRow } from "./PendingTypes";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";
import {
  setCollectorPendingListData,
  setCollectorPendingListPagination,
  setMembershipReceiptData,
  setRank,
} from "./PendingReducer";
import { format } from "date-fns";
import toast from "react-hot-toast";
import { approveRejectApi } from "@/src/container/members/pending/PendingApi";

export const useCollectorHook = () => {
  const dispatch = useDispatch();

  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState("");
  const [openSuccessMessage, setOpenSuccessMessage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingUpdate, setLoadingUpdate] = useState(false);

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
    search: yup.string(),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      formDate: "",
      toDate: "",
      branchId: "",
      search: "",
    },
  });

  const getCollectorPendingListApiCall = useCallback(
    async (
      page: string,
      branchId: string | null,
      search: string | null,
      formDate: string | null,
      toDate: string | null,
    ) => {
      try {
        setLoading(true);
        const res = await getCollectorPendingListApi(
          page,
          branchId || "",
          search || "",
          formDate || "",
          toDate || "",
        );

        if (res?.status === 200) {
          const list =
            res?.data?.data ?? res?.data?.details ?? res?.data?.Data ?? [];
          dispatch(
            setCollectorPendingListData(Array.isArray(list) ? list : []),
          );
          dispatch(
            setCollectorPendingListPagination(res?.data?.pagination ?? null),
          );
        } else {
          dispatch(setCollectorPendingListData([]));
          dispatch(setCollectorPendingListPagination(null));
        }
      } catch (error) {
        dispatch(setCollectorPendingListData([]));
        dispatch(setCollectorPendingListPagination(null));
      } finally {
        setLoading(false);
      }
    },
    [dispatch],
  );

  const toApiDate = (value: any) => {
    if (value === null || value === undefined || value === "") return "";
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
      return value.slice(0, 10);
    }
    try {
      const d = value instanceof Date ? value : new Date(value);
      if (Number.isNaN(d.getTime())) return "";
      return format(d, "yyyy-MM-dd");
    } catch {
      return "";
    }
  };

  const onSubmit = useCallback(
    (data: any, currentPage: string = "1") => {
      try {
        getCollectorPendingListApiCall(
          currentPage,
          data?.branchId || orgBranchId?.toString() || "",
          data?.search || "",
          toApiDate(data?.formDate),
          toApiDate(data?.toDate),
        );
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    },
    [getCollectorPendingListApiCall, orgBranchId],
  );

  const updateCollectorProfileApiCall = async (data: any) => {
    try {
      setLoadingUpdate(true);
      const payload = {
        coll_id: data.Assoc_Id,
        // ind
        ind_id: data.Ref_Id,
        mem_name: data.Name,
        mob_no: data.Mobile,
        branch_id: data.Branch_Id,
        mail: data.EMail,
        adm_date: data.Adm_Date ? format(data.Adm_Date, "yyyy-MM-dd") : "",
        mem_fees: data.Mem_Fees,
        gur_name: data.Guardian_Name,
        village: data.Village,
        post: data.PO,
        dist: data.Dist_Cd,
        state: data.State_Cd,
        pin: data.PIN,
        dob: data.DoB ? format(data.DoB, "yyyy-MM-dd") : "",
        age: data.Age,
        gender: data.Gender,
        occo: data.Occupation,
        ann_inc: data.Annual_Income,
        pan_no: data.PAN_No,
        aadh: data.Aadhaar_No,
        nom_name: data.Nominee_Name,
        // rel
        nom_rel: data.Relation_Cd,
        nom_mob: data.Nominee_Mobile,
        bank_ifsc: data.Bank_IFSC,
        bank_name: data.Bank_Name,
        branch_name: data.Bank_Branch,
        hold_name: data.Holder_Name,
        acct_no: data.Account_No,
        spec_image: data.special_image,
        rank_id: data.Rank_Id,
        paid_mode: data.paidMode === "UPI" ? 2 : 1,
        ref_no: data.transNo,
      };
      // console.log("Update member payload2:", payload);
      const res = await updateCollectorProfileApi(payload);
      if (res?.status === 200) {
        toast.success(
          res?.data?.details ||
            res?.data?.message ||
            "Collector updated successfully",
        );
        getCollectorPendingListApiCall(
          "1",
          orgBranchId?.toString() || "",
          form.getValues("search") || "",
          toApiDate(form.getValues("formDate")),
          toApiDate(form.getValues("toDate")),
        );
      }
    } catch (error) {
      // console.error("Update member error:", error);
      toast.error(
        (error as any).response?.data?.message || "Failed to update member",
      );
    } finally {
      setLoadingUpdate(false);
    }
  };

  const approveRejectApiCall = async (data: any) => {
    try {
      const payload = {
        coll_id: data.assocId,
        apprv_sts: data.operationMode === "Approved" ? "2" : "3",
        branch_id: orgBranchId,
        trans_date: data.date,
        tot_amount: data.amount,
        paid_mode: data.paymentMode === "Cash" ? "1" : "2",
        trans_no: data.transactionNo,
        remarks: data.remarks,
      };
      const res = await approveRejectApi(payload);
      setOpenSuccessMessage(true);
      setShowSuccessMessage(res?.data?.message || "");
      console.log("typof", typeof res?.data?.details, res?.data?.details);

      dispatch(setMembershipReceiptData(res?.data?.details[0]));
    } catch (error) {
      dispatch(setMembershipReceiptData([]));
      toast.error(
        (error as any).response?.data?.details ||
          "Failed to approve/reject member",
      );
    }
  };

  const getRankApiCALL = async () => {
    try {
      const res = await getRankApi();
      if (res?.status === 200) {
        dispatch(setRank(res?.data.details));
      }
    } catch (error) {
      dispatch(setRank([]));
      console.error("Error in getRankApiCALL:", error);
    }
  };

  const deleteCollectorApiCall = async (
    row: CollectorRow,
  ): Promise<boolean> => {
    try {
      const res = await deleteCollectorApi(row.Assoc_Id);
      if (res?.status === 200) {
        toast.success(res?.data?.message || "Collector deleted successfully");
        onSubmit(form.getValues());
        return true;
      }
      return false;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete collector"));
      return false;
    }
  };

  return {
    form,
    updateCollectorProfileApiCall,
    deleteCollectorApiCall,
    onSubmit,
    getCollectorPendingListApiCall,
    orgBranchId,
    approveRejectApiCall,
    showSuccessMessage,
    openSuccessMessage,
    setOpenSuccessMessage,
    loading,
    getRankApiCALL,
    loadingUpdate,
  };
};
