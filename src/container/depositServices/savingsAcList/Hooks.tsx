"use client";

import { useDispatch } from "react-redux";
import { useEffect } from "react";
import toast from "react-hot-toast";
import { getSavingsAcListApi } from "./SavingsAcListApi";
import {
  clearSavingsAcListData,
  setAccountList,
  setLoading,
} from "./SavingsAcListReducer";

const normalizeList = (details: any) => {
  if (Array.isArray(details)) return details;
  if (details && typeof details === "object") return [details];
  return [];
};

export const useSavingsAcListHook = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        dispatch(setLoading(true));
        const res = await getSavingsAcListApi();
        if (cancelled) return;

        if (res?.status === 200) {
          dispatch(setAccountList(normalizeList(res.data?.details)));
        } else {
          dispatch(setAccountList([]));
        }
      } catch (error: any) {
        if (cancelled) return;
        dispatch(setAccountList([]));
        toast.error(
          error?.response?.data?.details ||
            error?.response?.data?.message ||
            "Failed to load savings accounts",
        );
      } finally {
        if (!cancelled) dispatch(setLoading(false));
      }
    };

    load();

    return () => {
      cancelled = true;
      dispatch(clearSavingsAcListData());
    };
  }, [dispatch]);
};
