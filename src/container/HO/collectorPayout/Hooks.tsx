"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { useDispatch } from "react-redux";
import { useCallback, useEffect, useState } from "react";
import getCookieData from "@/src/utils/getCookieData";
import {
  getAgentPayoutListApi,
  getOperateBranchApi,
  getPayoutDetailsApi,
  postAgentPayoutApi,
} from "./CollectorPayoutApi";
import {
  setAgentPayoutList,
  setAgentPayoutListPagination,
  setOperateBranch,
  setPayoutDetails,
} from "./CollectorPayoutReducer";
import { format } from "date-fns";
import toast from "react-hot-toast";

export const CollectorPayoutHooks = () => {
  const dispatch = useDispatch();
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  useEffect(() => {
    if (typeof window !== undefined) {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");

      // Convert to string and provide fallback
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  const formSchema = yup.object({
    branchId: yup.string(),
    search: yup.string(),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      branchId: "",
      search: "",
    },
  });

  const getAgentPayoutListApiCall = async (
    branchid: string,
    search: string,
    pageNo: string,
  ) => {
    try {
      const res = await getAgentPayoutListApi(branchid, search, pageNo);
      if (res.status === 200) {
        dispatch(setAgentPayoutList(res.data.data));
        dispatch(setAgentPayoutListPagination(res.data.pagination));
      }
    } catch (error) {
      dispatch(setAgentPayoutList([]));
      dispatch(setAgentPayoutListPagination(null));
    }
  };

  const getPayoutDetailsApiCall = async (
    agent_id: string,
    month: string,
    year: string,
  ) => {
    try {
      const res = await getPayoutDetailsApi(agent_id, month, year);
      if (res.status === 200) {
        dispatch(setPayoutDetails(res.data.data));
      }
    } catch (error) {
      dispatch(setPayoutDetails([]));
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

  const handelpostAgentPayoutApiCall = async (userData: any) => {
    try {
      const payload = {
        pay_id: userData.Pay_Id,
        trans_date: userData.paymentDate
          ? format(userData.paymentDate, "yyyy-MM-dd")
          : "",
        agent_id: userData.Agent_Id,
        amount: userData.amount,
        trans_mode: userData.paymentMode,
        agent_name: userData.Name,
        for_month: userData.For_Month,
        for_year: userData.For_Year,
        branch_id: orgBranchId?.toString(),
        trans_no: userData.refNo,
        remarks: userData.remarks,
      };

      const res = await postAgentPayoutApi(payload);
      if (res.status === 200) {
        toast.success(
          res?.data?.details ||
            res?.data?.message ||
            "Payout voucher posted successfully",
        );
        // Refresh the list after posting
        if (orgBranchId) {
          getAgentPayoutListApiCall(orgBranchId.toString(), "", "1");
        }
      } else {
        toast.error(
          res?.data?.details ||
            res?.data?.message ||
            "Failed to post payout voucher",
        );
      }
    } catch (error) {
      console.error("Error posting agent payout:", error);
      toast.error(
        (error as any)?.response?.data?.details ||
          (error as any)?.response?.data?.message ||
          "Failed to post payout voucher",
      );
    }
  };

  const onSubmit = useCallback(
    (data: any, currentPage?: string) => {
      console.log("onSubmit", data);

      if (!orgBranchId) return;
      try {
        if (currentPage === undefined) {
          currentPage = "1";
        }

        getAgentPayoutListApiCall(
          data.branchId || orgBranchId.toString(),
          data.search ?? "",
          currentPage,
        );
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    },
    [orgBranchId],
  );

  return {
    form,
    onSubmit,
    getPayoutDetailsApiCall,
    getAgentPayoutListApiCall,
    handelpostAgentPayoutApiCall,
    orgBranchId,
    getOperateBranchApiCall,
  };
};
