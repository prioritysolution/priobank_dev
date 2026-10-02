"use client";

import getCookieData from "@/src/utils/getCookieData";
import { yupResolver } from "@hookform/resolvers/yup";
import { useCallback, useEffect, useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import * as yup from "yup";
import {
  getActivePolListApi,
  getInstallmentDataApi,
  getOperateBranchApi,
  getPolicyTypeApi,
  policyPlanApi,
  searchMaturityPolApi,
} from "./PolicySearchFormApi";
import {
  setActivePolList,
  setOperateBranch,
  setPagination,
  setPolicyPlan,
  setPolicyType,
} from "./PolicySearchFormReducer";

// "installment" = active policies whose Maturity_Date has not passed yet.
export type PolicySearchMode = "active" | "maturity" | "installment";

// Accepts "yyyy-MM-dd", "yyyy-MM-ddTHH:mm:ss", "dd-MM-yyyy" or "dd/MM/yyyy".
// Builds a local-noon Date so the calendar day never shifts with timezone.
const parseCalendarDate = (value: unknown): Date | null => {
  if (!value || typeof value !== "string") return null;
  const raw = value.trim();
  let m = raw.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3], 12);
  m = raw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1], 12);
  return null;
};

export const isMaturityPassed = (maturityDate: unknown): boolean => {
  const date = parseCalendarDate(maturityDate);
  if (!date) return false;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  return date.getTime() < today.getTime();
};

