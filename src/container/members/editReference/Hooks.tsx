"use client";

import { useForm, useWatch } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  changeReferanceApi,
  getAgentNameApi,
  getMemberRefInfoApi,
} from "./editReferenceApi";
import { useDispatch } from "react-redux";
import { useEffect, useState, useRef } from "react";
import toast from "react-hot-toast";
import getCookieData from "@/src/utils/getCookieData";

export const editReferenceHooks = () => {
  const dispatch = useDispatch();

  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  const [memNoValue, setMemNoValue] = useState("");
  const [referenceIdValue, setReferenceIdValue] = useState("");

  // ✅ prevent duplicate calls
  const lastMemNo = useRef("");
  const lastReferenceId = useRef("");

  // ✅ cancel previous requests (for future API enhancement)
  const memberController = useRef<AbortController | null>(null);
  const referenceController = useRef<AbortController | null>(null);

  // ✅ Form Schema
  const formSchema = yup.object({
    memNo: yup.string().required("Member number is required"),
    memassocid: yup
      .string()
      .optional()
      .nullable()
      .transform((value) => value ?? ""),
    memName: yup
      .string()
      .optional()
      .nullable()
      .transform((value) => value ?? ""),
    mobile: yup
      .string()
      .optional()
      .nullable()
      .transform((value) => value ?? ""),
    rank: yup
      .string()
      .optional()
      .nullable()
      .transform((value) => value ?? ""),
    ref: yup
      .string()
      .optional()
      .nullable()
      .transform((value) => value ?? ""),
    refName: yup
      .string()
      .optional()
      .nullable()
      .transform((value) => value ?? ""),
    refRank: yup
      .string()
      .optional()
      .nullable()
      .transform((value) => value ?? ""),
    referenceId: yup.string().required("Reference ID is required"),
    refassocid: yup
      .string()
      .optional()
      .nullable()
      .transform((value) => value ?? ""),
    referenceName: yup
      .string()
      .optional()
      .nullable()
      .transform((value) => value ?? ""),
    referencemob: yup
      .string()
      .optional()
      .nullable()
      .transform((value) => value ?? ""),
    referenceRank: yup
      .string()
      .optional()
      .nullable()
      .transform((value) => value ?? ""),
    referenceRemark: yup
      .string()
      .optional()
      .nullable()
      .transform((value) => value ?? ""),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      memNo: "",
      memassocid: "",
      memName: "",
      mobile: "",
      rank: "",
      ref: "",
      refName: "",
      refRank: "",
      referenceId: "",
      refassocid: "",
      referenceName: "",
      referencemob: "",
      referenceRank: "",
      referenceRemark: "",
    },
  });

  // ✅ useWatch (BEST instead of watch)
  const memNo = useWatch({
    control: form.control,
    name: "memNo",
  });

  const referenceId = useWatch({
    control: form.control,
    name: "referenceId",
  });

  // =========================
  // 🔍 MEMBER SEARCH
  // =========================
  useEffect(() => {
    if (!memNo || memNo.length < 0 || !orgBranchId) return;

    // ❌ prevent duplicate calls
    // if (lastMemNo.current === memNo) return;
    // lastMemNo.current = memNo;

    // Cancel previous request (for future API enhancement)
    // memberController.current?.abort();
    // memberController.current = new AbortController();

    const fetchMember = async () => {
      try {
        const res = await getMemberRefInfoApi(memNo, orgBranchId!.toString());
        if (res.data.message === "Error") {
          toast.error(res.data.details);
          return;
        } else {
          toast.success(res.data.message);

          // Access first item from details array
          const memberDetails = res.data.details[0];
          if (memberDetails) {
            form.setValue("memName", memberDetails.Name);
            form.setValue("memassocid", memberDetails.Assoc_Id);
            form.setValue("mobile", memberDetails.Mobile);
            form.setValue("rank", memberDetails.Mem_Rank);
            form.setValue("ref", memberDetails.Ref_Code);
            form.setValue("refName", memberDetails.Ref_Name);
            form.setValue("refRank", memberDetails.Ref_Rank);
          }
        }
      } catch (err: any) {
        if (err.name !== "AbortError") {
          form.setValue("memName", "");
          form.setValue("mobile", "");
          form.setValue("rank", "");
          form.setValue("ref", "");
          form.setValue("refName", "");
          form.setValue("refRank", "");
          toast.error(
            err.response?.data?.message ||
              "Failed to fetch member reference info",
          );
        }
      }
    };

    fetchMember();

    return () => memberController.current?.abort();
  }, [memNo, orgBranchId]);

  // =========================
  //   🔍 REFERENCE SEARCH
  //   =========================
  useEffect(() => {
    if (!referenceId || referenceId.length < 0 || !orgBranchId) return;

    // ❌ prevent duplicate calls
    // if (lastReferenceId.current === referenceId) return;
    // lastReferenceId.current = referenceId;

    // Cancel previous request (for future API enhancement)
    // referenceController.current?.abort();
    // referenceController.current = new AbortController();

    const fetchReference = async () => {
      try {
        const res = await getAgentNameApi(referenceId, orgBranchId!.toString());
        if (res.data.message === "Error") {
          toast.error(res.data.details);
          return;
        } else {
          const agentDetails = res.data.details[0];
          toast.success("Reference found successfully");
          form.setValue("referenceName", agentDetails?.Name || "");
          form.setValue("refassocid", agentDetails?.Assoc_Id || "");
          form.setValue("referencemob", agentDetails?.Mobile || "");
          form.setValue("referenceRank", agentDetails?.Rank_Name || "");
        }
      } catch (err: any) {
        if (err.name !== "AbortError") {
          form.setValue("referenceName", "");
          form.setValue("referencemob", "");
          form.setValue("referenceRank", "");
          toast.error(
            err.response?.data?.message || "Failed to fetch agent name",
          );
        }
      }
    };

    fetchReference();

    // return () => referenceController.current?.abort();
  }, [referenceId, orgBranchId]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  // ✅ Form Reset Function
  const resetForm = () => {
    form.reset({
      memNo: "",
      memassocid: "",
      memName: "",
      mobile: "",
      rank: "",
      ref: "",
      refName: "",
      refRank: "",
      referenceId: "",
      refassocid: "",
      referenceName: "",
      referencemob: "",
      referenceRank: "",
      referenceRemark: "",
    });
    setMemNoValue("");
    setReferenceIdValue("");
    lastMemNo.current = "";
    lastReferenceId.current = "";
  };

  // ✅ Submit API (optional)
  const changeReferanceApiCall = async (body: any) => {
    try {
      const payload = {
        mem_id: body.memassocid,
        ref_id: body.refassocid,
        remarks: body.referenceRemark,
      };
      const res = await changeReferanceApi(payload);
      if (res.status === 200) {
        toast.success(res.data.message);
        resetForm(); // Reset form after successful submission
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.details || "Failed to change reference",
      );
    }
  };

  return {
    form,
    changeReferanceApiCall,
    resetForm,
    orgBranchId,
    memNoValue,
    referenceIdValue,
  };
};
