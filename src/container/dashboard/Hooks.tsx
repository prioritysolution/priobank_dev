"use client";

import { useCallback, useEffect, useState } from "react";
import { getDashboardItemApi } from "./DashboardApi";
import getCookieData from "@/src/utils/getCookieData";
import { useDispatch } from "react-redux";
import {
  setDashboardData,
  setReceiptHistory,
  setReceiptSummary,
} from "./DashboardReducer";
import { receiptPaymentApi } from "@/src/container/accountingReports/receiptPayment/ReceiptPaymentApi";

const toYmd = (date: Date | string) => {
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) {
    return new Date().toISOString().split("T")[0];
  }
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const todayYmd = () => toYmd(new Date());

export const useDashboard = () => {
  const dispatch = useDispatch();
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  const [filterDate, setFilterDate] = useState<string>(todayYmd());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== undefined) {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  const getDashboardItemApiCall = useCallback(
    async (dateOverride?: string) => {
      if (!orgBranchId) {
        console.warn("Branch ID not available");
        return null;
      }

      const formattedDate = toYmd(dateOverride || filterDate || todayYmd());

      try {
        setLoading(true);
        const res = await getDashboardItemApi(
          orgBranchId.toString(),
          formattedDate,
        );
        const details = res.data.details;
        dispatch(setDashboardData(details));

        // Prefer receipt history from dashboard payload when present
        const row = Array.isArray(details) ? details[0] : null;
        const embeddedHistory =
          row?.Rec_Hist ||
          row?.Receipt_Hist ||
          row?.Receipt_Data ||
          row?.Trans_Hist ||
          row?.Rec_List ||
          null;

        if (Array.isArray(embeddedHistory) && embeddedHistory.length > 0) {
          dispatch(setReceiptHistory(embeddedHistory));
          dispatch(setReceiptSummary(null));
          return;
        }

        // Fallback: Receipt & Payment register for selected date
        try {
          const rp = await receiptPaymentApi(
            orgBranchId.toString(),
            formattedDate,
          );
          if (rp?.status === 200) {
            dispatch(setReceiptHistory(rp?.data?.data?.details || []));
            dispatch(setReceiptSummary(rp?.data?.data?.summary || null));
          } else {
            dispatch(setReceiptHistory([]));
            dispatch(setReceiptSummary(null));
          }
        } catch {
          dispatch(setReceiptHistory([]));
          dispatch(setReceiptSummary(null));
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        dispatch(setDashboardData([]));
        dispatch(setReceiptHistory([]));
        dispatch(setReceiptSummary(null));
      } finally {
        setLoading(false);
      }
    },
    [dispatch, filterDate, orgBranchId],
  );

  const handleFilterDateChange = useCallback(
    (nextDate: string) => {
      const ymd = toYmd(nextDate || todayYmd());
      setFilterDate(ymd);
      if (orgBranchId) {
        getDashboardItemApiCall(ymd);
      }
    },
    [getDashboardItemApiCall, orgBranchId],
  );

  return {
    getDashboardItemApiCall,
    orgBranchId,
    filterDate,
    setFilterDate: handleFilterDateChange,
    loading,
  };
};
