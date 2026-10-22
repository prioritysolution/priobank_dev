"use client";

import { useDispatch } from "react-redux";
import { useCallback, useEffect } from "react";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";
import {
  deleteSavingsAccountApi,
  getSavingsAcListApi,
} from "./SavingsAcListApi";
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

  const loadAccountList = useCallback(
    async (isCancelled: () => boolean = () => false) => {
      try {
        dispatch(setLoading(true));
        const res = await getSavingsAcListApi();
        if (isCancelled()) return;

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
        if (isCancelled()) return;
        dispatch(setAccountList([]));
        toast.error(
          error?.response?.data?.details ||
            error?.response?.data?.message ||
            "Failed to load savings accounts",
        );
      } finally {
        if (!isCancelled()) dispatch(setLoading(false));
      }
    },
    [dispatch],
  );

  useEffect(() => {
    let cancelled = false;

    loadAccountList(() => cancelled);

    return () => {
      cancelled = true;
      dispatch(clearSavingsAcListData());
    };
  }, [dispatch, loadAccountList]);

  const deleteSavingsAccountApiCall = async (
    row: SavingsAcListRow,
  ): Promise<boolean> => {
    if (row.Account_Id == null) {
      toast.error("Account id not found");
      return false;
    }
    try {
      const res = await deleteSavingsAccountApi(row.Account_Id);
      if (res?.status === 200) {
        toast.success(res?.data?.message || "Account deleted successfully");
        loadAccountList();
        return true;
      }
      return false;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete account"));
      return false;
    }
  };

  return { deleteSavingsAccountApiCall };
};
