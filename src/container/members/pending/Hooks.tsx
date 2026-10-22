"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import {
  approveRejectApi,
  deleteMemberApi,
  getMembersPendingListApi,
  updateMemberProfileApi,
} from "./PendingApi";
import { MemberRow } from "./PendingTypes";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";
import { useDispatch } from "react-redux";
import {
  setMembershipReceiptData,
  setMembersPendingListData,
  setMembersPendingListPagination,
} from "./PendingReducer";
import { useCallback, useEffect, useState } from "react";
import getCookieData from "@/src/utils/getCookieData";
import { format } from "date-fns";
import toast from "react-hot-toast";

export const usePendingHooks = () => {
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

  const getMembersPendingListApiCall = useCallback(
    async (
      page: string,
      branchId: string | null,
      search: string | null,
      formDate: string | null,
      toDate: string | null,
    ) => {
      try {
        setLoading(true);
        const res = await getMembersPendingListApi(
          page,
          branchId || "",
          search || "",
          formDate || "",
          toDate || "",
        );

        if (res?.status === 200) {
          dispatch(setMembersPendingListData(res?.data.data ?? []));
          dispatch(setMembersPendingListPagination(res?.data.pagination ?? null));
        }
      } catch (error) {
        dispatch(setMembersPendingListData([]));
        dispatch(setMembersPendingListPagination(null));
      } finally {
        setLoading(false);
      }
    },
    [dispatch],
  );

  // const { formDate, toDate, branchId, search } = form.watch();

  //
  const onSubmit = useCallback(
    (data: any, currentPage?: string) => {
      try {
        // If currentPage is not provided, it means this is a form submission
        if (currentPage === undefined) {
          currentPage = "1";
        }

        const formattedFormDate = data.formDate
          ? typeof data.formDate === "string"
            ? data.formDate.slice(0, 10)
            : format(data.formDate, "yyyy-MM-dd")
          : "";
        const formattedToDate = data.toDate
          ? typeof data.toDate === "string"
            ? data.toDate.slice(0, 10)
            : format(data.toDate, "yyyy-MM-dd")
          : "";

        getMembersPendingListApiCall(
          currentPage,
          data.branchId || orgBranchId?.toString() || "",
          data.search || null,
          formattedFormDate || null,
          formattedToDate || null,
        );
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    },
    [getMembersPendingListApiCall, orgBranchId],
  );

  const updateMemberProfileApiCall = async (data: any) => {
       setLoadingUpdate(true);
    try {
      const payload = {
        mem_id: data.Assoc_Id,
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
        gend: data.Gender,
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
        paid_mode: data.paidMode === "UPI" ? 2 : 1,
        ref_no: data.transNo,
      };
      // console.log("Update member payload2:", payload);
      const res = await updateMemberProfileApi(payload);
      if (res?.status === 200) {
        toast.success(
          res?.data?.details ||
            res?.data?.message ||
            "Member updated successfully",
        );
        getMembersPendingListApiCall("1", null, null, null, null);
      }
    } catch (error) {
      // console.error("Update member error:", error);
      toast.error(
        (error as any).response?.data?.message || "Failed to update member",
      );
    }
    finally {
      setLoadingUpdate(false);
    }
  };

  const approveRejectApiCall = async (data: any) => {
    // console.log("approveRejectApiCall data=", data);

    try {
      const payload = {
        coll_id: data.collId,
        apprv_sts: data.apprvSts === "Approved" ? "2" : "3",
        branch_id: orgBranchId,
        trans_date: data.transDate
          ? format(new Date(data.transDate), "yyyy-MM-dd")
          : "",
        tot_amount: data.totAmount,
        paid_mode: data.paidMode === "Cash" ? 1 : 2,
        trans_no: data.transNo,
        remarks: data.remarks,
      };
      console.log("payload=", payload);

      const res = await approveRejectApi(payload);
      if (res?.status === 200) {
        // toast.success(res?.data?.message);
        setOpenSuccessMessage(true);
        setShowSuccessMessage(res?.data?.message || "");
        console.log("typof", typeof res?.data?.details, res?.data?.details);

        dispatch(setMembershipReceiptData(res?.data?.details[0]));
      }
    } catch (error) {
      dispatch(setMembershipReceiptData([]));
      toast.error(
        (error as any).response?.data?.details ||
          "Failed to approve/reject member",
      );
    }
  };

  const deleteMemberApiCall = async (row: MemberRow): Promise<boolean> => {
    try {
      const res = await deleteMemberApi(row.Assoc_Id);
      if (res?.status === 200) {
        toast.success(res?.data?.message || "Member deleted successfully");
        onSubmit(form.getValues());
        return true;
      }
      return false;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete member"));
      return false;
    }
  };

  return {
    form,
    onSubmit,
    getMembersPendingListApiCall,
    updateMemberProfileApiCall,
    deleteMemberApiCall,
    orgBranchId,
    approveRejectApiCall,
    showSuccessMessage,
    openSuccessMessage,
    setOpenSuccessMessage,
    loading,
    loadingUpdate,
  };
};
