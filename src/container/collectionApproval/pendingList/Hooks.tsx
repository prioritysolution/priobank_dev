import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch } from "react-redux";
import getCookieData from "@/src/utils/getCookieData";
import {
  apprvPaymentApi,
  deleteCollectionApi,
  getOperateBranchApi,
  getPayTypeApi,
  GetPendingListApi,
} from "./pendingListApi";
import {
  setApprovedListPagination,
  setGenReceiptData,
  setOperateBranchList,
  setPayTypeList,
  setPendingList,
} from "./pendingListReducer";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";

export const useCollectionpendingList = () => {
  const dispatch = useDispatch();

  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState("");
  const [openSuccessMessage, setOpenSuccessMessage] = useState(false);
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

  const GetPendingListApiCall = async (
    branchid: string | null,
    type: string | null,
    fromdate: string | null,
    todate: string | null,
    pageno: string | null,
  ) => {
    try {
      setLoading(true);
      const res = await GetPendingListApi(
        branchid || "",
        type || "",
        fromdate || "",
        todate || "",
        pageno || "",
      );
      if (res.status === 200) {
        dispatch(setPendingList(res.data.data));
        dispatch(setApprovedListPagination(res.data.pagination));
      }
    } catch (error) {
      dispatch(setPendingList([]));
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

  const apprvPaymentApiCall = async (data: any) => {
    console.log("apprvPaymentApiCall=", data);

    try {
      const payload = {
        coll_id: data.coll_id,
        apprv_sts: data.apprv_sts,

        pay_type: data.pay_type,
        type_id: data.receipt_data.Type_Id,
        remarks: data.remarks,
      };

      const res = await apprvPaymentApi(payload);
      if (res.data.message === "Payment Reject Successfully") {
        toast.success("Payment Reject Successfully");
      } else {
        // toast.success(res?.data?.message);
        setOpenSuccessMessage(true);
        setShowSuccessMessage(res?.data?.message || "");

        dispatch(setGenReceiptData(res?.data?.details));
        GetPendingListApiCall(
          orgBranchId?.toString() || "",
          null,
          null,
          null,
          "1",
        );
      }
    } catch (error) {
      dispatch(setGenReceiptData([]));
      toast.error(
        (error as any).response?.data?.details?.message ||
          (error as any).response?.data?.message ||
          "Failed to approve/reject member",
      );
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

        GetPendingListApiCall(
          data.branchId || orgBranchId?.toString(),
          data.paymentId || "",
          data.formDate ? format(data.formDate, "yyyy-MM-dd") : "",
          data.toDate ? format(data.toDate, "yyyy-MM-dd") : "",
          currentPage || "1",
        );
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    },
    [GetPendingListApiCall, orgBranchId],
  );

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
    previewReceiptOpen,
    setPreviewReceiptOpen,
    form,
    getPayTypeApiCall,
    GetPendingListApiCall,
    getOperateBranchApiCall,
    onSubmit,
    apprvPaymentApiCall,
    deleteCollectionApiCall,
    showSuccessMessage,
    openSuccessMessage,
    setOpenSuccessMessage,
    loading,
  };
};
