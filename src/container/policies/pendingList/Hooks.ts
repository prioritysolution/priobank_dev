"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";

import getCookieData from "@/src/utils/getCookieData";
import { useCallback, useEffect, useRef, useState } from "react";
// import { getActivePolListApi, getActivepolTypeApi } from "./ApprovedListApi";?
import { useDispatch } from "react-redux";
import {
  approveRejectPolicyApi,
  deletePolicyApi,
  getOperateBranchApi,
  getPendingListApi,
  getPolicyTypeApi,
  policyPlanApi,
  updatePolicyApi,
} from "./pendingListApi";

import {
  setOperateBranch,
  setPendingListData,
  setPendingListPagination,
  setPolicyPlan,
  setPolicyType,
} from "./pendingListReducer";
import { format } from "date-fns";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";
// import { setActivePolList, setActivepolType } from "./ApprovedListReducer";

export const usePendingList = () => {
  const dispatch = useDispatch();
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const [loadingUpdate, setLoadingUpdate] = useState(false);
  const pendingListRequestSeq = useRef(0);

  useEffect(() => {
    if (typeof window !== undefined) {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");
      console.log("PendingList Hooks.tsx - cookieBranchId:", cookieBranchId);

      // Convert to string and provide fallback
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  const formSchema = yup.object({
    formDate: yup.string(),
    toDate: yup.string(),
    policyType: yup.string(),
    plan: yup.string(),
    branch: yup.string(),
    search: yup.string(),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      formDate: "",
      toDate: "",
      policyType: "",
      plan: "",
      branch: "",
      search: "",
    },
  });

  const getPolicyTypeApiCall = async () => {
    try {
      const res = await getPolicyTypeApi();
      if (res.status === 200) {
        dispatch(setPolicyType(res.data.details));
      }
    } catch (error) {
      console.error("Error fetching policy type:", error);
      dispatch(setPolicyType([]));
    }
  };

  const policyPlanApiCall = async (poltype: string) => {
    try {
      const res = await policyPlanApi(poltype);
      if (res.status === 200) {
        const data = res.data.details[0];
        dispatch(setPolicyPlan(res.data.details));
      }
    } catch (error) {
      console.error("Error fetching policy plan:", error);
      dispatch(setPolicyPlan([]));
      // form.setValue("term", "");
      // form.setValue("rol", "");
    }
  };

  const getOperateBranchApiCall = async (branchid: string) => {
    try {
      const res = await getOperateBranchApi(branchid);
      if (res.status === 200) {
        dispatch(setOperateBranch(res.data.details));
      }
    } catch (error) {
      console.error("Error fetching operate branch:", error);
      dispatch(setOperateBranch([]));
    }
  };

  const getPendingListApiCall = useCallback(
    async (
      branchid: string | null,
      search: string | null,
      fromdate: string | null,
      todate: string | null,
      type: string | null,
      plan: string | null,
      pageno: string,
    ) => {
      // console.log("getPendingListApiCall id=", branchid);
      const requestId = ++pendingListRequestSeq.current;
      setLoading(true);

      try {
        const res = await getPendingListApi(
          branchid || "",
          search || "",
          fromdate || "",
          todate || "",
          type || "0",
          plan || "0",
          pageno,
        );

        // console.log("res=", res.data);

        if (requestId !== pendingListRequestSeq.current) return;
        if (res.status === 200) {
          dispatch(setPendingListData(res.data.data));
          dispatch(setPendingListPagination(res.data.pagination));
        }
      } catch (error) {
        if (requestId !== pendingListRequestSeq.current) return;
        console.error("Error fetching pending list:", error);
        dispatch(setPendingListData([]));
        dispatch(setPendingListPagination(null));
      } finally {
        if (requestId === pendingListRequestSeq.current) setLoading(false);
      }
    },
    [dispatch],
  );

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

        getPendingListApiCall(
          data.branch || orgBranchId?.toString() || "",
          data.search || "",
          formattedFormDate,
          formattedToDate,
          data.policyType || "",
          data.plan || "",
          currentPage,
        );
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    },
    [orgBranchId, getPendingListApiCall],
  );

  const approveRejectPolicyApiCall = async (data: {
    policyId: number;
    operationMode: "Approved" | "Rejected";
    remarks?: string;
  }) => {
    try {
      const res = await approveRejectPolicyApi(data);
      if (res?.status === 200) {
        // Refresh the list after approval/rejection
        getPendingListApiCall(
          orgBranchId?.toString() || "",
          null,
          null,
          null,
          "0",
          "0",
          "1",
        );
        return res;
      }
    } catch (error) {
      console.error("Approve/Reject policy error:", error);
      throw error;
    }
  };

  const updatePolicyApiCall = async (body: any) => {
   
    setLoadingUpdate(true);
    const payload = {
      pol_id: body.policyId,
      pol_type: body.policyType,
      pol_plan: body.plan,
      mem_id: body.memberId,
      coll_id: body.Collector_Id,
      amount: body.amount,
      mat_amt: body.maturityAmount,
      pol_date: body.policyDate ? format(body.policyDate, "yyyy-MM-dd") : "",
      nom_name: body.nomiName,
      nom_age: body.nomiAge,
      nom_rel: body.nomiRelation,
      joint_name: body.appliName,
      joint_age: body.appliAge,
      joint_rel: body.appliRelation,
      paid_mode: body.payMode === "cash" ? "1" : "2",
      trans_date: body.traDate ? format(body.traDate, "yyyy-MM-dd") : "",
      trans_no: body.traId,
      branch_id: body.branch,
      duration: body.term,
    };


    try {
      const res = await updatePolicyApi(payload);
      if (res?.status === 200) {
        // Refresh the list after update
        getPendingListApiCall(
          orgBranchId?.toString() || "",
          null,
          null,
          null,
          "0",
          "0",
          "1",
        );
        toast.success(res.data.details);
      }
    } catch (error) {
      console.error("Update policy error:", error);
      throw error;
    }finally{
      setLoadingUpdate(false);
    }
  };

  const deletePolicyApiCall = async (row: any): Promise<boolean> => {
    try {
      const res = await deletePolicyApi(row.Policy_Id);
      if (res?.status === 200) {
        toast.success(res?.data?.message || "Policy deleted successfully");
        onSubmit(form.getValues());
        return true;
      }
      return false;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete policy"));
      return false;
    }
  };

  return {
    form,
    onSubmit,
    orgBranchId,
    getPendingListApiCall,
    getPolicyTypeApiCall,
    policyPlanApiCall,
    getOperateBranchApiCall,
    approveRejectPolicyApiCall,
    updatePolicyApiCall,
    deletePolicyApiCall,
    loading,
    loadingUpdate,
  };
};
