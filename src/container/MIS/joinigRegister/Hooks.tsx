"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import * as yup from "yup";
import { useEffect, useState } from "react";
import getCookieData from "@/src/utils/getCookieData";
import { format } from "date-fns";
import {
  getAssocTypeApi,
  getOperateBranchApi,
  joinRegisterApi,
} from "./JoinigRegisterApi";
import {
  setAssocType,
  setJoiningRegisterData,
  setOperateBranch,
} from "./JoinigRegisterReducer";

export const useJoiningRegisterHooks = () => {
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
    memberType: yup.string(),
    branchId: yup.string(),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      formDate: "",
      toDate: "",
      memberType: "",
      branchId: "",
    },
  });

  const getOperateBranchApiCall = async (branchid: string) => {
    try {
      let res = await getOperateBranchApi(branchid);
      if (res.data.message === "Data Found") {
        dispatch(setOperateBranch(res?.data.details));
      }
    } catch (error) {
      console.log(error);
      dispatch(setOperateBranch([]));
    }
  };

  const getAssocTypeApiCall = async () => {
    try {
      let res = await getAssocTypeApi();
      if (res.data.message === "Data Found") {
        dispatch(setAssocType(res?.data.details));
      }
    } catch (error) {
      console.log(error);
      dispatch(setAssocType([]));
    }
  };

  const joinRegisterApiCall = async (
    formDate: string,
    toDate: string,
    branchId: string,
    memberType: string,
  ) => {
    try {
      setLoading(true);
      const formattedFormDate = formDate
        ? format(new Date(formDate), "yyyy-MM-dd")
        : "";
      const formattedToDate = toDate
        ? format(new Date(toDate), "yyyy-MM-dd")
        : "";

      let res = await joinRegisterApi(
        formattedFormDate,
        formattedToDate,
        branchId || "",
        memberType || "0",
      );
      if (res.data.message === "Success") {
        dispatch(setJoiningRegisterData(res?.data.details));
      } else {
        dispatch(setJoiningRegisterData([]));
      }
    } catch (error) {
      console.log(error);
      dispatch(setJoiningRegisterData([]));
    } finally {
      setLoading(false);
    }
  };

  const onsubmit = async (data: any) => {
    try {
      const formattedFormDate = data.formDate
        ? format(new Date(data.formDate), "yyyy-MM-dd")
        : "";
      const formattedToDate = data.toDate
        ? format(new Date(data.toDate), "yyyy-MM-dd")
        : "";

      await joinRegisterApiCall(
        formattedFormDate,
        formattedToDate,
        data.branchId || "",
        data.memberType || "0",
      );
    } catch (error) {
      console.log(error);
    }
  };

  const resetForm = () => {
    form.reset({
      formDate: "",
      toDate: "",
      memberType: "",
      branchId: "",
    });
    dispatch(setJoiningRegisterData([]));
  };

  return {
    form,
    onsubmit,
    getAssocTypeApiCall,
    getOperateBranchApiCall,
    orgBranchId,
    loading,
    resetForm,
    joinRegisterApiCall,
  };
};
