import { useEffect, useState, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  FileText,
  User,
  Calendar,
  CreditCard,
  Users,
  ShieldCheck,
  UserPlus,
  Building2,
  Phone,
  Hash,
  GitBranch,
  Save,
  X,
  Pencil,
  ChevronRight,
  Info,
} from "lucide-react";
import { isAfter, isSameMonth, isValid, parseISO, startOfDay } from "date-fns";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/src/components/ui/dialog";
import { Button } from "@/src/components/ui/button";
import { Badge } from "@/src/components/ui/badge";
import { Separator } from "@/src/components/ui/separator";
import { Label } from "@/src/components/ui/label";
import { cn } from "@/src/lib/utils";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { useSelector, useDispatch } from "react-redux";
import InputField from "@/src/common/formFields/InputField";
import DropdownField from "@/src/common/formFields/DropdownField";
import RadioField from "@/src/common/formFields/RadioFields";
import TextareaField from "@/src/common/formFields/TextareaField";
import { Form } from "@/src/components/ui/form";
import { useNewPolicy } from "@/src/container/policies/newPolicy/Hooks";
import { getAgentNameApi } from "@/src/container/collectors/addNew/AddNewApi";
import toast from "react-hot-toast";
import {
  calMaturityApi,
  getMemberInfoApi,
} from "@/src/container/policies/newPolicy/NewPolicyApi";
import { DatePicker } from "@/src/common/formFields/DatePicker";

// ── Types ─────────────────────────────────────────────────────────────────────
interface PolicyFormData {
  // Member Details
  memberNo: string;
  memberName: string;
  memberId: string;
  membergurdainName: string;
  memberaddress: string;
  membermobile: string;
  memberAge: string;
  memberdate: string;
  memberrefCode: string;
  memberrefName: string;

  // Plan Details
  policyDate: string;
  policyType: string;
  plan: string;
  term: string;
  roi: string;
  amount: string;
  maturityAmount: string;
  branch: string;

  // Collector Details
  collId: string;
  collName: string;
  collMobile: string;
  collRank: string;
  collAssocId: string;
  Collector_Id: string;

  // Payment Details
  payMode: string;
  traId: string;

  // 2nd Application Details
  appliName: string;
  appliAge: string;
  appliRelation: string;

  // Nominee Details
  nomiName: string;
  nomiAge: string;
  nomiRelation: string;
  // nomiMobile: string;

  // Transaction Details
  traDate: string;

  // Additional fields for maturity calculation
  rol: string;
  duration: string;
}

interface PolicyUpdateDialogProps {
  open: boolean;
  onClose: () => void;
  policy: any | null;
  onSubmit: (data: any) => void;
  loadingUpdate: boolean;
  lockAmount?: boolean;
  lockPolicyDate?: boolean;
  // Allows any date from the 1st of this month up to today instead of today only.
  policyDateCurrentMonth?: boolean;
  lockNotice?: string;
  // Unlocks the auto-filled fields (member info, term, ROI, maturity) in edit mode
  // and allows any policy date up to today.
  allowFullEdit?: boolean;
}

const validateCurrentMonthDate = (value: unknown) => {
  if (!value) return true;
  const date = value instanceof Date ? value : parseISO(String(value));
  if (!isValid(date)) return "Select a valid policy date";
  const today = new Date();
  if (!isSameMonth(date, today) || isAfter(startOfDay(date), startOfDay(today)))
    return "Policy date must be within the current month";
  return true;
};

// ── Sub-components ────────────────────────────────────────────────────────────

