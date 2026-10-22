"use client";

import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch, useSelector } from "react-redux";
import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  addPerformanceBonusApi,
  deletePerformanceBonusApi,
  getPerformanceBonusListApi,
  getPlanListApi,
  getRankListApi,
  updatePerformanceBonusApi,
} from "./PerformanceBonusApi";
import {
  clearPerformanceBonusData,
  setBonusList,
  setLoading,
  setPagination,
  setPlanOptions,
  setRankOptions,
} from "./PerformanceBonusReducer";
import type {
  PerformanceBonusFormValues,
  PerformanceBonusPagination,
  PerformanceBonusRow,
} from "./performanceBonusTypes";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";

export const DEFAULT_PAGE_SIZE = 50;

const defaultValues: PerformanceBonusFormValues = {
  rank_id: "",
  plan_id: "",
  comm_rate: "",
};

const toNumberOrNull = (value: any) => {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

const normalizeList = (details: any) => {
  const rows = Array.isArray(details)
    ? details
    : details && typeof details === "object"
      ? [details]
      : [];

  return rows.map((row: any) => ({
    ...row,
    Id: row.Id ?? row.id ?? row.Bonus_Id ?? row.bonus_id,
    Rank_Id: row.Rank_Id ?? row.rank_id,
    Rank_Name: row.Rank_Name ?? row.rank_name ?? row.Name ?? "",
    Plan_Id: row.Plan_Id ?? row.plan_id,
    Plan_Name: row.Plan_Name ?? row.plan_name ?? "",
    Comm_Rate: row.Comm_Rate ?? row.comm_rate,
    Is_Active:
      row.Is_Active !== undefined && row.Is_Active !== null
        ? Number(row.Is_Active)
        : 1,
    Created_By: row.Created_By ?? row.created_by,
    Created_On: row.Created_On ?? row.created_on ?? null,
  }));
};

const normalizeRankOptions = (details: any) => {
  const rows = Array.isArray(details) ? details : [];
  return rows.map((row: any) => ({
    ...row,
    Rank_Id: row.Rank_Id ?? row.rank_id ?? row.Id ?? row.id,
    Name: row.Name ?? row.Rank_Name ?? row.rank_name ?? "",
  }));
};

const normalizePlanOptions = (details: any) => {
  const rows = Array.isArray(details) ? details : [];
  return rows
    .map((row: any) => ({
      ...row,
      Plan_Id: row.Plan_Id ?? row.plan_id ?? row.Id ?? row.id,
      Plan_Name: row.Plan_Name ?? row.plan_name ?? row.Name ?? "",
      Is_Active:
        row.Is_Active !== undefined && row.Is_Active !== null
          ? Number(row.Is_Active)
          : 1,
    }))
    .filter((row) => Number(row.Is_Active) === 1);
};

const normalizePagination = (raw: any): PerformanceBonusPagination | null => {
  if (!raw || typeof raw !== "object") return null;
  const total = Number(raw.total ?? 0);
  const page = Number(raw.page ?? 1);
  const page_size = Number(raw.page_size ?? DEFAULT_PAGE_SIZE);
  const total_pages = Number(
    raw.total_pages ?? Math.max(1, Math.ceil(total / (page_size || 1))),
  );
  return {
    total: Number.isNaN(total) ? 0 : total,
    page: Number.isNaN(page) || page < 1 ? 1 : page,
    page_size: Number.isNaN(page_size) || page_size < 1 ? DEFAULT_PAGE_SIZE : page_size,
    total_pages: Number.isNaN(total_pages) || total_pages < 1 ? 1 : total_pages,
    has_next: Boolean(raw.has_next ?? page < total_pages),
    has_prev: Boolean(raw.has_prev ?? page > 1),
  };
};

const isListSuccess = (res: any) => {
  const msg = String(res?.data?.message || "").toLowerCase();
  return (
    res?.status === 200 &&
    (msg === "data found" ||
      msg === "success" ||
      Array.isArray(res?.data?.details) ||
      Array.isArray(res?.data?.Data) ||
      Array.isArray(res?.data?.data))
  );
};

const isMutationSuccess = (res: any) => {
  const msg = String(res?.data?.message || "").toLowerCase();
  return res?.status === 200 && msg === "success";
};

const getListDetails = (res: any) =>
  res?.data?.details ?? res?.data?.Data ?? res?.data?.data ?? [];

export const usePerformanceBonusHook = () => {
  const dispatch = useDispatch();
  const pagination = useSelector(
    (state: any) => state.performanceBonusSlice?.pagination,
  ) as PerformanceBonusPagination | null;

  const [page, setPage] = useState(1);
  const pageSizeRef = useRef(DEFAULT_PAGE_SIZE);
  const pageRef = useRef(1);

  const formSchema = yup.object({
    rank_id: yup.string().required("Rank is required"),
    plan_id: yup.string().required("Plan is required"),
    comm_rate: yup
      .string()
      .required("Commission rate is required")
      .test("gte-0", "Commission rate must be greater than or equal to 0", (v) => {
        const n = Number(v);
        return !Number.isNaN(n) && n >= 0;
      }),
  });

  const form = useForm<PerformanceBonusFormValues>({
    resolver: yupResolver(formSchema) as any,
    defaultValues,
  });

  const loadBonusList = useCallback(
    async (pageNo: number = 1, pageSize: number = pageSizeRef.current) => {
      try {
        dispatch(setLoading(true));
        const res = await getPerformanceBonusListApi({
          page_no: pageNo,
          page_size: pageSize,
        });
        if (isListSuccess(res)) {
          dispatch(setBonusList(normalizeList(getListDetails(res))));
          const nextPagination = normalizePagination(res?.data?.pagination);
          dispatch(setPagination(nextPagination));
          if (nextPagination?.page_size) {
            pageSizeRef.current = nextPagination.page_size;
          }
        } else {
          dispatch(setBonusList([]));
          dispatch(setPagination(null));
        }
      } catch (error: any) {
        dispatch(setBonusList([]));
        dispatch(setPagination(null));
        toast.error(
          error?.response?.data?.details ||
            error?.response?.data?.message ||
            "Failed to load performance bonus",
        );
      } finally {
        dispatch(setLoading(false));
      }
    },
    [dispatch],
  );

  const loadRankOptions = useCallback(async () => {
    try {
      const res = await getRankListApi();
      if (res?.status === 200) {
        dispatch(setRankOptions(normalizeRankOptions(getListDetails(res))));
      } else {
        dispatch(setRankOptions([]));
      }
    } catch {
      dispatch(setRankOptions([]));
    }
  }, [dispatch]);

  const loadPlanOptions = useCallback(async () => {
    try {
      const res = await getPlanListApi();
      if (res?.status === 200) {
        dispatch(setPlanOptions(normalizePlanOptions(getListDetails(res))));
      } else {
        dispatch(setPlanOptions([]));
      }
    } catch {
      dispatch(setPlanOptions([]));
    }
  }, [dispatch]);

  useEffect(() => {
    loadRankOptions();
    loadPlanOptions();
    return () => {
      dispatch(clearPerformanceBonusData());
    };
  }, [dispatch, loadRankOptions, loadPlanOptions]);

  useEffect(() => {
    pageRef.current = page;
    loadBonusList(page, pageSizeRef.current);
  }, [page, loadBonusList]);

  const handlePageChange = (nextPage: number) => {
    const totalPages = Math.max(1, Number(pagination?.total_pages) || 1);
    const safePage = Math.min(Math.max(1, Number(nextPage) || 1), totalPages);
    if (safePage === pageRef.current) return;
    pageRef.current = safePage;
    setPage(safePage);
  };

  /** Payload matches table: Rank_Id, Plan_Id, Comm_Rate */
  const buildPayload = (
    data: PerformanceBonusFormValues,
    options?: { id?: number; isActive?: number },
  ) => {
    const payload: Record<string, any> = {
      rank_id: toNumberOrNull(data.rank_id),
      plan_id: toNumberOrNull(data.plan_id),
      comm_rate: toNumberOrNull(data.comm_rate),
    };

    if (options?.id !== undefined) {
      payload.id = options.id;
      payload.is_active =
        options.isActive !== undefined && options.isActive !== null
          ? Number(options.isActive)
          : 1;
    }

    return payload;
  };

  const handleAddBonus = async (data: PerformanceBonusFormValues) => {
    try {
      const res = await addPerformanceBonusApi(buildPayload(data));
      if (isMutationSuccess(res)) {
        toast.success(
          res.data?.details || "Performance bonus added successfully",
        );
        await loadBonusList(pageRef.current, pageSizeRef.current);
        return true;
      }

      toast.error(res?.data?.details || res?.data?.message || "Add failed");
      return false;
    } catch (error: any) {
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to add performance bonus",
      );
      return false;
    }
  };

  const handleUpdateBonus = async (
    data: PerformanceBonusFormValues,
    id: number,
    isActive: number = 1,
  ) => {
    try {
      const res = await updatePerformanceBonusApi(
        buildPayload(data, { id, isActive }),
      );
      if (isMutationSuccess(res)) {
        toast.success(
          res.data?.details || "Performance bonus updated successfully",
        );
        await loadBonusList(pageRef.current, pageSizeRef.current);
        return true;
      }

      toast.error(res?.data?.details || res?.data?.message || "Update failed");
      return false;
    } catch (error: any) {
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to update performance bonus",
      );
      return false;
    }
  };

  const deleteBonusApiCall = async (
    row: PerformanceBonusRow,
  ): Promise<boolean> => {
    try {
      const res = await deletePerformanceBonusApi(row.Id);
      if (res?.status === 200) {
        toast.success(
          res?.data?.details ||
            res?.data?.message ||
            "Performance bonus deleted successfully",
        );
        await loadBonusList(pageRef.current, pageSizeRef.current);
        return true;
      }
      return false;
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Failed to delete performance bonus"),
      );
      return false;
    }
  };

  return {
    form,
    page,
    handlePageChange,
    handleAddBonus,
    handleUpdateBonus,
    deleteBonusApiCall,
  };
};
