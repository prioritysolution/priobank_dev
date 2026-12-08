"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch, useSelector } from "react-redux";
import { format, subMonths } from "date-fns";
import toast from "react-hot-toast";

import getCookieData from "@/src/utils/getCookieData";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";
import {
  getSelfBusinessAmount,
  getTeamBusinessAmount,
  getTotalBusinessAmount,
} from "@/src/components/collectors/achievementDetails/utils";
import {
  getOperateBranchApi,
  getPayoutYearsApi,
} from "@/src/container/HO/collectorPayout/CollectorPayoutApi";
import {
  generateAchievementCommissionApi,
  getEligiblePayoutListApi,
} from "./EligiblePayoutApi";
import {
  clearEligiblePayoutRows,
  setEligibleOperateBranch,
  setEligiblePayoutRows,
  setEligiblePayoutYears,
} from "./EligiblePayoutReducer";
import {
  EligiblePayoutFilterValues,
  EligiblePayoutRow,
  GenerateCommissionFormValues,
} from "./eligiblePayoutTypes";

const MAX_LEG_LIMIT = 60;

const toNum = (value: any) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

const pickList = (res: any) => {
  const list =
    res?.data?.details ?? res?.data?.data ?? res?.data?.Data ?? res?.data;
  return Array.isArray(list) ? list : [];
};

const toNumOrNull = (value: any) =>
  value === undefined || value === null || value === "" ? null : toNum(value);

/**
 * Same 60-40 inputs as Achievement Details (`overview` of
 * FinancialReporting/AchievementDetails), evaluated per agent.
 */
const evaluateSixtyForty = (raw: any, teamBusiness: number, totalBusiness: number) => {
  const groupVolume = toNum(raw?.Total_Group_Volume ?? totalBusiness);
  const maxLegVolume = toNumOrNull(raw?.Max_Leg_Volume);

  let maxLegPercentage = toNumOrNull(raw?.Max_Leg_Percentage);
  if (maxLegPercentage === null && maxLegVolume !== null && groupVolume > 0) {
    maxLegPercentage = +((maxLegVolume / groupVolume) * 100).toFixed(2);
  }
  const otherLegsPercentage = toNumOrNull(raw?.Other_Legs_Percentage);

  let failure = "";
  if (teamBusiness <= 0 && !(maxLegVolume && maxLegVolume > 0)) {
    failure = "No team business, so the 60-40 rule is not met";
  } else if (maxLegPercentage === null) {
    failure = "60-40 leg data not available";
  } else if (maxLegPercentage > MAX_LEG_LIMIT) {
    failure = `Max leg ${maxLegPercentage.toFixed(2)}% exceeds ${MAX_LEG_LIMIT}%`;
  }

  return {
    groupVolume,
    maxLegVolume,
    maxLegPercentage,
    otherLegsPercentage,
    failure,
  };
};

const normalizeRow = (raw: any, index: number): EligiblePayoutRow => {
  const selfBusiness = toNum(getSelfBusinessAmount(raw));
  const teamBusiness = toNum(getTeamBusinessAmount(raw));
  const totalBusiness = toNum(getTotalBusinessAmount(raw));
  const commRate = toNum(raw?.Comm_Rate ?? raw?.Commission_Rate);
  const rawCommission = raw?.Commission_Amount ?? raw?.Comm_Amount;
  const commissionAmount =
    rawCommission !== undefined && rawCommission !== null
      ? toNum(rawCommission)
      : +((totalBusiness * commRate) / 100).toFixed(2);

  const legs = evaluateSixtyForty(raw, teamBusiness, totalBusiness);

  const payId = String(raw?.Pay_Id ?? raw?.Comm_Id ?? "");
  const isGenerated = Number(raw?.Is_Generated) === 1 || payId !== "";
  const backendEligible = Number(raw?.Is_Eligible) === 1;
  const isEligible = backendEligible && !legs.failure;

  let reason = String(raw?.Reason ?? raw?.Remarks ?? "").trim();
  if (!isEligible && !isGenerated) {
    reason = legs.failure || reason || "Business target not achieved";
  }

  const agentId = String(raw?.Agent_Id ?? raw?.Assoc_Id ?? "");
  const agentCode = String(raw?.Agent_Code ?? "");

  return {
    key: agentId || agentCode || String(index),
    agentId,
    agentCode,
    name: String(raw?.Name ?? raw?.Agent_Name ?? ""),
    rankName: String(raw?.Rank_Name ?? raw?.Agent_Rank ?? ""),
    selfBusiness,
    teamBusiness,
    totalBusiness,
    groupVolume: legs.groupVolume,
    maxLegVolume: legs.maxLegVolume,
    maxLegPercentage: legs.maxLegPercentage,
    otherLegsPercentage: legs.otherLegsPercentage,
    commRate,
    commissionAmount,
    status: isGenerated ? "generated" : isEligible ? "eligible" : "not_eligible",
    reason,
    payId,
  };
};

export const isSelectablePayoutRow = (row: EligiblePayoutRow) =>
  row.status === "eligible" && row.commissionAmount > 0;

const previousMonth = subMonths(new Date(), 1);

const filterDefaults: EligiblePayoutFilterValues = {
  branchId: "",
  forMonth: previousMonth.getMonth() + 1,
  forYear: previousMonth.getFullYear(),
  search: "",
};

const filterSchema = yup.object({
  branchId: yup.string().default(""),
  forMonth: yup
    .mixed<string | number>()
    .test("required", "Month is required", (v) => !!v),
  forYear: yup
    .mixed<string | number>()
    .test("required", "Year is required", (v) => !!v),
  search: yup.string().default(""),
});