const SectionCard = ({
  icon,
  iconBg,
  iconColor,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) => (
  <div className="bg-white rounded-2xl border border-[#e8f0f8] shadow-[0_2px_12px_rgba(21,96,189,0.06)] overflow-hidden">
    <div className="px-4 sm:px-6 pt-5 pb-4 border-b border-[#f0f6fc]">
      <div className="flex items-center gap-3">
        <div
          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}
        >
          <span className={iconColor}>{icon}</span>
        </div>
        <div>
          <h3 className="text-[14px] sm:text-[15px] font-black text-[#00264D] tracking-tight leading-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[10px] sm:text-[10.5px] font-bold text-[#7a9bb5] uppercase tracking-widest mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
    <div className="px-4 sm:px-6 py-4 sm:py-5">{children}</div>
  </div>
);

// ── Main Component ─────────────────────────────────────────────────────────────
export default function PolicyUpdateDialog({
  open,
  onClose,
  policy,
  onSubmit,
  loadingUpdate,
  lockAmount = false,
  lockPolicyDate = false,
  policyDateCurrentMonth = false,
  lockNotice,
  allowFullEdit = false,
}: PolicyUpdateDialogProps) {
  const [editEnabled, setEditEnabled] = useState(false);
  const disabled = !editEnabled;
  const autoFilledDisabled = allowFullEdit ? disabled : true;

  const form = useForm<PolicyFormData>({
    defaultValues: {
      // Member Details
      memberNo: policy?.Member_Code || "",
      memberName: policy?.Name || "",
      membergurdainName: policy?.Guardian_Name || "",
      memberaddress: policy?.Address || "",
      membermobile: policy?.Mobile || "",
      memberAge: policy?.Age?.toString() || "",
      memberdate: policy?.DoB || "",
      memberrefCode: policy?.Ref_Code || "",
      memberrefName: policy?.Ref_Name || "",

      // Plan Details
      policyDate: policy?.Policy_Date || "",
      policyType: policy?.Type_Cd?.toString() || "",
      plan: policy?.Plan_Id?.toString() || "",
      term: policy?.Term?.toString() || "",
      roi: policy?.ROI?.toString() || "",
      amount: policy?.Policy_Amount || "",
      maturityAmount: policy?.Maturity_Amount || "",
      branch: policy?.Branch_Id?.toString() || "",

      // Collector Details
      collId: policy?.Ref_Code?.toString() || "",
      collName: policy?.Ref_Name || "",
      collMobile: policy?.Ref_Mobile || "",
      collRank: policy?.Rank_Name || "",
      collAssocId: policy?.Assoc_Id?.toString() || "",
      Collector_Id: policy?.Collector_Id || "",

      // Payment Details
      payMode: policy?.Pay_Type?.toLowerCase() || "cash",
      traId: policy?.Ref_TNo || "",

      // 2nd Application Details (from joint_data)
      appliName: policy?.joint_data?.[0]?.Name || "",
      appliAge: policy?.joint_data?.[0]?.Age?.toString() || "",
      appliRelation: policy?.joint_data?.[0]?.Relation?.toString() || "",

      // Nominee Details (from nom_data)
      nomiName: policy?.nom_data?.[0]?.Name || "",
      nomiAge: policy?.nom_data?.[0]?.Age?.toString() || "",
      nomiRelation: policy?.nom_data?.[0]?.Relation?.toString() || "",
      // nomiMobile: policy?.Mobile || "",

      // Transaction Details
      traDate: policy?.traDate || "",

      // Additional fields for maturity calculation
      rol: policy?.rol?.toString() || "",
      duration: policy?.duration?.toString() || "",
    },
  });

  const { watch, handleSubmit, reset } = form;
  const payMode = watch("payMode");

  // Watch form values for useEffect dependencies
  const { duration, memberrefCode } = watch();

  // Reset form when dialog closes or policy changes
  useEffect(() => {
    if (!open) {
      reset();
      setEditEnabled(false);
    }
  }, [open, reset]);

  // Populate form when policy changes
  useEffect(() => {
    if (policy) {
      reset({
        memberNo: policy?.Member_Code || "",
        memberName: policy?.Name || "",
        membergurdainName: policy?.Guardian_Name || "",
        memberaddress: policy?.Address || "",
        membermobile: policy?.Mobile || "",
        memberAge: policy?.Age?.toString() || "",
        memberdate: policy?.DoB || "",
        memberrefCode: policy?.Ref_Code || "",
        memberrefName: policy?.Ref_Name || "",
        policyDate: policy?.Policy_Date || "",
        policyType: policy?.Type_Cd?.toString() || "",
        plan: policy?.Plan_Id?.toString() || "",
        term: policy?.Term?.toString() || "",
        roi: policy?.ROI?.toString() || "",
        amount: policy?.Policy_Amount || "",
        maturityAmount: policy?.Maturity_Amount || "",
        branch: policy?.Branch_Id?.toString() || "",
        collId: policy?.Ref_Code?.toString() || "",
        Collector_Id: policy?.Collector_Id?.toString() || "",

        collName: policy?.Ref_Name || "",
        collMobile: policy?.Ref_Mobile || "",
        collRank: policy?.Rank_Name || "",
        payMode: policy?.Pay_Type?.toLowerCase() || "cash",
        traId: policy?.Ref_TNo || "",

        // 2nd Application Details (from joint_data)
        appliName: policy?.joint_data?.[0]?.Name || "",
        appliAge: policy?.joint_data?.[0]?.Age?.toString() || "",
        appliRelation: policy?.joint_data?.[0]?.Relation?.toString() || "",

        // Nominee Details (from nom_data)
        nomiName: policy?.nom_data?.[0]?.Name || "",
        nomiAge: policy?.nom_data?.[0]?.Age?.toString() || "",
        nomiRelation: policy?.nom_data?.[0]?.Relation?.toString() || "",
        // nomiMobile: policy?.nom_data?.[0]?.Mobile || "",

        // Transaction Details
        traDate: policy?.traDate || "",

        // Additional fields for maturity calculation
        rol: policy?.rol?.toString() || "",
        duration: policy?.duration?.toString() || "",
      });
    }
  }, [policy, reset]);

  const onFormSubmit = (data: any) => {
    if (!policy) return;

    const memberChanged = form.getFieldState("memberNo").isDirty;
    const collectorChanged = form.getFieldState("collId").isDirty;
    if (memberChanged && !data.memberId) {
      toast.error("Enter a valid member number");
      return;
    }
    if (collectorChanged && !data.collAssocId) {
      toast.error("Enter a valid collector ID");
      return;
    }

    const updatedPolicyData = {
      policyId: policy.Policy_Id,
      memberId: memberChanged ? data.memberId : policy.Member_Id,
      // Member Details
      memberNo: data.memberNo,
      memberName: data.memberName,
      membergurdainName: data.membergurdainName,
      memberaddress: data.memberaddress,
      membermobile: data.membermobile,
      memberAge: data.memberAge,
      memberdate: data.memberdate,
      memberrefCode: data.memberrefCode,
      memberrefName: data.memberrefName,
      // Plan Details
      policyDate: data.policyDate,
      policyType: data.policyType,
      plan: data.plan,
      term: data.duration || data.term,
      roi: data.roi,
      amount: data.amount,
      maturityAmount: data.maturityAmount,
      branch: data.branch,
      // Collector Details
      collId: data.collId,
      Collector_Id: collectorChanged ? data.collAssocId : data.Collector_Id,
      collName: data.collName,
      collMobile: data.collMobile,
      collRank: data.collRank,
      // Payment Details
      payMode: data.payMode,
      traId: data.traId,
      // 2nd Application Details
      appliName: data.appliName,
      appliAge: data.appliAge,
      appliRelation: data.appliRelation,
      // Nominee Details
      nomiName: data.nomiName,
      nomiAge: data.nomiAge,
      nomiRelation: data.nomiRelation,
      // nomiMobile: data.nomiMobile,
      // Transaction Details
      traDate: data.traDate,
      // Additional fields for maturity calculation

      // duration: data.duration,
    };

    onSubmit(updatedPolicyData);
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "—";
    try {
      return new Date(dateStr).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  // Move all hooks before the early return to follow Rules of Hooks
  const operateBranchData = useSelector(
    (state: any) => state.newPolicySlice.operateBranchData,
  );

  const policyType = useSelector(
    (state: any) => state.newPolicySlice.policyType,
  );
  const relationData = useSelector(
    (state: any) => state.newPolicySlice.relationData,
  );
  const policyPlan = useSelector(
    (state: any) => state.newPolicySlice.policyPlan,
  );

  // ✅ prevent duplicate calls
  const lastMemberNo = useRef("");
  const lastCollId = useRef("");
  const lastMaturityParams = useRef("");

  // ✅ cancel previous requests (for future API enhancement)
  const agentController = useRef<AbortController | null>(null);
  const maturityController = useRef<AbortController | null>(null);

  const {
    orgBranchId,
    getOperateBranchApiCall,
    getPolicyTypeApiCall,
    getnomRelationApiCall,
    policyPlanApiCall,
  } = useNewPolicy();

  // ✅ useWatch (BEST instead of watch)
  const memberNo = useWatch({
    control: form.control,
    name: "memberNo",
  });

  const collId = useWatch({
    control: form.control,
    name: "collId",
  });

  const formPolicyType = useWatch({
    control: form.control,
    name: "policyType",
  });

  const amount = useWatch({
    control: form.control,
    name: "amount",
  });

  const roi = useWatch({
    control: form.control,
    name: "roi",
  });

  const plan = useWatch({
    control: form.control,
    name: "plan",
  });

  const applyPlanDetails = (planId: string) => {
    const selectedPlan = (policyPlan || []).find(
      (item: any) => String(item.Plan_Id) === String(planId),
    );
    if (!selectedPlan) return false;
    form.setValue(
      "term",
      `${selectedPlan.Duration ?? ""} ${selectedPlan.Unit_Name ?? ""}`.trim(),
    );
    form.setValue("roi", String(selectedPlan.Interest_Rate ?? ""));
    form.setValue("duration", String(selectedPlan.Duration ?? ""));
    return true;
  };

  useEffect(() => {
    if (!policy || !plan) return;
    if (!applyPlanDetails(plan) && (policyPlan || []).length > 0) {
      form.setValue("term", "");
      form.setValue("roi", "");
      form.setValue("duration", "");
    }
  }, [plan, policyPlan, policy]);

  useEffect(() => {
    if (!memberNo || memberNo.length < 6 || !orgBranchId) return;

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
    if (!policy) return;

    if (!String(collId ?? "").trim()) {
      lastCollId.current = "";
      form.setValue("collName", "");
      form.setValue("collAssocId", "");
      form.setValue("collMobile", "");
      form.setValue("collRank", "");
      return;
    }

    if (collId.length < 5 || !orgBranchId) return;

    // ❌ prevent duplicate calls
    if (lastCollId.current === collId) return;
    lastCollId.current = collId;

    // Cancel previous request (for future API enhancement)
    agentController.current?.abort();
    agentController.current = new AbortController();

    let stale = false;
    let done = false;
    const fetchAgent = async () => {
      try {
        const res = await getAgentNameApi(collId, orgBranchId.toString());
        done = true;
        if (stale) return;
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
        if (!stale && err.name !== "AbortError") {
          console.error("Error fetching agent name:", err);
          form.setValue("collName", "");
          form.setValue("collAssocId", "");
          form.setValue("collMobile", "");
          form.setValue("collRank", "");
        }
      }
    };

    fetchAgent();

    return () => {
      stale = true;
      if (!done) lastCollId.current = "";
      agentController.current?.abort();
    };
  }, [collId, orgBranchId, policy]);

  // =========================
  // 📊 MATURITY CALCULATION
  // =========================
  useEffect(() => {
    lastMaturityParams.current = "";
  }, [policy, open]);

  useEffect(() => {
    if (!formPolicyType || !amount || !roi || !duration || !plan || !policy)
      return;

    // ROI/duration are synced from the plan one render after the plan changes;
    // wait for that so the stale combination is never sent.
    const selectedPlan = (policyPlan || []).find(
      (item: any) => String(item.Plan_Id) === String(plan),
    );
    if (
      !selectedPlan ||
      String(selectedPlan.Interest_Rate ?? "") !== String(roi) ||
      String(selectedPlan.Duration ?? "") !== String(duration)
    )
      return;

    const maturityParams = `${formPolicyType}-${plan}-${amount}-${roi}-${duration}`;

    // ❌ prevent duplicate calls
    if (lastMaturityParams.current === maturityParams) return;
    lastMaturityParams.current = maturityParams;

    const isSavedPlanAndAmount =
      String(formPolicyType) === String(policy.Type_Cd ?? "") &&
      String(plan) === String(policy.Plan_Id ?? "") &&
      String(amount) === String(policy.Policy_Amount ?? "");
    if (isSavedPlanAndAmount) {
      form.setValue("maturityAmount", policy.Maturity_Amount ?? "");
      return;
    }

    // Cancel previous request (for future API enhancement)
    maturityController.current?.abort();
    maturityController.current = new AbortController();

    let stale = false;
    const calculateMaturity = async () => {
      try {
        const res = await calMaturityApi(
          formPolicyType.toString(),
          amount.toString(),
          roi.toString(),
          duration.toString(),
        );
        if (stale) return;
        if (res.status === 200 && res.data?.message === "Data Found") {
          form.setValue("maturityAmount", res.data.details);
        } else {
          form.setValue("maturityAmount", "");
        }
      } catch (err: any) {
        if (!stale && err.name !== "AbortError") {
          console.error("Error calculating maturity:", err);
          form.setValue("maturityAmount", "");
        }
      }
    };

    calculateMaturity();

    return () => {
      stale = true;
      maturityController.current?.abort();
    };
  }, [formPolicyType, plan, amount, roi, duration, policy, policyPlan]);

  // =========================
  // 📋 INITIAL DATA LOADING
  // =========================
  useEffect(() => {
    if (policy && orgBranchId) {
      getOperateBranchApiCall(orgBranchId.toString());
    }
    if (policy) {
      getPolicyTypeApiCall();
      getnomRelationApiCall();
    }
  }, [orgBranchId, policy]);

  useEffect(() => {
    if (policy && formPolicyType) {
      policyPlanApiCall(formPolicyType.toString());
    }
  }, [formPolicyType, policy]);

  if (!policy) return null;

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent
        showCloseButton={false}
        className="
          flex! flex-col! gap-0! p-0!
          w-full
          max-w-[calc(100vw-1rem)]
          xs:max-w-[calc(100vw-2rem)]
          sm:max-w-xl
          md:max-w-4xl
          lg:max-w-5xl
          xl:max-w-6xl
          max-h-[92dvh]
          rounded-2xl
          border-0
          overflow-hidden
        "
        style={{
          boxShadow:
            "0 24px 64px rgba(0,0,0,0.14), 0 4px 16px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.06)",
        }}
      >
        {/* ── HEADER ──────────────────────────────────────────────────────── */}
        <DialogHeader className="shrink-0 px-4 sm:px-5 pt-4 pb-3.5 border-b border-slate-100/80 bg-white">
          <div className="flex items-center gap-3 mb-2">
            <div
              className="h-10 w-10 rounded-2xl shrink-0 flex items-center justify-center text-[13px] font-bold text-white select-none"
              style={{
                background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                boxShadow: "0 2px 8px rgba(245,158,11,0.35)",
              }}
            >
              {policy?.Name
                ? policy.Name.trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((n: string) => n[0].toUpperCase())
                    .join("")
                : "P"}
            </div>

            <div className="min-w-0 flex-1">
              <DialogTitle className="text-[14.5px] sm:text-[15px] font-bold text-slate-800 leading-tight flex flex-wrap items-center gap-1.5">
                {policy?.Name || "Policy Details"}
                {policy?.Policy_Id && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-500 bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-100">
                    <FileText className="h-2.5 w-2.5" />#{policy.Policy_Id}
                  </span>
                )}
              </DialogTitle>
              <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1 truncate">
                <span className="font-mono">{policy?.Member_Code}</span>
                <ChevronRight className="h-2.5 w-2.5 shrink-0 opacity-50" />
                <span className="truncate">{policy?.Plan_Name}</span>
                {policy?.Policy_No && (
                  <span className="shrink-0 font-mono text-slate-300">
                    ({policy.Policy_No})
                  </span>
                )}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (editEnabled) {
                    form.reset();
                    applyPlanDetails(form.getValues("plan"));
                  }
                  setEditEnabled((v) => !v);
                }}
                className={`
                  inline-flex items-center gap-1.5 h-8 px-3 rounded-xl text-[11.5px] font-semibold
                  transition-all duration-200 select-none
                  ${
                    editEnabled
                      ? "bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200"
                      : "bg-amber-50 text-amber-600 hover:bg-amber-100 border border-amber-200"
                  }
                `}
              >
                {editEnabled ? (
                  <>
                    <X className="h-3 w-3" />
                    Cancel
                  </>
                ) : (
                  <>
                    <Pencil className="h-3 w-3" />
                    Edit
                  </>
                )}
              </button>
            </div>
          </div>
        </DialogHeader>

        {/* ── SCROLLABLE BODY --- */}
        <Form {...form}>
          <form
            onSubmit={handleSubmit(onFormSubmit)}
            className="flex flex-col min-h-0 flex-1 bg-slate-50/60"
          >
            <div
              className="flex-1 overflow-y-auto min-h-0"
              style={{ maxHeight: "calc(92dvh - 160px)" }}
            >
              <div className="px-3 sm:px-4 py-4 flex flex-col gap-3">
                {/* ── SECTION 1: Member Details ── */}
                <SectionCard
                  icon={<User size={18} />}
                  iconBg="bg-[#eaf3ff]"
                  iconColor="text-[#1560bd]"
                  title="Member Details"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField
                      control={form.control}
                      name="memberNo"
                      label="Member Number"
                      placeholder="Enter member number"
                      disabled={disabled}
                    />
                    {/* <InputField
                      control={form.control}
                      name="memberDememberNametails"
                      label="Member Details"
                      placeholder="Enter member details"
                    /> */}
                    <InputField
                      control={form.control}
                      name="memberName"
                      label="Member Name"
                      placeholder="Enter member name"
                      disabled={autoFilledDisabled}
                    />
                    <InputField
                      control={form.control}
                      name="membergurdainName"
                      label="Guardian Name"
                      placeholder="Enter guardian name"
                      disabled={autoFilledDisabled}
                    />
                    <TextareaField
                      control={form.control}
                      name="memberaddress"
                      label="Address"
                      placeholder="Enter address"
                      rows={3}
                      disabled={autoFilledDisabled}
                    />
                    <InputField
                      control={form.control}
                      name="membermobile"
                      label="Mobile"
                      placeholder="Enter mobile number"
                      disabled={autoFilledDisabled}
                    />

                    <InputField
                      control={form.control}
                      name="memberAge"
                      label="Age"
                      placeholder="Enter age"
                      disabled={autoFilledDisabled}
                    />

                    <InputField
                      control={form.control}
                      name="memberrefCode"
                      label="Reference Code"
                      placeholder="Enter reference code"
                      disabled={autoFilledDisabled}
                    />
                    <InputField
                      control={form.control}
                      name="memberrefName"
                      label="Reference Name"
                      placeholder="Enter reference name"
                      disabled={autoFilledDisabled}
                    />
                  </div>
                </SectionCard>

                {/* ── SECTION 2: Plan Details ── */}
                <SectionCard
                  icon={<FileText size={18} />}
                  iconBg="bg-orange-50"
                  iconColor="text-orange-500"
                  title="Plan Details"
                  subtitle="Policy Information"
                >
                  {editEnabled && (lockAmount || lockPolicyDate) && lockNotice && (
                    <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] font-medium text-amber-700">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{lockNotice}</span>
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <DatePicker
                      control={form.control}
                      name="policyDate"
                      label="Policy Date"
                      placeholder="Select policy date"
                      disabled={disabled || lockPolicyDate}
                      disablePastAndFuture={
                        !policyDateCurrentMonth && !allowFullEdit
                      }
                      disableFuture={policyDateCurrentMonth || allowFullEdit}
                      rules={
                        policyDateCurrentMonth && !lockPolicyDate
                          ? { validate: validateCurrentMonthDate }
                          : undefined
                      }
                    />
                    <DropdownField
                      control={form.control}
                      name="policyType"
                      label="Policy Type"
                      options={policyType || []}
                      optionLabelKey="Opt_Description"
                      optionValueKey="Opt_Code"
                      isSearch
                      disabled={disabled}
                    />
                    <DropdownField
                      control={form.control}
                      name="plan"
                      label="Plan"
                      options={policyPlan || []}
                      optionLabelKey="Plan_Name"
                      optionValueKey="Plan_Id"
                      disabled={disabled}
                    />

                    <InputField
                      control={form.control}
                      name="term"
                      label="Term"
                      placeholder="Enter term"
                      disabled={autoFilledDisabled}
                    />
                    <InputField
                      control={form.control}
                      name="roi"
                      label="ROI"
                      placeholder="Enter ROI"
                      disabled={autoFilledDisabled}
                    />
                    <InputField
                      control={form.control}
                      name="amount"
                      label="Amount"
                      type="number"
                      placeholder="Enter amount"
                      disabled={disabled || lockAmount}
                      isBlurUpdate
                    />
                    <InputField
                      control={form.control}
                      name="maturityAmount"
                      label="Maturity Amount"
                      type="number"
                      placeholder="Enter maturity amount"
                      disabled={autoFilledDisabled}
                    />
                    <DropdownField
                      control={form.control}
                      name="branch"
                      label="Branch"
                      options={operateBranchData || []}
                      optionLabelKey="Branch_Name"
                      optionValueKey="Branch_Id"
                      isSearch={true}
                      disabled={disabled}
                    />
                  </div>
                </SectionCard>

                {/* ── SECTION 4: 2nd Application Details ── */}
                <SectionCard
                  icon={<UserPlus size={18} />}
                  iconBg="bg-green-50"
                  iconColor="text-green-500"
                  title="2nd Application Details"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField
                      control={form.control}
                      name="appliName"
                      label="Name"
                      placeholder="Enter applicant name"
                      disabled={disabled}
                    />
                    <InputField
                      control={form.control}
                      name="appliAge"
                      label="Age"
                      type="number"
                      placeholder="Enter age"
                      disabled={disabled}
                    />
                    <DropdownField
                      control={form.control}
                      name="appliRelation"
                      label="Relation"
                      options={relationData || []}
                      optionLabelKey="Opt_Description"
                      optionValueKey="Opt_Code"
                      isSearch={true}
                      disabled={disabled}
                    />
                  </div>
                </SectionCard>

                {/* ── SECTION 5: Nominee Details ── */}
                <SectionCard
                  icon={<ShieldCheck size={18} />}
                  iconBg="bg-pink-50"
                  iconColor="text-pink-500"
                  title="Nominee Details"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField
                      control={form.control}
                      name="nomiName"
                      label="Name"
                      placeholder="Enter nominee name"
                      disabled={disabled}
                    />
                    <InputField
                      control={form.control}
                      name="nomiAge"
                      label="Age"
                      type="number"
                      placeholder="Enter age"
                      disabled={disabled}
                    />
                    <DropdownField
                      control={form.control}
                      name="nomiRelation"
                      label="Relation"
                      options={relationData || []}
                      optionLabelKey="Opt_Description"
                      optionValueKey="Opt_Code"
                      isSearch={true}
                      disabled={disabled}
                    />
                    {/* <InputField
                    control={form.control}
                    name="nomiMobile"
                    label="Mobile"
                    placeholder="Enter mobile number"
                    disabled={disabled}
                  /> */}
                  </div>
                </SectionCard>

                {/* ── SECTION 6: Collector Details ── */}
                <div className="lg:col-span-2">
                  <SectionCard
                    icon={<Users size={18} />}
                    iconBg="bg-indigo-50"
                    iconColor="text-indigo-500"
                    title="Collector Details"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <InputField
                        control={form.control}
                        name="collId"
                        label="Collector Id"
                        placeholder="Enter collector ID"
                        disabled={disabled}
                      />
                      <InputField
                        control={form.control}
                        name="collName"
                        label="Collector Name"
                        placeholder="Enter collector name"
                        disabled={disabled}
                      />
                      <InputField
                        control={form.control}
                        name="collMobile"
                        label="Mobile No"
                        placeholder="Enter mobile number"
                        disabled={disabled}
                      />
                      <InputField
                        control={form.control}
                        name="collRank"
                        label="Rank"
                        placeholder="Enter rank"
                        disabled={disabled}
                      />
                    </div>
                  </SectionCard>
                </div>
                {/* ── SECTION 7: Payment Details (Full Width) ── */}
                <div className="lg:col-span-2">
                  <SectionCard
                    icon={<CreditCard size={18} />}
                    iconBg="bg-emerald-50"
                    iconColor="text-emerald-500"
                    title="Payment Details"
                  >
                    <div className="space-y-4">
                      <RadioField
                        control={form.control}
                        name="payMode"
                        label="Mode"
                        options={[
                          { value: "online", label: "Online" },
                          { value: "cash", label: "Cash" },
                        ]}
                        orientation="horizontal"
                        disabled={disabled}
                      />

                      {/* QR Code Display */}
                      {payMode === "online" && (
                        <div className="flex flex-col items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
                          <img
                            src="/upiimg.jpeg"
                            alt="YES Bank UPI QR Code – Scan & Pay"
                            className="w-56 rounded-xl border border-blue-100 shadow-sm object-contain"
                          />
                          <div className="text-center space-y-0.5">
                            <p className="text-xs font-semibold text-blue-800">
                              Scan & Pay via UPI
                            </p>
                            <p className="text-[11px] text-blue-600 font-mono">
                              yespay.bizsbiz166482@yesbankltd
                            </p>
                          </div>
                        </div>
                      )}

                      {payMode === "online" && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <InputField
                            control={form.control}
                            name="traId"
                            label="Transaction Id"
                            placeholder="Enter transaction ID"
                            disabled={disabled}
                          />
                          <DatePicker
                            control={form.control}
                            name="traDate"
                            label="Transaction Date"
                            placeholder="Select transaction date"
                            disabled={disabled}
                          />
                        </div>
                      )}
                    </div>
                  </SectionCard>
                </div>
              </div>
            </div>

            {/* ── FOOTER ── */}
            <div className="flex-shrink-0 px-3 sm:px-4 py-3 border-t border-slate-200/80 bg-white">
              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="h-9 px-4 text-[12.5px] font-semibold"
                >
                  Cancel
                </Button>
                {editEnabled && (
                  <Button
                    type="submit"
                    disabled={!form.formState.isDirty || loadingUpdate}
                    className="h-9 px-4 text-[12.5px] font-semibold bg-linear-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white"
                  >
                    <Save className="h-3.5 w-3.5 mr-1.5" />
                    Update Policy
                  </Button>
                )}
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
