"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { useDispatch } from "react-redux";
import { useCallback, useEffect, useState } from "react";
import getCookieData from "@/src/utils/getCookieData";
import {
  deleteAgentPayoutApi,
  getAgentPayoutListApi,
  getOperateBranchApi,
  getPayoutDetailsApi,
  getPayoutYearsApi,
  postAgentPayoutApi,
} from "./CollectorPayoutApi";
import {
  setAgentPayoutList,
  setAgentPayoutListPagination,
  setOperateBranch,
  setPayoutDetails,
  setPayoutYears,
} from "./CollectorPayoutReducer";
import { format } from "date-fns";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";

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
    forMonth: yup.mixed<number | string>().nullable(),
    forYear: yup
      .mixed<number | string>()
      .nullable()
      .test(
        "year-required-with-month",
        "Year is required when Month is selected",
        function (value) {
          return !!value || !this.parent.forMonth;
        },
      ),
  });

  const form = useForm({
    resolver: yupResolver(formSchema) as any,
    defaultValues: {
      branchId: "",
      search: "",
      forMonth: "",
      forYear: "",
    },
  });

  const toParam = (value: unknown) =>
    value === null || value === undefined ? "" : String(value);

  const getPayoutYearsApiCall = async () => {
    const currentYear = new Date().getFullYear();
    // Used until GetPayoutYears is available on the backend.
    const fallback = Array.from({ length: 5 }, (_, i) => currentYear - i);
    try {
      const res = await getPayoutYearsApi();
      const list = res?.data?.details ?? res?.data?.data ?? res?.data?.Data;
      const years: number[] = Array.isArray(list)
        ? list
            .map((item: any) =>
              Number(typeof item === "object" ? item?.For_Year : item),
            )
            .filter((y: number) => Number.isInteger(y) && y > 0)
        : [];
      dispatch(setPayoutYears(years.length ? years : fallback));
    } catch (error) {
      dispatch(setPayoutYears(fallback));
    }
  };

  const getAgentPayoutListApiCall = async (
    branchid: string,
    search: string,
    pageNo: string,
    forMonth?: string,
    forYear?: string,
  ) => {
    try {
      const res = await getAgentPayoutListApi(
        branchid,
        search,
        pageNo,
        forMonth,
        forYear,
      );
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
        // Refresh the list after posting, keeping the current filters
        if (orgBranchId) {
          const filters = form.getValues();
          getAgentPayoutListApiCall(
            filters.branchId || orgBranchId.toString(),
            filters.search || "",
            "1",
            toParam(filters.forMonth),
            toParam(filters.forYear),
          );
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
          toParam(data.forMonth),
          toParam(data.forYear),
        );
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    },
    [orgBranchId],
  );

  const deleteAgentPayoutApiCall = async (row: any): Promise<boolean> => {
    try {
      const res = await deleteAgentPayoutApi(row.Pay_Id);
      if (res?.status === 200) {
        toast.success(
          res?.data?.details ||
            res?.data?.message ||
            "Payout deleted successfully",
        );
        onSubmit(form.getValues());
        return true;
      }
      return false;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete payout"));
      return false;
    }
  };

  return {
    form,
    onSubmit,
    getPayoutDetailsApiCall,
    getAgentPayoutListApiCall,
    handelpostAgentPayoutApiCall,
    deleteAgentPayoutApiCall,
    orgBranchId,
    getOperateBranchApiCall,
    getPayoutYearsApiCall,
  };
};
