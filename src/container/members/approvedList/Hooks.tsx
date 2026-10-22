"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";
// import {
//   approveRejectApi,
//   getMembersPendingListApi,
//   updateMemberProfileApi,
// } from "./PendingApi";
// import {
//   setMembershipReceiptData,
//   setMembersPendingListData,
// } from "./PendingReducer";
import { useDispatch } from "react-redux";
import { useCallback, useEffect, useState } from "react";
import getCookieData from "@/src/utils/getCookieData";
import { format } from "date-fns";
import toast from "react-hot-toast";
import {
  deleteMemberApi,
  genCollectReceiptApi,
  getApprvMemListApi,
} from "./approvedListApi";
import { MemberRow } from "./approvedListTypes";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";
import {
  setGenCollectReceiptData,
  setMembersApprovedListData,
  setMembersApprovedListPagination,
} from "./approvedListReducer";
import { updateMemberProfileApi } from "../pending/PendingApi";
// import { setMembersPendingListData } from "./approvedListReducer";

export const useApprovedListHooks = () => {
  const dispatch = useDispatch();

  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  // const [showSuccessMessage, setShowSuccessMessage] = useState("");
  // const [openSuccessMessage, setOpenSuccessMessage] = useState(false);
  const [previewReceiptOpen, setPreviewReceiptOpen] = useState(false);
  const [loading, setLoading] = useState(false);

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

  const getMembersApprovedListApiCall = useCallback(
    async (
      pageno: string | null,
      branchId: string | null,
      search: string | null,
      formDate: string | null,
      toDate: string | null,
    ) => {
      try {
        setLoading(true);
        const res = await getApprvMemListApi(
          pageno || "1",
          branchId || "",
          search || "",
          formDate || "",
          toDate || "",
        );

        if (res?.status === 200) {
          dispatch(setMembersApprovedListData(res?.data.data ?? []));
          dispatch(setMembersApprovedListPagination(res?.data.pagination ?? null));
        }
      } catch (error) {
        dispatch(setMembersApprovedListData([]));
        dispatch(setMembersApprovedListPagination(null));
      } finally {
        setLoading(false);
      }
    },
    [dispatch],
  );

  // const { formDate, toDate, branchId, search } = form.watch();

  const onSubmit = useCallback(
    (data: any, currentPage: string = "1") => {
      try {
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

        getMembersApprovedListApiCall(
          currentPage,
          data.branchId || orgBranchId?.toString() || "",
          data.search,
          formattedFormDate,
          formattedToDate,
        );
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    },
    [getMembersApprovedListApiCall, orgBranchId],
  );

  const updateMemberProfileApiCall = async (data: any) => {
    try {
      // console.log("Update member payload:", data);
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
      };
      // console.log("Update member payload2:", payload);
      const res = await updateMemberProfileApi(payload);
      if (res?.status === 200) {
        toast.success(
          res?.data?.details ||
            res?.data?.message ||
            "Member updated successfully",
        );
        getMembersApprovedListApiCall("1", null, null, null, null);
      }
    } catch (error) {
      // console.error("Update member error:", error);
      toast.error(
        (error as any).response?.data?.message || "Failed to update member",
      );
    }
  };

  const genCollectReceiptApiCall = async (memid: string) => {
    try {
      const res = await genCollectReceiptApi(memid);
      if (res?.status === 200) {
        dispatch(setGenCollectReceiptData(res?.data.details[0]));
        setPreviewReceiptOpen(true);
      }
    } catch (error) {
      dispatch(setGenCollectReceiptData([]));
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
    getMembersApprovedListApiCall,
    orgBranchId,
    genCollectReceiptApiCall,
    previewReceiptOpen,
    setPreviewReceiptOpen,
    updateMemberProfileApiCall,
    deleteMemberApiCall,
    loading,
  };
};
