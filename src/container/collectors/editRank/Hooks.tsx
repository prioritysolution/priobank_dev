"use client";

import { useForm, useWatch } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  getCollectorDataApi,
  getRankApi,
  changeCollRankApi,
} from "./EditRankApi";
import { useDispatch } from "react-redux";
import { setRank } from "./EditRankReducer";
import { useEffect, useState, useRef } from "react";
import toast from "react-hot-toast";
import getCookieData from "@/src/utils/getCookieData";

export const useEditRankHooks = () => {
  const dispatch = useDispatch();
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  const [collIdValue, setCollIdValue] = useState("");
  // const [isDisabled, setIsDisabled] = useState(false);

  // ✅ prevent duplicate calls
  const lastCollId = useRef("");

  // ✅ cancel previous requests (for future API enhancement)
  const collectorController = useRef<AbortController | null>(null);
  const formSchema = yup.object({
    collId: yup.string().required("Collector ID is required"),
    refassocId: yup
      .string()
      .optional()
      .nullable()
      .transform((value) => value ?? ""),
    collName: yup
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
    refId: yup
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
    currRankId: yup.string().required("Current Rank is required"),
    remarks: yup
      .string()
      .optional()
      .nullable()
      .transform((value) => value ?? ""),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      collId: "",
      refassocId: "",
      collName: "",
      mobile: "",
      rank: "",
      refId: "",
      refName: "",
      refRank: "",
      currRankId: "",
      remarks: "",
    },
  });

  // ✅ useWatch (BEST instead of watch)
  const collId = useWatch({
    control: form.control,
    name: "collId",
  });

  // =========================
  // 🔍 COLLECTOR SEARCH
  // =========================
  useEffect(() => {
    if (!collId || collId.length < 0 || !orgBranchId) return;

    // // ❌ prevent duplicate calls
    // if (lastCollId.current === collId) return;
    // lastCollId.current = collId;

    // Cancel previous request (for future API enhancement)
    // collectorController.current?.abort();
    // collectorController.current = new AbortController();

    const fetchCollector = async () => {
      try {
        const res = await getCollectorDataApi(collId, orgBranchId!.toString());
        if (res.status === 200) {
          const collectorData = res.data.details[0];
          if (collectorData) {
            form.setValue("collName", collectorData.Name);
            form.setValue("refassocId", collectorData.Assoc_Id.toString());
            form.setValue("mobile", collectorData.Mobile);
            form.setValue("rank", collectorData.Mem_Rank);
            form.setValue("refId", collectorData.Member_Code);
            form.setValue("refName", collectorData.Ref_Name);
            form.setValue("refRank", collectorData.Ref_Rank);
          }
        }
      } catch (err: any) {
        if (err.name !== "AbortError") {
          // Clear form fields on error
          form.setValue("collName", "");
          form.setValue("refassocId", "");
          form.setValue("mobile", "");
          form.setValue("rank", "");
          form.setValue("refId", "");
          form.setValue("refName", "");
          form.setValue("refRank", "");
          toast.error(
            err.response?.data?.message || "Failed to fetch collector data",
          );
        }
      }
    };

    fetchCollector();

    // return () => collectorController.current?.abort();
  }, [collId, orgBranchId]);

  // Get branchId from cookie
  useEffect(() => {
    if (typeof window !== "undefined") {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  // API CALL FUNCTIONS
  const getRankApiCall = async () => {
    try {
      const res = await getRankApi();
      if (res.status === 200) {
        dispatch(setRank(res.data.details));
      }
    } catch (error: any) {
      dispatch(setRank([]));
      toast.error(error.response?.data?.message || "Failed to fetch ranks");
    }
  };

  // Load ranks on mount
  useEffect(() => {
    getRankApiCall();
  }, []);

  // Form Reset Function
  const resetForm = () => {
    form.reset({
      collId: "",
      refassocId: "",
      collName: "",
      mobile: "",
      rank: "",
      refId: "",
      refName: "",
      refRank: "",
      currRankId: "",
      remarks: "",
    });
    setCollIdValue("");
    lastCollId.current = "";
  };

  const changeCollRankApiCall = async (body: any) => {
    try {
      // if (body.refassocId === "" && body.currRankId === "") {
      //   setIsDisabled(true);
      // }

      // setIsDisabled(false);

      const payload = {
        coll_id: body.refassocId,
        rank_id: body.currRankId,
        remarks: body.remarks,
      };
      const res = await changeCollRankApi(payload);
      if (res.status === 200) {
        toast.success(res.data.details);
        resetForm(); // Reset form after successful submission
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.details || "Failed to change collector rank",
      );
    }
  };

  const onSubmit = (data: any) => {
    changeCollRankApiCall(data);
  };

  return {
    form,
    onSubmit,
    resetForm,
    getRankApiCall,
    collIdValue,
  };
};
