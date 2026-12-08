"use client";

import { useDispatch, useSelector } from "react-redux";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { format } from "date-fns";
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
import type {
  SavingsAcListFilterValues,
  SavingsAcListRow,
  SavingsAcProductOption,
} from "./savingsAcListTypes";

export const SAVINGS_AC_HOLDER_TYPES = [
  { Id: "single", Option_Value: "Single Holder" },
  { Id: "joint", Option_Value: "Joint Holder" },
];

const defaultFilters: SavingsAcListFilterValues = {
  search: "",
  productId: "",
  holderType: "",
  fromDate: null,
  toDate: null,
};

const ymd = (value: Date | null) => (value ? format(value, "yyyy-MM-dd") : "");

/** Open_Date may arrive as "yyyy-MM-dd[ HH:mm:ss]", ISO, or "dd-MM-yyyy" / "dd/MM/yyyy". */
const openDateYmd = (value?: string | null) => {
  const raw = String(value || "").trim().split(/[ T]/)[0];
  let m = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = raw.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  return "";
};

const hasFilters = (filters: SavingsAcListFilterValues) =>
  !!(
    filters.search.trim() ||
    filters.productId !== "" ||
    filters.holderType ||
    filters.fromDate ||
    filters.toDate
  );

const matchesFilters = (
  row: SavingsAcListRow,
  filters: SavingsAcListFilterValues,
) => {
  const q = filters.search.trim().toLowerCase();
  if (q) {
    const haystack = [
      row.Account_No,
      row.Ref_AcNo,
      row.Member_Code,
      row.Member_Name,
      row.Member_Code_Name,
      row.Joint_Member_Code,
      row.Joint_Member_Name,
    ]
      .filter((v) => v != null)
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(q)) return false;
  }

  if (
    filters.productId !== "" &&
    String(row.Product_Id ?? row.Prod_Name ?? row.Short_Name) !==
      String(filters.productId)
  ) {
    return false;
  }

  const isJoint = !!(row.Joint_Member_Id || row.Joint_Member_Code);
  if (filters.holderType === "joint" && !isJoint) return false;
  if (filters.holderType === "single" && isJoint) return false;

  if (filters.fromDate || filters.toDate) {
    const opened = openDateYmd(row.Open_Date);
    if (!opened) return false;
    if (filters.fromDate && opened < ymd(filters.fromDate)) return false;
    if (filters.toDate && opened > ymd(filters.toDate)) return false;
  }

  return true;
};

const filterSchema: yup.ObjectSchema<SavingsAcListFilterValues> = yup.object({
  search: yup.string().default(""),
  productId: yup.mixed<string | number>().default(""),
  holderType: yup
    .mixed<SavingsAcListFilterValues["holderType"]>()
    .oneOf(["", "single", "joint"])
    .default(""),
  fromDate: yup.date().nullable().default(null),
  toDate: yup
    .date()
    .nullable()
    .default(null)
    .test(
      "afterFrom",
      "To Date cannot be before From Date",
      (toDate, ctx) =>
        !toDate ||
        !ctx.parent.fromDate ||
        ymd(toDate) >= ymd(ctx.parent.fromDate),
    ),
});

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
  const router = useRouter();
  const accountList: SavingsAcListRow[] = useSelector(
    (state: any) => state.savingsAcListSlice?.accountList || [],
  );

  const filterForm = useForm<SavingsAcListFilterValues>({
    resolver: yupResolver(filterSchema),
    defaultValues: defaultFilters,
  });
  const [appliedFilters, setAppliedFilters] =
    useState<SavingsAcListFilterValues>(defaultFilters);
  const isFiltered = hasFilters(appliedFilters);

  const productOptions = useMemo<SavingsAcProductOption[]>(() => {
    const seen = new Map<string, SavingsAcProductOption>();
    accountList.forEach((row) => {
      const id = row.Product_Id ?? row.Prod_Name ?? row.Short_Name;
      const label = row.Prod_Name || row.Short_Name;
      if (id == null || !label || seen.has(String(id))) return;
      seen.set(String(id), { Id: id, Option_Value: label });
    });
    return Array.from(seen.values());
  }, [accountList]);

  const filteredList = useMemo(
    () =>
      isFiltered
        ? accountList.filter((row) => matchesFilters(row, appliedFilters))
        : accountList,
    [accountList, appliedFilters, isFiltered],
  );

  const onFilterSearch = (values: SavingsAcListFilterValues) => {
    setAppliedFilters({ ...defaultFilters, ...values });
  };

  const onFilterReset = () => {
    filterForm.reset(defaultFilters);
    setAppliedFilters(defaultFilters);
  };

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

  const openEditPage = (row: SavingsAcListRow) => {
    if (row.Account_Id == null) {
      toast.error("Account id not found");
      return;
    }
    router.push(
      `/depositServices/openSavingsAc?accountId=${encodeURIComponent(String(row.Account_Id))}`,
    );
  };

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

  return {
    deleteSavingsAccountApiCall,
    openEditPage,
    filterForm,
    filteredList,
    totalCount: accountList.length,
    productOptions,
    isFiltered,
    onFilterSearch,
    onFilterReset,
  };
};