const generateSchema = yup.object({
  transDate: yup
    .date()
    .typeError("Please select a valid date")
    .required("Posting date is required"),
  remarks: yup.string().trim().max(200, "Maximum 200 characters").default(""),
});

export const useEligiblePayoutList = () => {
  const dispatch = useDispatch();
  const rows: EligiblePayoutRow[] = useSelector(
    (state: any) => state.eligiblePayoutSlice?.rows ?? [],
  );

  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [period, setPeriod] = useState<{ month: number; year: number } | null>(
    null,
  );
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    setOrgBranchId(getCookieData<number | null>("PrioBankBranchId"));
  }, []);

  const filterForm = useForm<EligiblePayoutFilterValues>({
    resolver: yupResolver(filterSchema) as any,
    defaultValues: filterDefaults,
  });

  const generateForm = useForm<GenerateCommissionFormValues>({
    resolver: yupResolver(generateSchema) as any,
    defaultValues: { transDate: new Date(), remarks: "" },
  });

  const loadMasters = useCallback(
    async (branchId: string) => {
      try {
        const res = await getOperateBranchApi(branchId);
        dispatch(setEligibleOperateBranch(pickList(res)));
      } catch {
        dispatch(setEligibleOperateBranch([]));
      }

      const currentYear = new Date().getFullYear();
      const fallback = Array.from({ length: 5 }, (_, i) => currentYear - i);
      try {
        const res = await getPayoutYearsApi();
        const years = pickList(res)
          .map((item: any) =>
            Number(typeof item === "object" ? item?.For_Year : item),
          )
          .filter((y: number) => Number.isInteger(y) && y > 0);
        dispatch(setEligiblePayoutYears(years.length ? years : fallback));
      } catch {
        dispatch(setEligiblePayoutYears(fallback));
      }
    },
    [dispatch],
  );

  const fetchList = useCallback(
    async (values: EligiblePayoutFilterValues) => {
      if (!orgBranchId) return;
      setLoading(true);
      setSelectedKeys([]);
      try {
        const res = await getEligiblePayoutListApi(
          String(values.branchId || orgBranchId),
          String(values.forMonth),
          String(values.forYear),
          values.search || "",
        );
        const list = res?.status === 200 ? pickList(res) : [];
        dispatch(setEligiblePayoutRows(list.map(normalizeRow)));
        setPeriod({
          month: Number(values.forMonth),
          year: Number(values.forYear),
        });
      } catch (error) {
        dispatch(clearEligiblePayoutRows());
        toast.error(getApiErrorMessage(error, "Failed to load eligible list"));
      } finally {
        setHasSearched(true);
        setLoading(false);
      }
    },
    [dispatch, orgBranchId],
  );

  const onSearch = (values: EligiblePayoutFilterValues) => fetchList(values);

  const resetFilters = () => {
    filterForm.reset(filterDefaults);
    dispatch(clearEligiblePayoutRows());
    setSelectedKeys([]);
    setPeriod(null);
    setHasSearched(false);
  };

  const selectableKeys = useMemo(
    () => rows.filter(isSelectablePayoutRow).map((r) => r.key),
    [rows],
  );

  const toggleRow = (key: string) => {
    if (!selectableKeys.includes(key)) return;
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const toggleAll = (keys: string[], checked: boolean) => {
    const allowed = keys.filter((k) => selectableKeys.includes(k));
    setSelectedKeys((prev) =>
      checked
        ? Array.from(new Set([...prev, ...allowed]))
        : prev.filter((k) => !allowed.includes(k)),
    );
  };

  const selectedRows = useMemo(
    () => rows.filter((r) => selectedKeys.includes(r.key)),
    [rows, selectedKeys],
  );

  const openConfirm = () => {
    if (!selectedRows.length) {
      toast.error("Select at least one eligible agent");
      return;
    }
    generateForm.reset({ transDate: new Date(), remarks: "" });
    setConfirmOpen(true);
  };

  const confirmGenerate = async (values: GenerateCommissionFormValues) => {
    if (!period || !orgBranchId || !selectedRows.length) return;
    setGenerating(true);
    try {
      const filters = filterForm.getValues();
      const payload = {
        branch_id: String(filters.branchId || orgBranchId),
        for_month: period.month,
        for_year: period.year,
        trans_date: format(values.transDate, "yyyy-MM-dd"),
        remarks: values.remarks?.trim() || "",
        agents: selectedRows.map((r) => ({
          agent_id: r.agentId,
          agent_code: r.agentCode,
          business_amount: r.totalBusiness,
          comm_rate: r.commRate,
          commission_amount: r.commissionAmount,
        })),
      };

      const res = await generateAchievementCommissionApi(payload);
      if (res?.status === 200 && res?.data?.status !== false) {
        toast.success(
          res?.data?.details ||
            res?.data?.message ||
            "Commission generated successfully",
        );
        setConfirmOpen(false);
        await fetchList({
          ...filters,
          forMonth: period.month,
          forYear: period.year,
        });
      } else {
        toast.error(
          res?.data?.details ||
            res?.data?.message ||
            "Failed to generate commission",
        );
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to generate commission"));
    } finally {
      setGenerating(false);
    }
  };

  return {
    filterForm,
    generateForm,
    orgBranchId,
    loadMasters,
    onSearch,
    resetFilters,
    rows,
    loading,
    hasSearched,
    period,
    selectedKeys,
    selectableKeys,
    selectedRows,
    toggleRow,
    toggleAll,
    clearSelection: () => setSelectedKeys([]),
    confirmOpen,
    openConfirm,
    closeConfirm: () => !generating && setConfirmOpen(false),
    confirmGenerate,
    generating,
  };
};

export type EligiblePayoutListState = ReturnType<typeof useEligiblePayoutList>;
