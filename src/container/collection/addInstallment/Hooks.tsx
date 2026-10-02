"use client";

import * as yup from "yup";
import getCookieData from "@/src/utils/getCookieData";
import { yupResolver } from "@hookform/resolvers/yup";
import { useCallback, useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm, useWatch } from "react-hook-form";
import {
  getActivePolListApi,
  getDueInstListApi,
  getInstallmentDataApi,
  getOperateBranchApi,
  getPolicyTypeApi,
  policyPlanApi,
  postPolicyRenewalApi,
} from "./AddInstallmentApi";
import {
  setActivePolList,
  setDueInstList,
  setOperateBranch,
  setPagination,
  setPolicyPlan,
  setPolicyType,
} from "./AddInstallmentReducer";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { isMaturityPassed } from "@/src/common/form/policySearchForm/Hooks";

export const useAddInstallment = () => {
  const dispatch = useDispatch();
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  const [isDialogSelection, setIsDialogSelection] = useState(false);
  const [showDueEmis, setShowDueEmis] = useState(false);
  const [loading, setLoading] = useState(false);

  // ✅ prevent duplicate calls
  const lastPoliNo = useRef("");

  // ✅ cancel previous requests (for future API enhancement)
  const installmentController = useRef<AbortController | null>(null);

  // Redux state selectors
  const activePolList = useSelector(
    (state: any) => state.addInstallmentSlice.activePolList,
  );
  const pagination = useSelector(
    (state: any) => state.addInstallmentSlice.pagination,
  );

  useEffect(() => {
    if (typeof window !== undefined) {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");

      // Convert to string and provide fallback
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  const formSchema = yup.object({
    poliNo: yup.string().required("Policy number is required"),
    Policy_Id: yup.string(),
    poliType: yup.string(),
    policyPlan: yup.string(),
    poliAmount: yup.string(),
    dueEmis: yup.string(),
    memId: yup.string(),
    Member_Id: yup.string(),
    memName: yup.string(),
    memMobile: yup.string(),
    collId: yup.string(),
    collName: yup.string(),
    collMobile: yup.string(),
    collRank: yup.string(),
    paidDate: yup.date().required("Paid date is required").nullable(),
    instPaid: yup
      .string()
      .required("Installment paid is required")
      .test("min-value", "Minimum 1 installment is required", function (value) {
        if (!value) return false;
        const numValue = parseFloat(value);
        return !isNaN(numValue) && numValue >= 1;
      })
      .test(
        "max-due-emis",
        "Installment paid cannot exceed due installments",
        function (value) {
          const dueEmis = this.parent.dueEmis;
          if (!value || !dueEmis) return true; // Skip validation if either field is empty
          const instPaidNum = parseFloat(value);
          const dueEmisNum = parseFloat(dueEmis);

          if (isNaN(instPaidNum) || isNaN(dueEmisNum)) return true;

          if (instPaidNum > dueEmisNum) {
            return this.createError({
              message: `Installment paid (${instPaidNum}) cannot exceed due installments (${dueEmisNum})`,
            });
          }

          return true;
        },
      ),
    instAmount: yup.string().required("Installment amount is required"),
    lateFine: yup.string(),
    payableAmount: yup.string(),
    payMode: yup.string().required("Payment mode is required"),
    transNo: yup.string(),
    branchId: yup.string().required("Branch is required"),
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
      poliNo: "",
      poliType: "",
      policyPlan: "",
      poliAmount: "",
      dueEmis: "",
      memId: "",
      memName: "",
      memMobile: "",
      collId: "",
      collName: "",
      collMobile: "",
      collRank: "",
      paidDate: null,
      instPaid: "",
      instAmount: "",
      lateFine: "0",
      payableAmount: "",
      payMode: "",
      transNo: "",
      branchId: "",
      dipoliType: "",
      diPlan: "",
      diBranch: "",
      disearch: "",
      fromDate: "",
      toDate: "",
    },
  });

  // ✅ useWatch (BEST instead of watch)
  const poliNo = useWatch({
    control: form.control,
    name: "poliNo",
  });

  const instPaid = useWatch({
    control: form.control,
    name: "instPaid",
  });

  const dueEmis = useWatch({
    control: form.control,
    name: "dueEmis",
  });

  // Real-time validation for instPaid vs dueEmis
  useEffect(() => {
    if (instPaid && dueEmis) {
      const instPaidNum = parseFloat(instPaid);
      const dueEmisNum = parseFloat(dueEmis);

      if (
        !isNaN(instPaidNum) &&
        !isNaN(dueEmisNum) &&
        instPaidNum > dueEmisNum
      ) {
        form.setError("instPaid", {
          type: "manual",
          message: `Installment paid (${instPaidNum}) cannot exceed due installments (${dueEmisNum})`,
        });
      } else {
        form.clearErrors("instPaid");
      }
    }
  }, [instPaid, dueEmis]);

  // TODO: chack this function
  const getDueInstListApiCall = async (pol_id: string) => {
    try {
      const res = await getDueInstListApi(pol_id);
      if (res.data.message === "Success") {
        dispatch(setDueInstList(res.data.details));
        setShowDueEmis(true);
      } else {
        dispatch(setDueInstList([]));
        setShowDueEmis(false);
      }
    } catch (error) {
      console.error("Error in getDueInstListApiCall:", error);
      dispatch(setDueInstList([]));
      setShowDueEmis(false);
    }
  };

  // =========================
  // 🔍 POLICY SEARCH
  // =========================
  useEffect(() => {
    if (!poliNo || poliNo.length < 0 || isDialogSelection) return;

    const fetchInstallmentData = async () => {
      try {
        const res = await getInstallmentDataApi(poliNo);
        const matured =
          res.data.message === "Success" &&
          isMaturityPassed(res.data.details?.[0]?.Maturity_Date);
        if (res.data.message === "Success" && !matured) {
          const data = res.data.details[0];
          form.setValue("poliType", data.Pol_Type);
          form.setValue("Policy_Id", data.Policy_Id);
          form.setValue("policyPlan", data.Plan_Name);
          form.setValue("poliAmount", data.Policy_Amount);
          form.setValue("dueEmis", data.Due_Inst);
          form.setValue("memId", data.Member_Code);
          form.setValue("Member_Id", data.Member_Id);
          form.setValue("memName", data.Name);
          form.setValue("memMobile", data.Mobile);
          form.setValue("collId", data.Coll_Code);
          form.setValue("collName", data.Coll_Name);
          form.setValue("collMobile", data.Coll_Mobile);
          form.setValue("collRank", data.Coll_Rank);
          await getDueInstListApiCall(data.Policy_Id);
        } else {
          // console.log("res.data.details", res.data.details);

          toast.error(
            matured
              ? "This policy has already matured. Installment cannot be added."
              : res.data.details,
          );
          form.setValue("poliType", "");
          form.setValue("Policy_Id", "");
          form.setValue("policyPlan", "");
          form.setValue("poliAmount", "");
          form.setValue("dueEmis", "");
          form.setValue("memId", "");
          form.setValue("Member_Id", "");
          form.setValue("memName", "");
          form.setValue("memMobile", "");
          form.setValue("collId", "");
          form.setValue("collName", "");
          form.setValue("collMobile", "");
          form.setValue("collRank", "");
        }
      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error("Error fetching installment data:", err);
          // Clear form fields on error
          form.setValue("poliType", "");
          form.setValue("Policy_Id", "");
          form.setValue("policyPlan", "");
          form.setValue("poliAmount", "");
          form.setValue("dueEmis", "");
          form.setValue("memId", "");
          form.setValue("Member_Id", "");
          form.setValue("memName", "");
          form.setValue("memMobile", "");
          form.setValue("collId", "");
          form.setValue("collName", "");
          form.setValue("collMobile", "");
          form.setValue("collRank", "");
        }
      }
    };

    fetchInstallmentData();

    // return () => installmentController.current?.abort();
  }, [poliNo, isDialogSelection]);

  const getPolicyTypeApiCall = async () => {
    try {
      const res = await getPolicyTypeApi();
      if (res.status === 200) {
        dispatch(setPolicyType(res.data.details));
      }
    } catch (error) {
      dispatch(setPolicyType([]));
    }
  };

  const getOperateBranchApiCall = async (branch_id: string) => {
    try {
      const res = await getOperateBranchApi(branch_id);
      if (res.status === 200) {
        dispatch(setOperateBranch(res.data.details));
      }
    } catch (error) {
      dispatch(setOperateBranch([]));
    }
  };

  const policyPlanApiCall = async (poltype: string) => {
    try {
      const res = await policyPlanApi(poltype);
      if (res.status === 200) {
        dispatch(setPolicyPlan(res.data.details));
      }
    } catch (error) {
      dispatch(setPolicyPlan([]));
    }
  };

  const getActivePolListApiCall = async (
    branch_id: string,
    search: string,
    from_date: string,
    to_date: string,
    type: string,
    plan: string,
    page_no: string,
  ) => {
    try {
      const res = await getActivePolListApi(
        branch_id,
        search,
        from_date,
        to_date,
        type,
        plan,
        page_no,
      );

      if (res.status === 200) {
        dispatch(setActivePolList(res.data.data));
        dispatch(setPagination(res.data.pagination));
      }
    } catch (error) {
      dispatch(setActivePolList([]));
    }
  };

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      const payload = {
        pol_id: data.Policy_Id,
        mem_id: data.Member_Id,
        paid_date: data.paidDate ? format(data.paidDate, "yyyy-MM-dd") : "",
        inst_no: data.instPaid,
        paid_amt: data.payableAmount,
        paid_mode: data.payMode === "Cash" ? "1" : "2",
        branch_id: data.branchId,
        trans_no: data.transNo || "",
      };
      const res = await postPolicyRenewalApi(payload);
      if (res.status === 200) {
        toast.success(res.data.details);
        resetForm(); // Reset form after successful submission
      }
    } catch (error) {
      console.error("Error in onSubmit:", error);
    }
     finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    form.reset({
      poliNo: "",
      Policy_Id: "",
      poliType: "",
      policyPlan: "",
      poliAmount: "",
      dueEmis: "",
      memId: "",
      Member_Id: "",
      memName: "",
      memMobile: "",
      collId: "",
      collName: "",
      collMobile: "",
      collRank: "",
      paidDate: null,
      instPaid: "",
      instAmount: "",
      lateFine: "",
      payableAmount: "",
      payMode: "",
      transNo: "",
      branchId: "",
      dipoliType: "",
      diPlan: "",
      diBranch: "",
      disearch: "",
      fromDate: "",
      toDate: "",
    });
    lastPoliNo.current = "";
  };

  return {
    form,
    orgBranchId,
    getPolicyTypeApiCall,
    policyPlanApiCall,
    getOperateBranchApiCall,
    onSubmit,
    resetForm,
    isDialogSelection,
    setIsDialogSelection,
    getActivePolListApiCall,
    activePolList,
    pagination,
    setPagination,
    showDueEmis,
    loading,
  };
};
