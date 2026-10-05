"use client";

import { useForm, useWatch } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import getCookieData from "@/src/utils/getCookieData";
import { useEffect, useState, useRef } from "react";
import { useDispatch } from "react-redux";
import {
  addNewPolicyApi,
  calMaturityApi,
  checkAmountApi,
  getAgentNameApi,
  getMemberInfoApi,
  getnomRelationApi,
  getOperateBranchApi,
  getPolicyTypeApi,
  policyPlanApi,
} from "./NewPolicyApi";
import {
  setOperateBranchData,
  setPolicyPlan,
  setPolicyType,
  setRelationData,
} from "./NewPolicyReducer";
import toast from "react-hot-toast";
import { format } from "date-fns";

export const useNewPolicy = () => {
  const dispatch = useDispatch();

  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  const [isEnableSave, setIsEnableSave] = useState(true);

  // ✅ prevent duplicate calls
  const lastMemberNo = useRef("");
  const lastCollId = useRef("");

  // ✅ cancel previous requests (for future API enhancement)
  const memberController = useRef<AbortController | null>(null);
  const agentController = useRef<AbortController | null>(null);

  useEffect(() => {
    if (typeof window !== undefined) {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");

      // Convert to string and provide fallback
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  const [openSuccessMessage, setOpenSuccessMessage] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);
  // `loading` only disables Save after a re-render, so a fast double click can
  // send two create requests; this ref blocks the second one synchronously.
  const isSavingPolicy = useRef(false);

  const formSchema = yup.object({
    memberNo: yup.string().required("Member number is required"),
    memberId: yup.string().nullable(),
    memberName: yup.string().nullable(),
    membergurdainName: yup.string().nullable(),
    memberaddress: yup.mixed().nullable(),
    membermobile: yup.string().nullable(),
    memberdate: yup.string().nullable(),
    memberAge: yup.string().nullable(),
    memberrefCode: yup.string().nullable(),
    memberrefName: yup.string().nullable(),
    policyDate: yup.string().required("Policy date is required"),
    policyType: yup.string().required("Policy type is required"),
    plan: yup.string().required("Plan is required"),
    amount: yup.string().required("Amount is required"),
    term: yup.string().required("Term is required"),
    rol: yup.string().required("Rol is required"),
    duration: yup.string().nullable(),
    maturityAmount: yup.string().required("Maturity amount is required"),
    branch: yup.string().required("Branch is required"),
    appliName: yup.string().nullable(),
    appliAge: yup.string().nullable(),
    appliRelation: yup.string().nullable(),
    nomiName: yup.string().nullable(),
    nomiAge: yup.string().nullable(),
    nomiRelation: yup.string().nullable(),
    nomiMobile: yup.string().nullable(),
    collId: yup.string().nullable(),
    collAssocId: yup.string().nullable(),
    collName: yup.string().nullable(),
    collMobile: yup.string().nullable(),
    collRank: yup.string().nullable(),
    payMode: yup.string().required("Payment mode is required"),
    traId: yup.string().when("payMode", {
      is: "online",
      then: () =>
        yup
          .string()
          .required("Transaction ID is required when payment is online"),
      otherwise: () => yup.string(),
    }),
    traDate: yup.string().when("payMode", {
      is: "online",
      then: () =>
        yup
          .string()
          .required("Transaction date is required when payment is online"),
      otherwise: () => yup.string(),
    }),
  });

  const form = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      memberNo: "",
      memberId: "",
      memberName: "",
      membergurdainName: "",
      memberaddress: "",
      membermobile: "",
      memberrefCode: "",
      memberrefName: "",
      memberdate: "",
      memberAge: "",
      policyDate: "",
      policyType: "",
      plan: "",
      amount: "",
      term: "",
      rol: "",
      duration: "",
      maturityAmount: "",
      branch: "",
      appliName: "",
      appliAge: "",
      appliRelation: "",
      nomiName: "",
      nomiAge: "",
      nomiRelation: "",
      nomiMobile: "",
      collId: "",
      collAssocId: "",
      collName: "",
      collMobile: "",
      collRank: "",
      payMode: "",
      traId: "",
      traDate: "",
    },
  });

  // ✅ useWatch (BEST instead of watch)
  const memberNo = useWatch({
    control: form.control,
    name: "memberNo",
  });

  const collId = useWatch({
    control: form.control,
    name: "collId",
  });

  // =========================
  // 🔍 MEMBER SEARCH
  // =========================
  useEffect(() => {
    if (!memberNo || memberNo.length < 0 || !orgBranchId) return;

    const fetchMember = async () => {
      try {
        const res = await getMemberInfoApi(memberNo);
        if (res.data.message === "Success") {
          const data = res.data.details[0];
          form.setValue("memberName", data.Name);
          form.setValue("memberId", data.Assoc_Id);
          form.setValue("membergurdainName", data.Guardian_Name);
          form.setValue("memberaddress", data.Address ?? "");
          form.setValue("membermobile", data.Mobile);
          form.setValue("memberdate", data.DoB);
          form.setValue("memberAge", data.Age);
          form.setValue("memberrefCode", data.Ref_Code);
          form.setValue("memberrefName", data.Ref_Name);
          form.setValue("collId", data.Ref_Code);
        } else {
          toast.error(res.data.details);
          form.setValue("memberName", "");
          form.setValue("memberId", "");
          form.setValue("membergurdainName", "");
          form.setValue("memberaddress", "");
          form.setValue("membermobile", "");
          form.setValue("memberdate", "");
          form.setValue("memberAge", "");
          form.setValue("memberrefCode", "");
          form.setValue("memberrefName", "");
        }
      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error("Error fetching member info:", err);
          form.setValue("memberName", "");
          form.setValue("memberId", "");
          form.setValue("membergurdainName", "");
          form.setValue("memberaddress", "");
          form.setValue("membermobile", "");
          form.setValue("memberdate", "");
          form.setValue("memberAge", "");
          form.setValue("memberrefCode", "");
          form.setValue("memberrefName", "");
          form.setValue("collId", "");
        }
      }
    };

    fetchMember();

    // return () => memberController.current?.abort();
  }, [memberNo, orgBranchId]);

  // =========================
  // 🔍 AGENT SEARCH
  // =========================
  useEffect(() => {
    if (!collId || collId.length < 0 || !orgBranchId) return;

    // // ❌ prevent duplicate calls
    // if (lastCollId.current === collId) return;
    // lastCollId.current = collId;

    // // Cancel previous request (for future API enhancement)
    // agentController.current?.abort();
    // agentController.current = new AbortController();

    const fetchAgent = async () => {
      try {
        const res = await getAgentNameApi(collId, orgBranchId!.toString());
        if (res.data.message === "Success") {
          const data = res.data.details[0];
          form.setValue("collName", data.Name);
          form.setValue("collAssocId", data.Assoc_Id);
          form.setValue("collMobile", data.Mobile);
          form.setValue("collRank", data.Rank_Name);
        } else {
          toast.error(res.data.details);
          form.setValue("collName", "");
          form.setValue("collAssocId", "");
          form.setValue("collMobile", "");
          form.setValue("collRank", "");
        }
      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error("Error fetching agent name:", err);
          form.setValue("collName", "");
          form.setValue("collAssocId", "");
          form.setValue("collMobile", "");
          form.setValue("collRank", "");
        }
      }
    };

    fetchAgent();

    // return () => agentController.current?.abort();
  }, [collId, orgBranchId]);

  const resetForm = () => {
    form.reset({
      memberNo: "",
      memberId: "",
      memberName: "",
      membergurdainName: "",
      memberaddress: "",
      membermobile: "",
      memberrefCode: "",
      memberrefName: "",
      memberdate: "",
      memberAge: "",
      policyDate: "",
      policyType: "",
      plan: "",
      amount: "",
      term: "",
      rol: "",
      duration: "",
      maturityAmount: "",
      branch: orgBranchId?.toString() || "",
      appliName: "",
      appliAge: "",
      appliRelation: "",
      nomiName: "",
      nomiAge: "",
      nomiRelation: "",
      nomiMobile: "",
      collId: "",
      collAssocId: "",
      collName: "",
      collMobile: "",
      collRank: "",
      payMode: "",
      traId: "",
      traDate: "",
    });
    lastMemberNo.current = "";
    lastCollId.current = "";
    setIsEnableSave(true);
  };

  const handleRefresh = () => {
    resetForm();
    if (orgBranchId) {
      getOperateBranchApiCall(orgBranchId.toString());
    }
    getPolicyTypeApiCall();
    getnomRelationApiCall();
  };

  const getPolicyTypeApiCall = async () => {
    try {
      const res = await getPolicyTypeApi();
      if (res.status === 200) {
        dispatch(setPolicyType(res.data.details));
      }
    } catch (error) {
      console.error("Error fetching policy type:", error);
      dispatch(setPolicyType([]));
    }
  };

  const checkAmountApiCall = async (plan_id: string, amount: string) => {
    try {
      const res = await checkAmountApi(plan_id, amount);
      // if (res.data.message === "Success") {
      //   toast.success(res.data.details);
      //   setIsEnableSave(true);
      // } else {
      //   toast.error(res.data.details);
      //   setIsEnableSave(false);
      // }

      return res;
    } catch (error) {
      console.error("Error checking amount:", error);
    }
  };

  const policyPlanApiCall = async (poltype: string) => {
    if (!poltype) {
      dispatch(setPolicyPlan([]));
      form.setValue("plan", "");
      return;
    }

    try {
      const res = await policyPlanApi(poltype);
      if (res.status === 200) {
        const data = res.data.details[0];
        dispatch(setPolicyPlan(res.data.details));
        // form.setValue("term", `${data.Duration} ${data.Unit_Name}`);
        // form.setValue("rol", data.Interest_Rate);
        // form.setValue("duration", data.Duration);
      }
    } catch (error) {
      console.error("Error fetching policy plan:", error);
      dispatch(setPolicyPlan([]));
      form.setValue("plan", "");
      // form.setValue("term", "");
      // form.setValue("rol", "");
    }
  };

  const getOperateBranchApiCall = async (branchid: string) => {
    try {
      const res = await getOperateBranchApi(branchid);
      if (res.status === 200) {
        dispatch(setOperateBranchData(res.data.details));
      }
    } catch (error) {
      console.error("Error fetching operate branch:", error);
      dispatch(setOperateBranchData([]));
    }
  };

  const getnomRelationApiCall = async () => {
    try {
      const res = await getnomRelationApi();
      if (res.status === 200) {
        dispatch(setRelationData(res.data.details));
      }
    } catch (error) {
      console.error("Error fetching nom relation:", error);
      dispatch(setRelationData([]));
    }
  };

  // const calMaturityApiCall = async (
  //   poltype: string,
  //   amount: string,
  //   roi: string,
  //   duration: string,
  //   planId: string,
  // ) => {
  //   try {
  //     const checkAmount = await checkAmountApiCall(planId, amount);
  //     // console.log("checkAmount", checkAmount);

  //     if (!checkAmount || !checkAmount.data) {
  //       setIsEnableSave(false);
  //       return;
  //     }

  //     if (checkAmount.data.message === "Success") {
  //       toast.success(checkAmount.data.details);
  //       setIsEnableSave(true);
  //     } else {
  //       toast.error(checkAmount.data.details);
  //       setIsEnableSave(false);
  //       return;
  //     }

  //     setIsEnableSave(false);
  //     const res = await calMaturityApi(poltype, amount, roi, duration);
  //     const currentValues = form.getValues();

  //     if (
  //       currentValues.amount &&
  //       currentValues.plan &&
  //       currentValues.policyType?.toString() === poltype
  //     ) {
  //       // console.log("maturityAmount 1", res.data.message);
  //       if (res.data.message === "Data Found") {
  //         // console.log("maturityAmount 2", res.data.details);

  //         form.setValue("maturityAmount", res.data.details);

  //       } else {
  //         form.setValue("maturityAmount", "");
  //       }
  //       setIsEnableSave(true);
  //     }
  //   } catch (error) {
  //     console.error("Error fetching maturity amount:", error);
  //     form.setValue("maturityAmount", "");
  //   }
  // };

  const calMaturityApiCall = async (
    poltype: string,
    amount: string,
    roi: string,
    duration: string,
    planId: string,
  ) => {
    try {
      // Disable immediately when API starts
      setIsEnableSave(false);

      const checkAmount = await checkAmountApiCall(planId, amount);

      if (!checkAmount || !checkAmount.data) {
        return;
      }

      if (checkAmount.data.message !== "Success") {
        toast.error(checkAmount.data.details);
        return;
      }

      toast.success(checkAmount.data.details);

      const res = await calMaturityApi(poltype, amount, roi, duration);

      const currentValues = form.getValues();

      if (
        currentValues.amount &&
        currentValues.plan &&
        currentValues.policyType?.toString() === poltype
      ) {
        if (res.data.message === "Data Found") {
          form.setValue("maturityAmount", res.data.details);
        } else {
          form.setValue("maturityAmount", "");
        }

        // Enable only after value set
        setIsEnableSave(true);
      }
    } catch (error) {
      console.error("Error fetching maturity amount:", error);

      form.setValue("maturityAmount", "");
      setIsEnableSave(false);
    }
  };

  const addNewPolicyApiCall = async (body: any) => {
    // console.log("addNewPolicyApiCall", body);
    if (isSavingPolicy.current) return;
    isSavingPolicy.current = true;
    setLoading(true);
    const payload = {
      pol_type: body.policyType,
      pol_plan: body.plan,
      mem_id: body.memberId,
      coll_id: body.collAssocId,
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
      duration: body.duration,
    };
    try {
      const res = await addNewPolicyApi(payload);
      if (res.status === 200) {
        // toast.success("Policy added successfully");
        setOpenSuccessMessage(true);
        setSuccessMessage(res.data.details);
        resetForm();
      }
    } catch (error) {
      console.error("Error adding policy:", error);
      toast.error(
        (error as any).response?.data?.details || "Error adding policy",
      );
    } finally {
      isSavingPolicy.current = false;
      setLoading(false);
    }
  };

  return {
    form,
    orgBranchId,
    dispatch,
    setPolicyPlan,
    getPolicyTypeApiCall,
    policyPlanApiCall,
    getOperateBranchApiCall,
    getnomRelationApiCall,
    calMaturityApiCall,
    addNewPolicyApiCall,
    resetForm,
    handleRefresh,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
    isEnableSave,
    loading,
  };
};
