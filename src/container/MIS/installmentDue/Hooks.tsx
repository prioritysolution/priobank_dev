"use client";

import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm, useWatch } from "react-hook-form";
import {
  getInstDueListApi,
  getInstdueMemberApi,
  getInstPaidListApi,
} from "./InstallmentDueApi";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { setInstallmentData } from "./InstallmentDueReducer";
import { useDispatch } from "react-redux";

export const useInstallmentDue = () => {
  const [eyeOpen, seteyeOpen] = useState(false);
  const dispatch = useDispatch();

  const formSchema = yup.object({
    polNo: yup.string().required("Policy number is required"),
    polId: yup.string(),
    openingDate: yup.string().nonNullable(),
    policyAmount: yup.string().nonNullable(),
    branchName: yup.string().nonNullable(),
    memberCode: yup.string().nonNullable(),
    memberName: yup.string().nonNullable(),
    memberMobile: yup.string().nonNullable(),
    collectorId: yup.string().nonNullable(),
    collectorName: yup.string().nonNullable(),
    collectorMobile: yup.string().nonNullable(),
    collectorRank: yup.string().nonNullable(),
    viewType: yup.string(),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      polNo: "",
      polId: "",
      openingDate: "",
      policyAmount: "",
      branchName: "",
      memberCode: "",
      memberName: "",
      memberMobile: "",
      collectorId: "",
      collectorName: "",
      collectorMobile: "",
      collectorRank: "",
      viewType: "",
    },
  });

  const polNo = useWatch({
    control: form.control,
    name: "polNo",
  });

  useEffect(() => {
    if (!polNo || polNo.length < 0) return;
    const fetchInstdueMember = async () => {
      try {
        const res = await getInstdueMemberApi(polNo);
        if (res.data.message === "Success") {
          const data = res.data.details[0];
          form.setValue(
            "openingDate",
            data.Policy_Date ? format(data.Policy_Date, "dd-MM-yyyy") : "",
          );
          form.setValue("policyAmount", data.Policy_Amount);
          form.setValue("polId", data.Policy_Id);
          form.setValue("branchName", data.Branch_Name);
          form.setValue("memberCode", data.Member_Code);
          form.setValue("memberName", data.Name);
          form.setValue("memberMobile", data.Mobile);
          form.setValue("collectorId", data.Agent_Code);
          form.setValue("collectorName", data.Agent_Name);
          form.setValue("collectorMobile", data.Agent_Mobile);
          form.setValue("collectorRank", data.Rank_Name);
        } else {
          toast.error(res.data.details);
          form.setValue("openingDate", "");
          form.setValue("polId", "");
          form.setValue("policyAmount", "");
          form.setValue("branchName", "");
          form.setValue("memberCode", "");
          form.setValue("memberName", "");
          form.setValue("memberMobile", "");
          form.setValue("collectorId", "");
          form.setValue("collectorName", "");
          form.setValue("collectorMobile", "");
          form.setValue("collectorRank", "");
        }
      } catch (error) {
        console.error("Error in fetchInstdueMember:", error);
        form.setValue("openingDate", "");
        form.setValue("polId", "");
        form.setValue("policyAmount", "");
        form.setValue("branchName", "");
        form.setValue("memberCode", "");
        form.setValue("memberName", "");
        form.setValue("memberMobile", "");
        form.setValue("collectorId", "");
        form.setValue("collectorName", "");
        form.setValue("collectorMobile", "");
        form.setValue("collectorRank", "");
      }
    };
    fetchInstdueMember();
  }, [polNo]);

  const handleViewChange = async (polId: string, viewType: string) => {
    console.log("polId", polId);
    console.log("viewType", viewType);
    try {
      if (viewType === "paidlist") {
        const res = await getInstPaidListApi(polId);
        if (res.data.message === "Success") {
          dispatch(setInstallmentData(res.data.details));
        } else {
          dispatch(setInstallmentData([]));
          toast.error(res.data.details);
        }
      } else if (viewType === "duelist") {
        const res = await getInstDueListApi(polId);
        if (res.data.message === "Success") {
          dispatch(setInstallmentData(res.data.details));
        } else {
          dispatch(setInstallmentData([]));
          toast.error(res.data.details);
        }
      }
    } catch (error) {
      toast.error("Error in fetching data");
    }
  };

  const clearInstallmentData = () => {
    dispatch(setInstallmentData([]));
  };

  return {
    form,
    eyeOpen,
    seteyeOpen,
    handleViewChange,
    clearInstallmentData,
  };
};
