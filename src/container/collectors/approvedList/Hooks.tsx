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
  deleteCollectorApi,
  genCollectReceiptApi,
  getApprvMemListApi,
} from "./approvedListApi";
import {
  CollectReceiptDetail,
  formatReceiptDate,
  getReceiptStatus,
  MemberRow,
  ReceiptChoice,
  ReceiptOption,
} from "./approvedListTypes";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";
import {
  setGenCollectReceiptData,
  setMembersApprovedListData,
  setMembersApprovedListPagination,
} from "./approvedListReducer";
import { getRankApi, updateCollectorProfileApi } from "../pending/PendingApi";
import { setRank } from "../pending/PendingReducer";
// import { setMembersPendingListData } from "./approvedListReducer";

export const useApprovedListHooks = () => {
  const dispatch = useDispatch();

  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  // const [showSuccessMessage, setShowSuccessMessage] = useState("");
  // const [openSuccessMessage, setOpenSuccessMessage] = useState(false);
  const [previewReceiptOpen, setPreviewReceiptOpen] = useState(false);
  const [receiptChooserOpen, setReceiptChooserOpen] = useState(false);
  const [receiptChoices, setReceiptChoices] = useState<ReceiptChoice[]>([]);
  const [receiptChoiceDetails, setReceiptChoiceDetails] = useState<
    CollectReceiptDetail[]
  >([]);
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

  const getMembersApprovedListApiCall = async (
    pageno: string | null,
    branchId: string | null,
    search: string | null,
    formDate: string | null,
    toDate: string | null,
  ) => {
    // const { formDate: formDateFromForm, toDate: toDateFromForm, branchId: branchIdFromForm, search: searchFromForm } = form.watch();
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
        dispatch(setMembersApprovedListData(res?.data.data));
        dispatch(setMembersApprovedListPagination(res?.data.pagination));
      }
    } catch (error) {
      dispatch(setMembersApprovedListData([]));
      dispatch(setMembersApprovedListPagination(null));
    } finally {
      setLoading(false);
    }
  };

  // const { formDate, toDate, branchId, search } = form.watch();

  const onSubmit = useCallback(
    (data: any, currentPage: string = "1") => {
      try {
        const formattedFormDate = data.formDate
          ? format(data.formDate, "yyyy-MM-dd")
          : "";
        const formattedToDate = data.toDate
          ? format(data.toDate, "yyyy-MM-dd")
          : "";

        getMembersApprovedListApiCall(
          currentPage,
          data.branchId || orgBranchId?.toString(),
          data.search,
          formattedFormDate,
          formattedToDate,
        );
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    },
    [getMembersApprovedListApiCall],
  );

  const openReceiptPreview = (receipts: CollectReceiptDetail[]) => {
    dispatch(setGenCollectReceiptData(receipts));
    setPreviewReceiptOpen(true);
  };

  const toReceiptChoice = (
    option: ReceiptOption,
    details: CollectReceiptDetail[],
  ): ReceiptChoice => {
    const id = Number(option?.rec_id ?? option?.Rec_Id ?? option?.Id ?? option?.id);
    const detail = details.find((d) => Number(d.Id) === id);
    const label = String(
      option?.label ?? option?.Label ?? detail?.Rec_Type_Name ?? "Receipt",
    );
    const amount = Number(option?.amount ?? option?.Amount ?? detail?.Amount);
    return {
      id,
      label,
      kind: /collector/i.test(label) ? "collector" : "member",
      recNo: String(option?.rec_no ?? option?.Rec_No ?? detail?.Rec_No ?? ""),
      date: formatReceiptDate(
        String(option?.date ?? option?.Date ?? detail?.Date ?? ""),
      ),
      amount: Number.isFinite(amount) ? amount : 0,
      status: getReceiptStatus(option) || getReceiptStatus(detail),
    };
  };

  const genCollectReceiptApiCall = async (memid: string) => {
    try {
      const res = await genCollectReceiptApi(memid);
      if (res?.status !== 200) return;

      const body: {
        details?: CollectReceiptDetail[];
        Data?: CollectReceiptDetail[];
        choose_required?: boolean;
        options?: ReceiptOption[];
      } = res?.data ?? {};
      const details = body.details ?? body.Data ?? [];
      if (!details.length) {
        dispatch(setGenCollectReceiptData([]));
        toast.error("No receipt found for this collector");
        return;
      }

      if (!body.choose_required) {
        openReceiptPreview([details[0]]);
        return;
      }

      const rawOptions = body.options?.length
        ? body.options
        : details.map((d) => ({ rec_id: d.Id }));
      setReceiptChoices(rawOptions.map((o) => toReceiptChoice(o, details)));
      setReceiptChoiceDetails(details);
      setReceiptChooserOpen(true);
    } catch (error) {
      dispatch(setGenCollectReceiptData([]));
      toast.error(getApiErrorMessage(error, "Failed to load receipt"));
    }
  };

  const handleReceiptChoice = (recIds: number[]) => {
    const receipts = recIds
      .map((id) => receiptChoiceDetails.find((d) => Number(d.Id) === id))
      .filter((d): d is CollectReceiptDetail => Boolean(d));
    setReceiptChooserOpen(false);
    if (!receipts.length) {
      toast.error("Selected receipt not found");
      return;
    }
    openReceiptPreview(receipts);
  };

  const updateCollectorProfileApiCall = async (data: any) => {
    try {
      console.log("Update member payload:", data);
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
        rank_id: data.Rank_Id,
        paid_mode: data.paid_mode,
        ref_no: data.ref_no,
      };
      // console.log("Update member payload2:", payload);
      const res = await updateCollectorProfileApi(payload);
      if (res?.status === 200) {
        toast.success(
          res?.data?.details?.message ||
            res?.data?.message ||
            "Collector updated successfully",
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

  const deleteCollectorApiCall = async (row: MemberRow): Promise<boolean> => {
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
    onSubmit,
    getMembersApprovedListApiCall,
    orgBranchId,
    genCollectReceiptApiCall,
    previewReceiptOpen,
    setPreviewReceiptOpen,
    receiptChooserOpen,
    setReceiptChooserOpen,
    receiptChoices,
    handleReceiptChoice,
    updateCollectorProfileApiCall,
    deleteCollectorApiCall,
    loading,
    getRankApiCALL,
  };
};
