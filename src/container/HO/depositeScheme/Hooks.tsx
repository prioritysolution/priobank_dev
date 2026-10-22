"use client";

import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch } from "react-redux";
import { useCallback, useEffect } from "react";
import toast from "react-hot-toast";
import {
  addDepositeSchemeApi,
  deleteDepositeSchemeApi,
  getDepositeSchemeListApi,
  updateDepositeSchemeApi,
} from "./depositeSchemeApi";
import {
  clearDepositeSchemeData,
  setLoading,
  setSchemeList,
} from "./depositeSchemeReducer";
import type {
  DepositeSchemeFormValues,
  DepositeSchemeRow,
} from "./depositeSchemeTypes";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";

const defaultValues: DepositeSchemeFormValues = {
  prod_name: "",
  short_name: "",
  roi: "",
  min_amount: "",
  prod_gl: "",
  is_active: "1",
};

const toNumberOrNull = (value: any) => {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

export const useDepositeSchemeHook = () => {
  const dispatch = useDispatch();

  const formSchema = yup.object({
    prod_name: yup.string().required("Product name is required"),
    short_name: yup.string().required("Short name is required"),
    roi: yup.string().required("RoI is required"),
    min_amount: yup.string().required("Min amount is required"),
    prod_gl: yup.string().nullable(),
    is_active: yup.string().required("Status is required"),
  });

  const form = useForm<DepositeSchemeFormValues>({
    resolver: yupResolver(formSchema) as any,
    defaultValues,
  });

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        dispatch(setLoading(true));
        const res = await getDepositeSchemeListApi();
        if (cancelled) return;
        if (res?.status === 200) {
          dispatch(setSchemeList(res.data?.details || []));
        } else {
          dispatch(setSchemeList([]));
        }
      } catch (error: any) {
        if (cancelled) return;
        dispatch(setSchemeList([]));
        toast.error(
          error?.response?.data?.details ||
            error?.response?.data?.message ||
            "Failed to load deposit schemes",
        );
      } finally {
        if (!cancelled) dispatch(setLoading(false));
      }
    };

    load();

    return () => {
      cancelled = true;
      dispatch(clearDepositeSchemeData());
    };
  }, [dispatch]);

  const loadSchemeList = useCallback(async () => {
    try {
      dispatch(setLoading(true));
      const res = await getDepositeSchemeListApi();
      if (res?.status === 200) {
        dispatch(setSchemeList(res.data?.details || []));
      } else {
        dispatch(setSchemeList([]));
      }
    } catch (error: any) {
      dispatch(setSchemeList([]));
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to load deposit schemes",
      );
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const handleAddScheme = async (data: DepositeSchemeFormValues) => {
    try {
      const payload = {
        prod_name: data.prod_name.trim(),
        short_name: data.short_name.trim(),
        roi: toNumberOrNull(data.roi),
        min_amount: toNumberOrNull(data.min_amount),
        prod_gl: data.prod_gl?.trim() ? data.prod_gl.trim() : null,
        is_active: toNumberOrNull(data.is_active) ?? 1,
      };

      const res = await addDepositeSchemeApi(payload);
      if (res?.status === 200) {
        toast.success(res.data?.details || "Deposit scheme added successfully");
        await loadSchemeList();
        return true;
      }

      toast.error(res?.data?.details || res?.data?.message || "Add failed");
      return false;
    } catch (error: any) {
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to add deposit scheme",
      );
      return false;
    }
  };

  const handleUpdateScheme = async (
    data: DepositeSchemeFormValues,
    productId: number,
  ) => {
    try {
      const payload = {
        product_id: productId,
        prod_name: data.prod_name.trim(),
        short_name: data.short_name.trim(),
        roi: toNumberOrNull(data.roi),
        min_amount: toNumberOrNull(data.min_amount),
        is_active: toNumberOrNull(data.is_active) ?? 1,
      };

      const res = await updateDepositeSchemeApi(payload);
      if (res?.status === 200) {
        toast.success(
          res.data?.details || "Deposit scheme updated successfully",
        );
        await loadSchemeList();
        return true;
      }

      toast.error(res?.data?.details || res?.data?.message || "Update failed");
      return false;
    } catch (error: any) {
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to update deposit scheme",
      );
      return false;
    }
  };

  const deleteSchemeApiCall = async (
    row: DepositeSchemeRow,
  ): Promise<boolean> => {
    try {
      const res = await deleteDepositeSchemeApi(row.Product_Id);
      if (res?.status === 200) {
        toast.success(
          res?.data?.details ||
            res?.data?.message ||
            "Deposit scheme deleted successfully",
        );
        await loadSchemeList();
        return true;
      }
      return false;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete deposit scheme"));
      return false;
    }
  };

  return {
    form,
    loadSchemeList,
    handleAddScheme,
    handleUpdateScheme,
    deleteSchemeApiCall,
  };
};
