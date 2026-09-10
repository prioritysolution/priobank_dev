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
import type { SavingsAcListRow } from "./savingsAcListTypes";

const normalizeList = (details: any): SavingsAcListRow[] => {
  const list = Array.isArray(details)
    ? details
    : details && typeof details === "object"
      ? [details]
      : [];

  return list.filter(
    (row: any) =>
      row &&
      typeof row === "object" &&
      (row.Error_No === 0 ||
        row.Error_No === "0" ||
        row.Message === "Success" ||
        row.Account_No != null),
  );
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

        const message = res?.data?.message;
        if (
          res?.status === 200 &&
          (message === "Data Found" || message === "Success")
        ) {
          dispatch(setAccountList(normalizeList(res.data?.details)));
        } else {
          dispatch(setAccountList([]));
          if (typeof res?.data?.details === "string") {
            toast.error(res.data.details);
          }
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
