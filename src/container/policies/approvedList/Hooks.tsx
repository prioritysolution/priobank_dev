// "use client";

// import { yupResolver } from "@hookform/resolvers/yup";
// import { useForm } from "react-hook-form";
// import * as yup from "yup";

// import getCookieData from "@/src/utils/getCookieData";
// import { useCallback, useEffect, useState } from "react";
// import {
//   genPolicyReceiptApi,
//   getActivePolListApi,
//   getActivepolTypeApi,
// } from "./ApprovedListApi";
// import { useDispatch } from "react-redux";
// import {
//   setActivePolList,
//   setActivepolType,
//   setPendingListPagination,
//   setPolicyPlan,
//   setPolicyReceipt,
// } from "./ApprovedListReducer";
// import { format } from "date-fns";
// import { policyPlanApi } from "../newPolicy/NewPolicyApi";
// import { useSearchParams } from "next/navigation";

// export const useApprovedList = () => {
//   const dispatch = useDispatch();
//   const [loading, setLoading] = useState(false);
//   const [orgBranchId, setOrgBranchId] = useState<number | null>(null);

//   // to get type list 
//   const searchParams = useSearchParams();
//   const defaultTypeId = searchParams.get("typeId") || "";

//   useEffect(() => {
//     if (typeof window !== undefined) {
//       const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");
//       console.log("Hooks.tsx - cookieBranchId:", cookieBranchId);

//       // Convert to string and provide fallback
//       setOrgBranchId(cookieBranchId);
//     }
//   }, []);

//   const formSchema = yup.object({
//     formDate: yup.string(),
//     toDate: yup.string(),
//     typeId: yup.string(),
//     plan: yup.string(),
//     branchId: yup.string(),
//     search: yup.string(),
//   });

//   const form = useForm({
//     resolver: yupResolver(formSchema),
//     defaultValues: {
//       formDate: "",
//       toDate: "",
//       typeId: defaultTypeId,
//       plan: "",
//       branchId: "",
//       search: "",
//     },
//   });

//   const policyPlanApiCall = useCallback(
//     async (poltype: string) => {
//       try {
//         const res = await policyPlanApi(poltype);
//         if (res.status === 200) {
//           dispatch(setPolicyPlan(res.data.details));
//         }
//       } catch (error) {
//         dispatch(setPolicyPlan([]));
//       }
//     },
//     [dispatch],
//   );

//   const getActivepolTypeApiCall = useCallback(async () => {
//     try {
//       const res = await getActivepolTypeApi();
//       if (res.status === 200) {
//         dispatch(setActivepolType(res.data.details));
//       }
//     } catch (error) {
//       dispatch(setActivepolType([]));
//     }
//   }, []);

//   const getActivePolListApiCall = useCallback(
//     async (
//       branchid: string | null,
//       search: string | null,
//       fromdate: string | null,
//       todate: string | null,
//       type: string | null,
//       plan: string | null,
//       pageno: string,
//     ) => {
//       const data = {
//         branchid,
//         search,
//         fromdate,
//         todate,
//         type,
//         plan,
//         pageno,
//       };
//       console.log(
//         "getActivePolListApiCall - starting, setting loading to true",
//         data,
//       );

//       setLoading(true);
//       try {
//         const res = await getActivePolListApi(
//           branchid || "",
//           search || "",
//           fromdate || "",
//           todate || "",
//           type || "0",
//           plan || "0",
//           pageno,
//         );
//         if (res.status === 200) {
//           dispatch(setActivePolList(res.data.data));
//           dispatch(setPendingListPagination(res.data.pagination));
//         }
//       } catch (error) {
//         dispatch(setActivePolList([]));
//         dispatch(setPendingListPagination(null));
//       } finally {
//         console.log(
//           "getActivePolListApiCall - finished, setting loading to false",
//         );
//         setLoading(false);
//       }
//     },
//     [],
//   );

//   const onSubmit = useCallback(
//     (data: any, currentPage: string = "1") => {
//       console.log("onSubmit=", data);
//       try {
//         getActivePolListApiCall(
//           data.branchId || orgBranchId?.toString(),
//           data.search || "",
//           data.formDate ? format(data.formDate, "yyyy-MM-dd") : "",
//           data.toDate ? format(data.toDate, "yyyy-MM-dd") : "",
//           data.typeId || "",
//           data.plan || "",
//           currentPage,
//         );
//       } catch (error) {
//         console.error("Error submitting form:", error);
//       }
//     },
//     [orgBranchId, getActivePolListApiCall],
//   );

//   const genPolicyReceiptApiCall = async (recid: string | number) => {
//     try {
//       const res = await genPolicyReceiptApi(String(recid));
//       if (res.status === 200) {
//         dispatch(setPolicyReceipt(res.data.details[0]));
//       }
//     } catch (error) {
//       console.error("Error generating policy receipt:", error);
//       dispatch(setPolicyReceipt(null));
//     }
//   };

//   return {
//     form,
//     onSubmit,
//     getActivepolTypeApiCall,
//     getActivePolListApiCall,
//     orgBranchId,
//     genPolicyReceiptApiCall,
//     loading,
//     policyPlanApiCall,
//   };
// };

"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";

import getCookieData from "@/src/utils/getCookieData";
import { useCallback, useEffect, useState } from "react";
import {
  deletePolicyApi,
  genPolicyReceiptApi,
  getActivePolListApi,
  getActivepolTypeApi,
} from "./ApprovedListApi";
import { useDispatch } from "react-redux";
import {
  setActivePolList,
  setActivepolType,
  setPendingListPagination,
  setPolicyPlan,
  setPolicyReceipt,
} from "./ApprovedListReducer";
import { format } from "date-fns";
import { getnomRelationApi, policyPlanApi } from "../newPolicy/NewPolicyApi";
import { setRelationData } from "../newPolicy/NewPolicyReducer";
import { useSearchParams } from "next/navigation";
import { updatePolicyApi } from "../pendingList/pendingListApi";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";