export const usePolicySearchForm = (searchMode: PolicySearchMode = "active") => {
  const dispatch = useDispatch();
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  const [isDialogSelection, setIsDialogSelection] = useState(false);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (typeof window !== "undefined") {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");

      // Convert to string and provide fallback
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  const formSchema = yup.object({
    dipoliType: yup.string(),
    diPlan: yup.string(),
    diBranch: yup.string(),
    disearch: yup.string(),
    fromDate: yup.string(),
    toDate: yup.string(),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      dipoliType: "",
      diPlan: "",
      diBranch: "",
      disearch: "",
      fromDate: "",
      toDate: "",
    },
  });

  const getPolicyTypeApiCall = useCallback(async () => {
    try {
      const res = await getPolicyTypeApi();
      if (res.status === 200) {
        dispatch(setPolicyType(res.data.details));
      }
    } catch (error) {
      dispatch(setPolicyType([]));
    }
  }, [dispatch]);

  const getOperateBranchApiCall = useCallback(
    async (branch_id: string) => {
      try {
        const res = await getOperateBranchApi(branch_id);
        if (res.status === 200) {
          dispatch(setOperateBranch(res.data.details));
        }
      } catch (error) {
        dispatch(setOperateBranch([]));
      }
    },
    [dispatch],
  );

  const policyPlanApiCall = useCallback(
    async (poltype: string) => {
      try {
        const res = await policyPlanApi(poltype);
        if (res.status === 200) {
          dispatch(setPolicyPlan(res.data.details));
        }
      } catch (error) {
        dispatch(setPolicyPlan([]));
      }
    },
    [dispatch],
  );

  const getActivePolListApiCall = useCallback(
    async (
      branch_id: string,
      search: string,
      from_date: string,
      to_date: string,
      type: string,
      plan: string,
      page_no: string,
    ) => {
      setLoading(true);
      try {
        const res =
          searchMode === "maturity"
            ? await searchMaturityPolApi(
                branch_id,
                type || "0",
                plan || "0",
                search,
                page_no,
                "50",
              )
            : await getActivePolListApi(
                branch_id,
                search,
                from_date,
                to_date,
                type,
                plan,
                page_no,
                searchMode === "installment",
              );

        if (res.status === 200) {
          const rows = Array.isArray(res.data.data) ? res.data.data : [];
          dispatch(
            setActivePolList(
              searchMode === "installment"
                ? rows.filter((row: any) => !isMaturityPassed(row?.Maturity_Date))
                : rows,
            ),
          );
          const requestedPage = parseInt(page_no);

          if (
            res.data.pagination &&
            res.data.pagination.page !== requestedPage
          ) {
            dispatch(
              setPagination({
                ...res.data.pagination,
                page: requestedPage,
              }),
            );
          } else {
            dispatch(setPagination(res.data.pagination || null));
          }
        }
      } catch (error) {
        dispatch(setActivePolList([]));
        dispatch(setPagination(null));
      } finally {
        setLoading(false);
      }
    },
    [dispatch, searchMode],
  );

  const onSubmitgetActivePolListApiCall = useCallback(
    (data: any, currentPage: string = "1") => {
      // console.log("onSubmitgetActivePolListApiCall=", data);

      try {
        getActivePolListApiCall(
          (data.diBranch || orgBranchId?.toString() || "").toString(),
          data.disearch || "",
          data.fromDate || "",
          data.toDate || "",
          data.dipoliType || "",
          data.diPlan || "",
          currentPage || "1",
        );
      } catch (error) {
        console.error("Error in onSubmitgetActivePolListApiCall:", error);
      }
    },
    [getActivePolListApiCall, orgBranchId],
  );

  // const getInstallmentDataApiCall = useCallback(
  //   async (policy: string, fromDialog = false) => {
  //     console.log("getInstallmentDataApiCall", policy, fromDialog);

  //     // Set flag if this is from dialog selection
  //     if (fromDialog) {
  //       setIsDialogSelection(true);
  //     }

  //     try {
  //       const res = await getInstallmentDataApi(policy);
  //       if (res.data.message === "Success") {
  //         const data = res.data.details[0];
  //       } else {
  //         toast.error(res.data.details);
  //       }
  //     } catch (error) {
  //       console.error("Error in getInstallmentDataApiCall:", error);
  //     }
  //   },
  //   [],
  // );

  // // ✅ Memoized API call to prevent unnecessary re-renders
  // const memoizedGetInstallmentDataApiCall = useCallback(
  //   (policy: string) => {
  //     console.log(
  //       "memoizedGetInstallmentDataApiCall called with policy:",
  //       policy,
  //     );
  //     getInstallmentDataApiCall(policy);
  //   },
  //   [getInstallmentDataApiCall],
  // );

  // // ✅ Debounced function
  // const debouncedGetInstallmentData = useMemo(
  //   () =>
  //     debounce((policy: string) => {
  //       console.log(
  //         "debouncedGetInstallmentData triggered with policy:",
  //         policy,
  //       );
  //       memoizedGetInstallmentDataApiCall(policy);
  //     }, 500),
  //   [memoizedGetInstallmentDataApiCall],
  // );

  // // ✅ Watch form value for policy number
  // useEffect(() => {
  //   const subscription = form.watch((value, { name }) => {
  //     // POLICY SEARCH - trigger when poliNo field changes and not from dialog selection
  //     if ((name === "disearch" || name === undefined) && !isDialogSelection) {
  //       const currentPolicy = value.disearch || "";
  //       console.log("Condition met, currentPolicy:", currentPolicy);

  //       if (currentPolicy) {
  //         console.log(
  //           "Calling debouncedGetInstallmentData.fn with:",
  //           currentPolicy,
  //         );
  //         debouncedGetInstallmentData.fn(currentPolicy);
  //         console.log(
  //           "debouncedGetInstallmentData.fn called, waiting 500ms...",
  //         );
  //       } else {
  //         console.log("currentPolicy is empty, not calling API");
  //       }
  //     } else {
  //       console.log("Condition not met:", { name, isDialogSelection });
  //     }
  //     // Reset the flag after handling
  //     if (name === "disearch" && isDialogSelection) {
  //       setIsDialogSelection(false);
  //     }
  //   });

  //   return () => {
  //     subscription.unsubscribe();
  //     debouncedGetInstallmentData.cancel();
  //   };
  // }, [form, isDialogSelection]);

  return {
    form,
    orgBranchId,
    loading,
    getPolicyTypeApiCall,
    getOperateBranchApiCall,
    policyPlanApiCall,
    getActivePolListApiCall,
    onSubmitgetActivePolListApiCall,
    // getInstallmentDataApiCall,
    // memoizedGetInstallmentDataApiCall,
    // debouncedGetInstallmentData,
  };
};
