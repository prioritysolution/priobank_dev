"use client";

import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch } from "react-redux";
import { useCallback, useEffect } from "react";
import toast from "react-hot-toast";
import {
  addRatioMasterApi,
  deleteRatioMasterApi,
  getRatioMasterListApi,
  updateRatioMasterApi,
} from "./RatioMasterApi";
import {
  clearRatioMasterData,
  setLoading,
  setRatioList,
} from "./RatioMasterReducer";
import type { RatioMasterFormValues, RatioMasterRow } from "./ratioMasterTypes";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";

const defaultValues: RatioMasterFormValues = {
  rank_name: "",
  business_from: "",
  business_to: "",
  achievement_business: "",
  self_business_pct: "",
  team_business_pct: "",
};

const toNumberOrNull = (value: any) => {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

const pctSchema = (label: string) =>
  yup
    .string()
    .required(`${label} is required`)
    .test("pct-range", `${label} must be between 0 and 100`, (value) => {
      if (value === undefined || value === null || value === "") return false;
      const num = Number(value);
      if (Number.isNaN(num)) return false;
      return num >= 0 && num <= 100;
    });

const normalizeList = (details: any) => {
  const rows = Array.isArray(details)
    ? details
    : details && typeof details === "object"
      ? [details]
      : [];

  return rows.map((row: any) => ({
    ...row,
    Ratio_Id: row.Ratio_Id ?? row.ratio_id,
    Rank_Name: row.Rank_Name ?? row.rank_name ?? "",
    Business_From: row.Business_From ?? row.business_from,
    Business_To: row.Business_To ?? row.business_to,
    Achievement_Business:
      row.Achievement_Business ?? row.Achv_Business ?? row.achv_business,
    Self_Business_Pct: row.Self_Business_Pct ?? row.self_business_pct,
    Team_Business_Pct: row.Team_Business_Pct ?? row.team_business_pct,
    Is_Active:
      row.Is_Active !== undefined && row.Is_Active !== null
        ? Number(row.Is_Active)
        : 1,
  }));
};

const isListSuccess = (res: any) => {
  const msg = String(res?.data?.message || "").toLowerCase();
  return (
    res?.status === 200 &&
    (msg === "data found" || msg === "success" || Array.isArray(res?.data?.details))
  );
};

const isMutationSuccess = (res: any) => {
  const msg = String(res?.data?.message || "").toLowerCase();
  return res?.status === 200 && msg === "success";
};

export const useRatioMasterHook = () => {
  const dispatch = useDispatch();

  const formSchema = yup.object({
    rank_name: yup
      .string()
      .trim()
      .required("Rank Name is required")
      .max(50, "Rank Name cannot exceed 50 characters"),
    business_from: yup
      .string()
      .required("Business from amount is required")
      .test("gte-0", "Business From must be greater than or equal to 0", (v) => {
        const n = Number(v);
        return !Number.isNaN(n) && n >= 0;
      }),
    business_to: yup
      .string()
      .required("Business to amount is required")
      .test(
        "gte-from",
        "Business To must be greater than or equal to Business From",
        function (value) {
          const from = Number(this.parent.business_from);
          const to = Number(value);
          if (Number.isNaN(from) || Number.isNaN(to)) return true;
          return to >= from;
        },
      ),
    achievement_business: yup
      .string()
      .required("Achievement business is required")
      .test("gte-0", "Achievement Business must be greater than or equal to 0", (v) => {
        const n = Number(v);
        return !Number.isNaN(n) && n >= 0;
      }),
    self_business_pct: pctSchema("Self Business (%)"),
    team_business_pct: pctSchema("Team Business (%)"),
  });

  const form = useForm<RatioMasterFormValues>({
    resolver: yupResolver(formSchema) as any,
    defaultValues,
  });

  const loadRatioList = useCallback(async () => {
    try {
      dispatch(setLoading(true));
      const res = await getRatioMasterListApi();
      if (isListSuccess(res)) {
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

  useEffect(() => {
    loadRatioList();
    return () => {
      dispatch(clearRatioMasterData());
    };
  }, [dispatch, loadRatioList]);

  /** Payload matches API: rank_name + slab fields (not Rank_Id). */
  const buildPayload = (
    data: RatioMasterFormValues,
    options?: { ratioId?: number; isActive?: number },
  ) => {
    const payload: Record<string, any> = {
      rank_name: String(data.rank_name || "").trim(),
      business_from: toNumberOrNull(data.business_from),
      business_to: toNumberOrNull(data.business_to),
      achv_business: toNumberOrNull(data.achievement_business),
      self_business_pct: toNumberOrNull(data.self_business_pct),
      team_business_pct: toNumberOrNull(data.team_business_pct),
    };

    if (options?.ratioId !== undefined) {
      payload.ratio_id = options.ratioId;
      payload.is_active =
        options.isActive !== undefined && options.isActive !== null
          ? Number(options.isActive)
          : 1;
    }

    return payload;
  };

  const handleAddRatio = async (data: RatioMasterFormValues) => {
    try {
      const res = await addRatioMasterApi(buildPayload(data));
      if (isMutationSuccess(res)) {
        toast.success(
          res.data?.details || "Business ratio added successfully",
        );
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
    isActive: number = 1,
  ) => {
    try {
      const res = await updateRatioMasterApi(
        buildPayload(data, { ratioId, isActive }),
      );
      if (isMutationSuccess(res)) {
        toast.success(
          res.data?.details || "Business ratio updated successfully",
        );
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

  const deleteRatioApiCall = async (row: RatioMasterRow): Promise<boolean> => {
    try {
      const res = await deleteRatioMasterApi(row.Ratio_Id);
      if (res?.status === 200) {
        toast.success(
          res?.data?.details ||
            res?.data?.message ||
            "Business ratio deleted successfully",
        );
        await loadRatioList();
        return true;
      }
      return false;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete ratio"));
      return false;
    }
  };

  return {
    form,
    handleAddRatio,
    handleUpdateRatio,
    deleteRatioApiCall,
  };
};