export const useApprovedList = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [loadingUpdate, setLoadingUpdate] = useState(false);
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);

  // 1. GET URL PARAMETER
  const searchParams = useSearchParams();
  const defaultTypeId = searchParams.get("typeId") || "";

  useEffect(() => {
    if (typeof window !== "undefined") {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  const formSchema = yup.object({
    formDate: yup.string(),
    toDate: yup.string(),
    typeId: yup.string(),
    plan: yup.string(),
    branchId: yup.string(),
    search: yup.string(),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      formDate: "",
      toDate: "",
      typeId: defaultTypeId,
      plan: "",
      branchId: "",
      search: "",
    },
    
  });
  console.log("form data = ",form)

  // 3. FIX FOR ASYNC DROPDOWNS: Forcefully update the form when the URL param exists
  useEffect(() => {
    if (defaultTypeId) {
      form.setValue("typeId", defaultTypeId);
    }
  }, [defaultTypeId, form]);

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

  const getActivepolTypeApiCall = useCallback(async () => {
    try {
      const res = await getActivepolTypeApi();
      if (res.status === 200) {
        dispatch(setActivepolType(res.data.details));
      }
    } catch (error) {
      dispatch(setActivepolType([]));
    }
  }, []);

  const getnomRelationApiCall = useCallback(async () => {
    try {
      const res = await getnomRelationApi();
      if (res.status === 200) {
        dispatch(setRelationData(res.data.details));
      }
    } catch (error) {
      dispatch(setRelationData([]));
    }
  }, [dispatch]);

  const getActivePolListApiCall = useCallback(
    async (
      branchid: string | null,
      search: string | null,
      fromdate: string | null,
      todate: string | null,
      type: string | null,
      plan: string | null,
      pageno: string,
    ) => {
      setLoading(true);
      try {
        const res = await getActivePolListApi(
          branchid || "",
          search || "",
          fromdate || "",
          todate || "",
          type || "0",
          plan || "0",
          pageno,
        );
        if (res.status === 200) {
          dispatch(setActivePolList(res.data.data));
          dispatch(setPendingListPagination(res.data.pagination));
        }
      } catch (error) {
        dispatch(setActivePolList([]));
        dispatch(setPendingListPagination(null));
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const onSubmit = useCallback(
    (data: any, currentPage: string = "1") => {
      try {
        getActivePolListApiCall(
          data.branchId || orgBranchId?.toString(),
          data.search || "",
          data.formDate ? format(data.formDate, "yyyy-MM-dd") : "",
          data.toDate ? format(data.toDate, "yyyy-MM-dd") : "",
          data.typeId || "",
          data.plan || "",
          currentPage,
        );
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    },
    [orgBranchId, getActivePolListApiCall],
  );

  const genPolicyReceiptApiCall = async (recid: string | number) => {
    try {
      const res = await genPolicyReceiptApi(String(recid));
      if (res.status === 200) {
        dispatch(setPolicyReceipt(res.data.details[0]));
      }
    } catch (error) {
      dispatch(setPolicyReceipt(null));
    }
  };

  const updatePolicyApiCall = async (body: any) => {
    setLoadingUpdate(true);
    const payload = {
      pol_id: body.policyId,
      pol_type: body.policyType,
      pol_plan: body.plan,
      mem_id: body.memberId,
      coll_id: body.Collector_Id,
      amount: body.amount,
      mat_amt: body.maturityAmount,
      pol_date: body.policyDate ? format(body.policyDate, "yyyy-MM-dd") : "",
      nom_name: body.nomiName,
      nom_age: body.nomiAge,
      nom_rel: body.nomiRelation,
      joint_name: body.appliName,
      joint_age: body.appliAge,
      joint_rel: body.appliRelation,
      paid_mode: body.payMode === "cash" ? "1" : "2",
      trans_date: body.traDate ? format(body.traDate, "yyyy-MM-dd") : "",
      trans_no: body.traId,
      branch_id: body.branch,
      duration: body.term,
    };

    try {
      const res = await updatePolicyApi(payload);
      if (res?.status === 200) {
        const values = form.getValues();
        getActivePolListApiCall(
          values.branchId || orgBranchId?.toString() || "",
          values.search || "",
          values.formDate ? format(values.formDate, "yyyy-MM-dd") : "",
          values.toDate ? format(values.toDate, "yyyy-MM-dd") : "",
          values.typeId || "0",
          values.plan || "0",
          "1",
        );
        toast.success(res.data.details);
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update policy"));
    } finally {
      setLoadingUpdate(false);
    }
  };

  const deletePolicyApiCall = async (row: any): Promise<boolean> => {
    try {
      const res = await deletePolicyApi(row.Policy_Id);
      if (res?.status === 200) {
        toast.success(res?.data?.message || "Policy deleted successfully");
        onSubmit(form.getValues());
        return true;
      }
      return false;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete policy"));
      return false;
    }
  };

  return {
    form,
    onSubmit,
    getActivepolTypeApiCall,
    getnomRelationApiCall,
    getActivePolListApiCall,
    orgBranchId,
    genPolicyReceiptApiCall,
    updatePolicyApiCall,
    deletePolicyApiCall,
    loading,
    loadingUpdate,
    policyPlanApiCall,
  };
};