"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import * as yup from "yup";

import { useSelector } from "react-redux";
import { RootState } from "@/src/app/redux/configureStore";

import { useEffect, useState } from "react";
import getCookieData from "@/src/utils/getCookieData";
import { format } from "date-fns";
import { getOperateBranchApi, getPolicyTypeApi, collectionRegisterApi, policyPlanApi } from "./CollectionRegisterApi";
import { setCollectionRegister, setOperateBranch, setPolicyPlan, setPolicyType } from "./CollectionRegisterReducer";

export const CollectionRegisterHooks = () => {
  const dispatch = useDispatch();
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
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
    policyType: yup.string(),
    policyPlan: yup.string(),
    branchId: yup.string(),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      formDate: "",
      toDate: "",
      policyType: "",
      policyPlan: "",
      branchId: "",
    },
  });

  const getPolicyTypeApiCall = async () => {
    try {
      const res = await getPolicyTypeApi();
      if (res?.status) {
        dispatch(setPolicyType(res?.data.details));
      }
    } catch (error) {
      dispatch(setPolicyType([]));
    }
  };

  const getPolicyPlanApiCall = async (poltype: string) => {
    try {
      const res = await policyPlanApi(poltype);
      if (res?.status) {
        dispatch(setPolicyPlan(res?.data.details));
      }
    } catch (error) {
      dispatch(setPolicyPlan([]));
    }
  };

  const getOperateBranchApiCall = async (branchId: string) => {
    try {
      const res = await getOperateBranchApi(branchId);
      if (res?.status) {
        dispatch(setOperateBranch(res?.data.details));
      }
    } catch (error) {
      dispatch(setOperateBranch([]));
    }
  };

  const collectionRegisterApiCall = async (
    formattedFormDate: string,
    formattedToDate: string,
    pol_type: string,
    pol_plan: string,
    branch_id: string,
  ) => {
    try {
      setLoading(true);

      let res = await collectionRegisterApi(
        formattedFormDate,
        formattedToDate,
        pol_type || "0",
        pol_plan || "0",
        branch_id || "1",
      );
      if (res.data.message === "Success") {
        dispatch(setCollectionRegister(res?.data.details));
      } else {
        dispatch(setCollectionRegister([]));
      }
    } catch (error) {
      console.log(error);
      dispatch(setCollectionRegister([]));
    } finally {
      setLoading(false);
    }
  };

  const onsubmit = async (data: any) => {
    try {
      setLoading(true);
      const formattedFormDate = data.formDate
        ? format(new Date(data.formDate), "yyyy-MM-dd")
        : "";
      const formattedToDate = data.toDate
        ? format(new Date(data.toDate), "yyyy-MM-dd")
        : "";

      await collectionRegisterApiCall(
        formattedFormDate,
        formattedToDate,
        data.policyType || "0",
        data.policyPlan || "0",
        data.branchId || "1",
      );
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    form.reset({
      formDate: "",
      toDate: "",
      policyType: "",
      policyPlan: "",
      branchId: "",
    });
    dispatch(setCollectionRegister([]));
  };

  return {
    form,
    onsubmit,
    getPolicyTypeApiCall,
    getPolicyPlanApiCall,
    getOperateBranchApiCall,
    orgBranchId,
    loading,
    resetForm,
    collectionRegisterApiCall,
  };
};
