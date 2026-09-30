"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import getCookieData from "@/src/utils/getCookieData";
import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { format } from "date-fns";
import { useSearchParams } from "next/navigation";
import { getnomRelationApi, policyPlanApi } from "../newPolicy/NewPolicyApi";
import { setRelationData } from "../newPolicy/NewPolicyReducer";
import {
  genPolicyReceiptApi,
  getActivepolTypeApi,
  getMaturedPolListApi,
} from "./MaturedListApi";
import {
  setActivepolType,
  setMaturedListPagination,
  setMaturedPolList,
  setPolicyPlan,
  setPolicyReceipt,
} from "./MaturedListReducer";

export const useMaturedList = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);

  const searchParams = useSearchParams();
  const defaultTypeId = searchParams.get("typeId") || "";

  useEffect(() => {
    if (typeof window !== "undefined") {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  const formSchema = yup.object({
    formDate: yup.string(),
    toDate: yup.string(),
    typeId: yup.string(),
    plan: yup.string(),
    branchId: yup.string(),
    search: yup.string(),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      formDate: "",
      toDate: "",
      typeId: defaultTypeId,
      plan: "",
      branchId: "",
      search: "",
    },
  });

  useEffect(() => {
    if (defaultTypeId) {
      form.setValue("typeId", defaultTypeId);
    }
  }, [defaultTypeId, form]);

  const policyPlanApiCall = useCallback(
    async (poltype: string) => {
      try {
        const res = await policyPlanApi(poltype);
        if (res.status === 200) {
          dispatch(setPolicyPlan(res.data.details));
        }
      } catch {
        dispatch(setPolicyPlan([]));
      }
    },
    [dispatch],
  );

  const getActivepolTypeApiCall = useCallback(async () => {
    try {
      const res = await getActivepolTypeApi();
      if (res.status === 200) {
        dispatch(setActivepolType(res.data.details));
      }
    } catch {
      dispatch(setActivepolType([]));
    }
  }, [dispatch]);

  const getnomRelationApiCall = useCallback(async () => {
    try {
      const res = await getnomRelationApi();
      if (res.status === 200) {
        dispatch(setRelationData(res.data.details));
      }
    } catch {
      dispatch(setRelationData([]));
    }
  }, [dispatch]);

  const getMaturedPolListApiCall = useCallback(
    async (
      branchid: string | null,
      search: string | null,
      fromdate: string | null,
      todate: string | null,
      type: string | null,
      plan: string | null,
      pageno: string,
    ) => {
      setLoading(true);
      try {
        const res = await getMaturedPolListApi(
          branchid || "",
          search || "",
          fromdate || "",
          todate || "",
          type || "0",
          plan || "0",
          pageno,
        );
        if (res.status === 200) {
          dispatch(setMaturedPolList(res.data.data || res.data.details || []));
          dispatch(setMaturedListPagination(res.data.pagination || null));
        }
      } catch {
        dispatch(setMaturedPolList([]));
        dispatch(setMaturedListPagination(null));
      } finally {
        setLoading(false);
      }
    },
    [dispatch],
  );

  const onSubmit = useCallback(
    (data: any, currentPage: string = "1") => {
      try {
        getMaturedPolListApiCall(
          data.branchId || orgBranchId?.toString(),
          data.search || "",
          data.formDate ? format(data.formDate, "yyyy-MM-dd") : "",
          data.toDate ? format(data.toDate, "yyyy-MM-dd") : "",
          data.typeId || "",
          data.plan || "",
          currentPage,
        );
      } catch (error) {
        console.error("Error submitting matured list form:", error);
      }
    },
    [orgBranchId, getMaturedPolListApiCall],
  );

  const genPolicyReceiptApiCall = async (recid: string | number) => {
    try {
      const res = await genPolicyReceiptApi(String(recid));
      if (res.status === 200) {
        dispatch(setPolicyReceipt(res.data.details[0]));
      }
    } catch {
      dispatch(setPolicyReceipt(null));
    }
  };

  return {
    form,
    onSubmit,
    getActivepolTypeApiCall,
    getnomRelationApiCall,
    getMaturedPolListApiCall,
    orgBranchId,
    genPolicyReceiptApiCall,
    loading,
    policyPlanApiCall,
  };
};
