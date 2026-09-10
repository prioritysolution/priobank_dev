"use client";

import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch } from "react-redux";
import { useCallback, useEffect } from "react";
import toast from "react-hot-toast";
import {
  addRatioMasterApi,
  getRankOptionsApi,
  getRatioMasterListApi,
  updateRatioMasterApi,
} from "./RatioMasterApi";
import {
  clearRatioMasterData,
  setLoading,
  setRankOptions,
  setRatioList,
} from "./RatioMasterReducer";
import type { RatioMasterFormValues } from "./ratioMasterTypes";

const defaultValues: RatioMasterFormValues = {
  rank_id: "",
  business: "",
  achievement_business: "",
  type: "self",
  business_pct: "",
};

const toNumberOrNull = (value: any) => {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

const normalizeList = (details: any) => {
  if (Array.isArray(details)) return details;
  if (details && typeof details === "object") return [details];
  return [];
};

export const useRatioMasterHook = () => {
  const dispatch = useDispatch();

  const formSchema = yup.object({
    rank_id: yup.string().required("Rank is required"),
    business: yup.string().required("Business amount is required"),
    achievement_business: yup
      .string()
      .required("Achievement business is required"),
    type: yup.string().required("Type is required"),
    business_pct: yup.string().required("Business % is required"),
  });

  const form = useForm<RatioMasterFormValues>({
    resolver: yupResolver(formSchema) as any,
    defaultValues,
  });

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        dispatch(setLoading(true));
        const [listRes, rankRes] = await Promise.allSettled([
          getRatioMasterListApi(),
          getRankOptionsApi(),
        ]);

        if (cancelled) return;

        if (listRes.status === "fulfilled" && listRes.value?.status === 200) {
          dispatch(setRatioList(normalizeList(listRes.value.data?.details)));
        } else {
          dispatch(setRatioList([]));
        }

        if (rankRes.status === "fulfilled" && rankRes.value?.status === 200) {
          const ranks = normalizeList(rankRes.value.data?.details).map(
            (item: any) => ({
              Rank_Id: item.Rank_Id ?? item.Id,
              Rank_Name: item.Rank_Name || item.Name || "",
            }),
          );
          dispatch(setRankOptions(ranks));
        } else {
          dispatch(setRankOptions([]));
        }
      } finally {
        if (!cancelled) dispatch(setLoading(false));
      }
    };

    load();

    return () => {
      cancelled = true;
      dispatch(clearRatioMasterData());
    };
  }, [dispatch]);

  const loadRatioList = useCallback(async () => {
    try {
      dispatch(setLoading(true));
      const res = await getRatioMasterListApi();
      if (res?.status === 200) {
        dispatch(setRatioList(normalizeList(res.data?.details)));
      } else {
        dispatch(setRatioList([]));
      }
    } catch (error: any) {
      dispatch(setRatioList([]));
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to load ratio master",
      );
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const buildPayload = (data: RatioMasterFormValues, ratioId?: number) => {
    const payload: Record<string, any> = {
      rank_id: toNumberOrNull(data.rank_id),
      business: toNumberOrNull(data.business),
      achievement_business: toNumberOrNull(data.achievement_business),
      type: data.type,
      business_pct: toNumberOrNull(data.business_pct),
    };

    if (ratioId !== undefined) {
      payload.ratio_id = ratioId;
    }

    return payload;
  };

  const handleAddRatio = async (data: RatioMasterFormValues) => {
    try {
      const res = await addRatioMasterApi(buildPayload(data));
      if (res?.status === 200) {
        toast.success(res.data?.details || "Ratio added successfully");
        await loadRatioList();
        return true;
      }

      toast.error(res?.data?.details || res?.data?.message || "Add failed");
      return false;
    } catch (error: any) {
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to add ratio",
      );
      return false;
    }
  };

  const handleUpdateRatio = async (
    data: RatioMasterFormValues,
    ratioId: number,
  ) => {
    try {
      const res = await updateRatioMasterApi(buildPayload(data, ratioId));
      if (res?.status === 200) {
        toast.success(res.data?.details || "Ratio updated successfully");
        await loadRatioList();
        return true;
      }

      toast.error(res?.data?.details || res?.data?.message || "Update failed");
      return false;
    } catch (error: any) {
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to update ratio",
      );
      return false;
    }
  };

  return {
    form,
    handleAddRatio,
    handleUpdateRatio,
  };
};
