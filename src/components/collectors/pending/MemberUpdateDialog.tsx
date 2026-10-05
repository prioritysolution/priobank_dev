"use client";

import { useEffect, useState, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Form } from "@/src/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import {
  Pencil,
  Save,
  X,
  User,
  Building2,
  Phone,
  CreditCard,
  Users,
  ChevronRight,
  BadgeCheck,
  Hash,
  GitBranch,
  Calendar,
  Fingerprint,
  BadgeIndianRupee,
  QrCode,
} from "lucide-react";
import InputField from "@/src/common/formFields/InputField";
import DropdownField from "@/src/common/formFields/DropdownField";
import dayjs from "dayjs";
import { CollectorRow } from "@/src/container/collectors/pending/PendingTypes";
import RadioField from "@/src/common/formFields/RadioFields";
import { useSelector, useDispatch } from "react-redux";
import {
  getDistListApi,
  getStateListApi,
  getnomRelationApi,
} from "@/src/container/members/addNew/AddNewApi";
import {
  getAgentNameApi,
  getBankDetailsApi,
} from "@/src/container/collectors/addNew/AddNewApi";
import {
  setDistList,
  setStateList,
  setNomRelation,
} from "@/src/container/members/addNew/AddNewReducer";
import getCookieData from "@/src/utils/getCookieData";
import { cn } from "@/src/lib/utils";
import toast from "react-hot-toast";
import {
  IFSC_LENGTH,
  isValidIfsc,
  normalizeIfsc,
} from "@/src/utils/bankDetails";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";
import IntroducerSearchFormInput from "@/src/common/form/IntroducerSearchForm";
import { DatePicker } from "@/src/common/formFields/DatePicker";

interface DialogFormValues {
  Name: string;
  Guardian_Name: string;
  DoB: any;
  Adm_Date: any;
  Gender: string | number;
  Mobile: string;
  EMail: string;
  Occupation: string;
  Annual_Income: string;
  Village: string;
  PO: string;
  PIN: string;
  PAN_No: string;
  Aadhaar_No: string;
  Nominee_Name: string;
  Nominee_Mobile: string;
  Bank_IFSC: string;
  Bank_Name: string;
  Bank_Branch: string;
  Holder_Name: string;
  Account_No: string;
  Mem_Fees: string;
  Join_Fees: string;
  Age: string;
  Relation_Cd: string;
  distId: string;
  stateId: string;
  Branch_Id: string;
  Org_Br_Name: string;
  Coll_Code: string;
  Member_Code: string;
  Join_Rank: string;
  Agent_Code: string;
  Agent_Name: string;
  Br_Code: string;
  Rank_Id: string;
  Ref_Id: string;
  paidMode: string;
  transNo: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  member: CollectorRow | null;
  onUpdate: (data: any) => void;
  loadingUpdate: boolean;
}

// ─── Section color palette ────────────────────────────────────────────────────
type SectionColor = "indigo" | "teal" | "violet" | "amber" | "rose";

const PALETTE: Record<
  SectionColor,
  {
    strip: string;
    dot: string;
    iconBg: string;
    iconColor: string;
    label: string;
    border: string;
  }
> = {
  indigo: {
    strip: "bg-gradient-to-r from-indigo-500/8 to-indigo-400/3",
    dot: "bg-indigo-400",
    iconBg: "bg-indigo-50",
    iconColor: "text-indigo-500",
    label: "text-indigo-600",
    border: "border-indigo-100/60",
  },
  teal: {
    strip: "bg-gradient-to-r from-teal-500/8 to-teal-400/3",
    dot: "bg-teal-400",
    iconBg: "bg-teal-50",
    iconColor: "text-teal-500",
    label: "text-teal-600",
    border: "border-teal-100/60",
  },
  violet: {
    strip: "bg-gradient-to-r from-violet-500/8 to-violet-400/3",
    dot: "bg-violet-400",
    iconBg: "bg-violet-50",
    iconColor: "text-violet-500",
    label: "text-violet-600",
    border: "border-violet-100/60",
  },
  amber: {
    strip: "bg-gradient-to-r from-amber-500/8 to-amber-400/3",
    dot: "bg-amber-400",
    iconBg: "bg-amber-50",
    iconColor: "text-amber-500",
    label: "text-amber-600",
    border: "border-amber-100/60",
  },
  rose: {
    strip: "bg-gradient-to-r from-rose-500/8 to-rose-400/3",
    dot: "bg-rose-400",
    iconBg: "bg-rose-50",
    iconColor: "text-rose-500",
    label: "text-rose-600",
    border: "border-rose-100/60",
  },
};

// ─── SectionCard ──────────────────────────────────────────────────────────────
const SectionCard = ({
  icon: Icon,
  label,
  children,
  color = "indigo",
}: {
  icon: any;
  label: string;
  children: React.ReactNode;
  color?: SectionColor;
}) => {
  const c = PALETTE[color];
  return (
    <div
      className={`rounded-2xl border ${c.border} bg-white overflow-hidden`}
      style={{
        boxShadow: "0 1px 6px rgba(0,0,0,0.05), 0 0 0 1px rgba(0,0,0,0.03)",
      }}
    >
      <div
        className={`${c.strip} flex items-center gap-3 px-4 py-3 border-b ${c.border}`}
      >
        <div
          className={`${c.iconBg} ${c.iconColor} h-7 w-7 rounded-xl flex items-center justify-center flex-shrink-0`}
        >
          <Icon className="h-3.5 w-3.5" strokeWidth={2.2} />
        </div>
        <span
          className={`text-[11px] font-extrabold tracking-[0.1em] uppercase ${c.label}`}
        >
          {label}
        </span>
        <div
          className={`ml-auto h-1.5 w-1.5 rounded-full ${c.dot} opacity-70`}
        />
      </div>
      <div
        className="p-4 grid grid-cols-1 sm:grid-cols-2"
        style={{ columnGap: "16px", rowGap: "16px" }}
      >
        {children}
      </div>
    </div>
  );
};

// ─── PillRadio ──────────────────────────────────────────────────────────────
function PillRadio({
  value,
  currentValue,
  label,
  icon: Icon,
  activeClass,
  onChange,
  disabled = false,
}: {
  value: string;
  currentValue: string;
  label: string;
  icon: React.ElementType;
  activeClass: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  const isSelected = value === currentValue;
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange(value)}
      disabled={disabled}
      className={cn(
        "flex flex-1 items-center justify-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-semibold transition-all duration-150",
        isSelected
          ? activeClass
          : disabled
            ? "border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed"
            : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50",
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}

// ─── Identity Banner ──────────────────────────────────────────────────────────
// Polished glassmorphic card with 4 stat chips — mobile stacks 2×2, desktop 4×1
const IdentityBanner = ({ member }: { member: CollectorRow }) => {
  const chips = [
    {
      icon: Fingerprint,
      label: "Collector Code",
      value: member.Coll_Code ?? "—",
      accent: "text-cyan-600",
      iconBg: "bg-cyan-50",
      iconColor: "text-cyan-400",
    },
    {
      icon: GitBranch,
      label: "Branch",
      value: member.Org_Br_Name ?? "—",
      accent: "text-teal-600",
      iconBg: "bg-teal-50",
      iconColor: "text-teal-400",
    },
    {
      icon: Calendar,
      label: "Branch Code",
      value: member.Br_Code ?? "—",
      accent: "text-amber-600",
      iconBg: "bg-amber-50",
      iconColor: "text-amber-400",
    },
    {
      icon: Hash,
      label: "Rank",
      value: member.Join_Rank ?? "—",
      accent: "text-rose-600",
      iconBg: "bg-rose-50",
      iconColor: "text-rose-400",
    },
  ];

  return (
    <div
      className="relative rounded-2xl overflow-hidden border border-indigo-100/80 w-full"
      style={{
        background:
          "linear-gradient(135deg, #eef2ff 0%, #f0f4ff 40%, #f7f8ff 100%)",
        boxShadow:
          "0 2px 12px rgba(99,102,241,0.10), 0 1px 3px rgba(99,102,241,0.06), inset 0 1px 0 rgba(255,255,255,0.9)",
      }}
    >
      {/* Top accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-[2.5px] rounded-t-2xl"
        style={{
          background:
            "linear-gradient(90deg, #6366f1, #8b5cf6, #06b6d4, #f59e0b)",
        }}
      />

      {/* Chips grid */}
      <div className="relative grid grid-cols-2 sm:grid-cols-4 gap-px p-0.5 pt-[calc(0.125rem+2.5px)]">
        {chips.map(
          ({ icon: Icon, label, value, accent, iconBg, iconColor }, idx) => (
            <div
              key={label}
              className="relative flex flex-col gap-1.5 px-3 py-3 bg-white/60 backdrop-blur-sm"
              style={{
                borderRadius:
                  idx === 0
                    ? "12px 0 0 12px"
                    : idx === chips.length - 1
                      ? "0 12px 12px 0"
                      : "0",
              }}
            >
              {/* Divider line between chips (desktop) */}
              {idx > 0 && (
                <div className="hidden sm:block absolute left-0 top-3 bottom-3 w-px bg-indigo-100/70" />
              )}

              <div className="flex items-center gap-1.5">
                <div
                  className={`h-5 w-5 rounded-lg ${iconBg} ${iconColor} flex items-center justify-center flex-shrink-0`}
                >
                  <Icon className="h-2.5 w-2.5" strokeWidth={2.5} />
                </div>
                <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400 leading-none">
                  {label}
                </span>
              </div>

              <span
                className={`text-[13px] font-bold leading-tight truncate ${accent} font-mono`}
                title={String(value)}
              >
                {value}
              </span>
            </div>
          ),
        )}
      </div>
    </div>
  );
};

// ─── Avatar initials ──────────────────────────────────────────────────────────
const CollectorAvatar = ({ name }: { name?: string }) => {
  const initials = name
    ? name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join("")
    : "?";
  return (
    <div
      className="h-10 w-10 rounded-2xl shrink-0 flex items-center justify-center text-[13px] font-bold text-white select-none"
      style={{
        background: "linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)",
        boxShadow: "0 2px 8px rgba(6,182,212,0.35)",
      }}
    >
      {initials}
    </div>
  );
};

// ─── Main Dialog ──────────────────────────────────────────────────────────────
const MemberUpdateDialog = ({ open, onClose, member, onUpdate, loadingUpdate }: Props) => {
  const StateList = useSelector((state: any) => state.addNewSlice.StateList);
  const DistList = useSelector((state: any) => state.addNewSlice.DistList);
  const NomRelation = useSelector(
    (state: any) => state.addNewSlice.NomRelation,
  );
  const OperateBranch = useSelector(
    (state: any) => state.addNewSlice.OperateBranch,
  );
  // const Rank = useSelector((state: any) => state.addNewCollectorSlice.Rank);
  const Rank = useSelector((state: any) => state.collectorPendingSlice.Rank);

  // console.log("Rank", Rank);

  const dispatch = useDispatch();
  const [editEnabled, setEditEnabled] = useState(false);
  const [onOpenModal, setOnOpenModal] = useState(false);

  const form = useForm<DialogFormValues>({
    defaultValues: {
      Name: "",
      Guardian_Name: "",
      DoB: null,
      Adm_Date: null,
      Gender: "",
      Mobile: "",
      EMail: "",
      Occupation: "",
      Annual_Income: "",
      Village: "",
      PO: "",
      PIN: "",
      PAN_No: "",
      Aadhaar_No: "",
      Nominee_Name: "",
      Nominee_Mobile: "",
      Bank_IFSC: "",
      Bank_Name: "",
      Bank_Branch: "",
      Holder_Name: "",
      Account_No: "",
      Mem_Fees: "",
      Join_Fees: "",
      Age: "",
      Relation_Cd: "",
      distId: "",
      stateId: "",
      Branch_Id: "",
      Org_Br_Name: "",
      Coll_Code: "",
      Member_Code: "",
      Join_Rank: "",
      Agent_Code: "",
      Agent_Name: "",
      Br_Code: "",
      Rank_Id: "",
      Ref_Id: "",
      paidMode: "",
      transNo: "",
    },
  });

  useEffect(() => {
    if (member) {
      form.reset({
        Name: member.Name ?? "",
        Guardian_Name: member.Guardian_Name ?? "",
        DoB: member.DoB ? dayjs(member.DoB) : null,
        Adm_Date: member.Adm_Date ? dayjs(member.Adm_Date) : null,
        Gender:
          member.Gender === 1 || member.Gender === "M"
            ? "Male"
            : member.Gender === 2 || member.Gender === "F"
              ? "Female"
              : member.Gender === 3 || member.Gender === "O"
                ? "Other"
                : (member.Gender ?? ""),
        Mobile: member.Mobile ?? "",
        EMail: member.EMail ?? "",
        Occupation: member.Occupation ?? "",
        Annual_Income: member.Annual_Income ?? "",
        Village: member.Village ?? "",
        PO: member.PO ?? "",
        PIN: member.PIN ?? "",
        PAN_No: member.PAN_No ?? "",
        Aadhaar_No: member.Aadhaar_No ?? "",
        Nominee_Name: member.Nominee_Name ?? "",
        Nominee_Mobile: member.Nominee_Mobile ?? "",
        Bank_IFSC: member.Bank_IFSC ?? "",
        Bank_Name: member.Bank_Name ?? "",
        Bank_Branch: member.Bank_Branch ?? "",
        Holder_Name: member.Holder_Name ?? "",
        Account_No: member.Account_No ?? "",

        Mem_Fees: member.Mem_Fees?.toString() ?? "",
        Join_Fees: member.Join_Fees?.toString() ?? "",
        Age: member.Age ?? "",
        Relation_Cd: member.Relation_Cd?.toString() ?? "",
        distId: member.Dist_Cd?.toString() ?? "",
        stateId: member.State_Cd?.toString() ?? "",
        Branch_Id: member.Branch_Id?.toString() ?? "",
        Org_Br_Name: member.Org_Br_Name ?? "",
        Coll_Code: member.Coll_Code ?? "",
        Member_Code: member.Member_Code ?? "",
        Join_Rank: member.Join_Rank ?? "",
        Rank_Id: member.Rank_Id?.toString() ?? "",
        Agent_Code: member.Agent_Code ?? "",
        Agent_Name: member.Agent_Name ?? "",
        Br_Code: member.Br_Code ?? "",
        Ref_Id: member.Ref_Id?.toString() ?? "",
        paidMode:
          member.Trans_Mode === 1
            ? "Cash"
            : member.Trans_Mode === 2
              ? "UPI"
              : "",
        transNo: member.Ref_TNo ?? "",
      });
      setEditEnabled(false);
    }
  }, [member, form]);

  // Fetch states when dialog opens
  useEffect(() => {
    if (open) {
      fetchStates();
      fetchNomRelations();
    }
  }, [open]);

  // Fetch agent name when agent code changes
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  useEffect(() => {
    if (typeof window !== undefined) {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");

      setOrgBranchId(cookieBranchId);
    }
  }, []);

  // ✅ useWatch (BEST instead of watch)
  const agentCode = useWatch({
    control: form.control,
    name: "Agent_Code",
  });

  const bankIfsc = useWatch({
    control: form.control,
    name: "Bank_IFSC",
  });

  const stateId = useWatch({
    control: form.control,
    name: "stateId",
  });

  // ✅ prevent duplicate calls
  const lastAgentCode = useRef("");
  const lastBankIfsc = useRef("");

  // =========================
  // 📍 DISTRICT FETCHING
  // =========================
  useEffect(() => {
    if (stateId) {
      fetchDistricts(stateId);
    } else {
      dispatch(setDistList([]));
    }
  }, [stateId, dispatch]);

  // =========================
  // 🔍 AGENT SEARCH
  // =========================
  useEffect(() => {
    if (!agentCode || agentCode.length < 0 || !orgBranchId || !member) return;

    // // Cancel previous request (for future API enhancement)
    // const controller = new AbortController();

    const fetchAgent = async () => {
      try {
        const res = await getAgentNameApi(agentCode, orgBranchId!.toString());
        if (res?.data?.message === "Success") {
          form.setValue(
            "Ref_Id",
            res?.data?.details?.[0]?.Assoc_Id?.toString() || "",
          );
          form.setValue("Agent_Name", res?.data?.details?.[0]?.Name || "");
        } else {
          toast.error(res?.data?.details);
          form.setValue("Ref_Id", "");
          form.setValue("Agent_Name", "");
        }
      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error("Error fetching agent name:", err);
          form.setValue("Ref_Id", "");
          form.setValue("Agent_Name", "");
        }
      }
    };

    fetchAgent();

    // return () => controller.abort();
  }, [agentCode, orgBranchId, member]);

  // =========================
  // 🏦 BANK SEARCH
  // =========================
  useEffect(() => {
    const ifsc = normalizeIfsc(bankIfsc);
    const isUserEdit = ifsc !== normalizeIfsc(member?.Bank_IFSC);

    if (!isValidIfsc(ifsc)) {
      if (isUserEdit && ifsc.length >= IFSC_LENGTH) {
        form.setValue("Bank_Name", "");
        form.setValue("Bank_Branch", "");
        toast.error("Enter a valid 11-character IFSC code", { id: "ifsc-error" });
      }
      return;
    }

    // ❌ prevent duplicate calls
    if (lastBankIfsc.current === ifsc) return;
    lastBankIfsc.current = ifsc;

    let cancelled = false;

    const fetchBank = async () => {
      try {
        const res = await getBankDetailsApi(ifsc);
        if (cancelled) return;

        if (res?.status === 200) {
          form.setValue("Bank_Name", (res?.data as any)?.bank_name || "");
          form.setValue("Bank_Branch", (res?.data as any)?.branch_name || "");
        }
      } catch (err) {
        if (cancelled) return;
        lastBankIfsc.current = "";
        if (isUserEdit) {
          form.setValue("Bank_Name", "");
          form.setValue("Bank_Branch", "");
          toast.error(getApiErrorMessage(err, "Invalid IFSC code"), {
            id: "ifsc-error",
          });
        }
      }
    };

    fetchBank();

    return () => {
      cancelled = true;
      lastBankIfsc.current = "";
    };
  }, [bankIfsc]);

  const fetchNomRelations = async () => {
    try {
      const res = await getnomRelationApi();
      if (res?.status === 200) {
        dispatch(setNomRelation(res?.data.details || []));
      }
    } catch (error) {
      dispatch(setNomRelation([]));
      console.error("Error fetching nom relations:", error);
    }
  };

  const fetchStates = async () => {
    try {
      const res = await getStateListApi();
      if (res?.status === 200) {
        dispatch(setStateList(res?.data?.details || []));
      }
    } catch (error) {
      dispatch(setStateList([]));
      console.error("Error fetching states:", error);
    }
  };

  const fetchDistricts = async (stateId: string) => {
    try {
      const res = await getDistListApi(stateId);
      if (res?.status === 200) {
        dispatch(setDistList(res?.data.data || []));
      }
    } catch (error) {
      dispatch(setDistList([]));
      console.error("Error fetching districts:", error);
    }
  };

  const handleClose = () => {
    form.reset();
    lastAgentCode.current = "";
    lastBankIfsc.current = "";
    setEditEnabled(false);
    onClose();
  };
  const onSubmit = (data: DialogFormValues) => {
    const submitData = {
      ...data,
      State_Cd: data.stateId,
      Dist_Cd: data.distId,
      Gender:
        data.Gender === "Male"
          ? 1
          : data.Gender === "Female"
            ? 2
            : data.Gender === "Other"
              ? 3
              : data.Gender,
    };
    onUpdate({ ...member, ...submitData });
    setEditEnabled(false);
  };

  // Calculate age based on date of birth
  useEffect(() => {
    if (!member) return;

    const subscription = form.watch((value, { name }) => {
      if (name === "DoB" && value.DoB) {
        const birthDate = new Date(value.DoB);
        const today = new Date();
        let calculatedAge = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();

        if (
          monthDiff < 0 ||
          (monthDiff === 0 && today.getDate() < birthDate.getDate())
        ) {
          calculatedAge--;
        }

        form.setValue("Age", calculatedAge.toString());
      }
    });

    return () => subscription.unsubscribe();
  }, [form, member]);

  if (!member) return null;
  const disabled = !editEnabled;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent
        showCloseButton={false}
        className="
            !flex !flex-col !gap-0 !p-0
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
        <DialogHeader className="flex-shrink-0 px-4 sm:px-5 pt-4 pb-3.5 border-b border-slate-100/80 bg-white">
          <div className="flex items-center gap-3 mb-2">
            <CollectorAvatar name={member.Name} />

            <div className="min-w-0 flex-1">
              <DialogTitle className="text-[14.5px] sm:text-[15px] font-bold text-slate-800 leading-tight flex flex-wrap items-center gap-1.5">
                {member.Name || "Collector Details"}
                {member.Assoc_Id && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-cyan-500 bg-cyan-50 px-1.5 py-0.5 rounded-md border border-cyan-100">
                    <BadgeCheck className="h-2.5 w-2.5" />#{member.Assoc_Id}
                  </span>
                )}
              </DialogTitle>
              <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1 truncate">
                <span className="font-mono">{member.Coll_Code}</span>
                <ChevronRight className="h-2.5 w-2.5 shrink-0 opacity-50" />
                <span className="truncate">{member.Org_Br_Name}</span>
                {member.Br_Code && (
                  <span className="shrink-0 font-mono text-slate-300">
                    ({member.Br_Code})
                  </span>
                )}
              </p>
            </div>

            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (editEnabled) form.reset();
                  setEditEnabled((v) => !v);
                }}
                className={`
                  inline-flex items-center gap-1.5 h-8 px-3 rounded-xl text-[11.5px] font-semibold
                  transition-all duration-200 select-none
                  ${
                    editEnabled
                      ? "bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200"
                      : "bg-cyan-50 text-cyan-600 hover:bg-cyan-100 border border-cyan-200"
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
              <button
                type="button"
                onClick={handleClose}
                className="h-8 w-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all duration-150"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </DialogHeader>

        {/* ── SCROLLABLE BODY ─────────────────────────────────────────────── */}
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col min-h-0 flex-1 bg-slate-50/60"
          >
            <div
              className="flex-1 overflow-y-auto min-h-0"
              style={{ maxHeight: "calc(92dvh - 160px)" }}
            >
              <div className="px-3 sm:px-4 py-4 flex flex-col gap-3">
                {/* ── ✨ Identity Banner — polished glassmorphic chip row ── */}
                <IdentityBanner member={member} />

                {/* ── Membership Details ── */}
                <SectionCard
                  icon={Calendar}
                  label="Membership Details"
                  color="indigo"
                >
                  <DatePicker
                    control={form.control}
                    name="Adm_Date"
                    label="Membership Date"
                    disabled={disabled}
                    placeholder="Select membership date"
                    disablePastAndFuture={true}
                    isRequired={true}
                  />
                  <DropdownField
                    control={form.control}
                    name="Branch_Id"
                    label="Branch"
                    disabled={disabled}
                    options={OperateBranch}
                    optionLabelKey="Branch_Name"
                    optionValueKey="Branch_Id"
                    sortValue="Branch_Id"
                    isSearch
                    isRequired={true}
                  />
                </SectionCard>

                {/* ── Personal ── */}
                <SectionCard
                  icon={User}
                  label="Personal Information"
                  color="indigo"
                >
                  <InputField
                    control={form.control}
                    name="Name"
                    label="Full Name"
                    disabled={disabled}
                    placeholder="Enter full name"
                    isUpper={true}
                    isRequired={true}
                  />
                  <InputField
                    control={form.control}
                    name="Guardian_Name"
                    label="Guardian Name"
                    disabled={disabled}
                    placeholder="Guardian / father name"
                    isUpper={true}
                    isRequired={true}
                  />

                  <DatePicker
                    control={form.control}
                    name="DoB"
                    label="Date Of Birth"
                    disabled={disabled}
                    placeholder="Select date of birth"
                    disableFuture={true}
                    isManualInput={true}
                  />
                  <InputField
                    control={form.control}
                    name="Age"
                    label="Age"
                    disabled={disabled}
                    placeholder="Age (calculated)"
                    type="number"
                  />
                  <RadioField
                    control={form.control}
                    name="Gender"
                    label="Gender"
                    disabled={disabled}
                    options={[
                      { value: "Male", label: "Male" },
                      { value: "Female", label: "Female" },
                      { value: "Other", label: "Other" },
                    ]}
                    orientation="horizontal"
                    isRequired={true}
                  />
                  <InputField
                    control={form.control}
                    name="Occupation"
                    label="Occupation"
                    disabled={disabled}
                    placeholder="Occupation"
                    isUpper={true}
                  />
                  <InputField
                    control={form.control}
                    name="Annual_Income"
                    label="Annual Income (₹)"
                    disabled={disabled}
                    placeholder="Annual income"
                    type="number"
                  />
                </SectionCard>

                {/* ── Introducer Details ── */}
                <SectionCard
                  icon={Calendar}
                  label="Introducer Details"
                  color="teal"
                >
                  {/* <InputField
                    control={form.control}
                    name="Agent_Code"
                    label="Introducer Code"
                    disabled={disabled}
                    placeholder="Introducer code"
                  /> */}
                  <IntroducerSearchFormInput
                    formMethod={form}
                    name="Agent_Code"
                    onOpenModal={onOpenModal}
                    setonOpenModal={setOnOpenModal}
                    isRequired={true}
                  />
                  <InputField
                    control={form.control}
                    name="Agent_Name"
                    label="Introducer Name"
                    disabled={true}
                    placeholder="Introducer name"
                    isUpper={true}
                    isRequired={true}
                  />

                  <DropdownField
                    control={form.control}
                    name="Rank_Id"
                    label="Rank"
                    disabled={disabled}
                    options={Rank}
                    optionLabelKey="Name"
                    optionValueKey="Rank_Id"
                    sortValue="Rank_Id"
                    isSearch
                    isRequired={true}
                  />
                </SectionCard>

                {/* ── Contact ── */}
                <SectionCard icon={Phone} label="Contact Details" color="teal">
                  <InputField
                    control={form.control}
                    name="Mobile"
                    label="Mobile"
                    disabled={disabled}
                    placeholder="10-digit mobile"
                    type="number"
                    isRequired={true}
                  />
                  <InputField
                    control={form.control}
                    name="EMail"
                    label="Email"
                    type="email"
                    disabled={disabled}
                    placeholder="email@example.com"
                  />
                  <InputField
                    control={form.control}
                    name="Village"
                    label="Village"
                    disabled={disabled}
                    placeholder="Village / locality"
                    isUpper={true}
                    isRequired={true}
                  />
                  <InputField
                    control={form.control}
                    name="PO"
                    label="Post Office"
                    disabled={disabled}
                    placeholder="Post office"
                    isUpper={true}
                  />
                  <InputField
                    control={form.control}
                    name="PIN"
                    label="PIN Code"
                    disabled={disabled}
                    placeholder="6-digit PIN"
                  />
                  <DropdownField
                    control={form.control}
                    name="stateId"
                    label="State"
                    disabled={disabled}
                    options={StateList}
                    optionLabelKey="State_Name"
                    optionValueKey="State_Id"
                    isSearch
                    isRequired={true}
                  />
                  <DropdownField
                    control={form.control}
                    name="distId"
                    label="District"
                    disabled={disabled}
                    options={DistList}
                    optionLabelKey="Dist_Name"
                    optionValueKey="Dist_Id"
                    isSearch
                    isRequired={true}
                  />
                </SectionCard>

                {/* ── Fees ── */}
                <SectionCard
                  icon={CreditCard}
                  label="Fee Details"
                  color="violet"
                >
                  <InputField
                    control={form.control}
                    name="Join_Fees"
                    label="Registration Fees"
                    disabled={disabled}
                    placeholder="Registration fees"
                  />
                  <InputField
                    control={form.control}
                    name="Mem_Fees"
                    label="Share"
                    disabled={disabled}
                    placeholder="Share fees"
                  />
                </SectionCard>

                {/* ── KYC ── */}
                <SectionCard
                  icon={CreditCard}
                  label="KYC Documents"
                  color="violet"
                >
                  <InputField
                    control={form.control}
                    name="PAN_No"
                    label="PAN Number"
                    disabled={disabled}
                    placeholder="ABCDE1234F"
                  />
                  <InputField
                    control={form.control}
                    name="Aadhaar_No"
                    label="Aadhaar Number"
                    disabled={disabled}
                    placeholder="12-digit Aadhaar"
                  />
                </SectionCard>

                {/* ── Nominee ── */}
                <SectionCard icon={Users} label="Nominee Details" color="amber">
                  <InputField
                    control={form.control}
                    name="Nominee_Name"
                    label="Nominee Name"
                    disabled={disabled}
                    placeholder="Nominee full name"
                    isUpper={true}
                  />
                  <InputField
                    control={form.control}
                    name="Nominee_Mobile"
                    label="Nominee Mobile"
                    disabled={disabled}
                    placeholder="Nominee mobile"
                    type="number"
                  />
                  <DropdownField
                    control={form.control}
                    name="Relation_Cd"
                    label="Relation"
                    disabled={disabled}
                    options={NomRelation}
                    optionLabelKey="Opt_Description"
                    optionValueKey="Opt_Code"
                    sortValue="Opt_Code"
                    isSearch
                  />
                </SectionCard>

                {/* ── Bank ── */}
                <SectionCard icon={Building2} label="Bank Details" color="rose">
                  <InputField
                    control={form.control}
                    name="Bank_IFSC"
                    label="IFSC Code"
                    disabled={disabled}
                    placeholder="Bank IFSC code"
                    isUpper={true}
                  />
                  <InputField
                    control={form.control}
                    name="Bank_Name"
                    label="Bank Name"
                    disabled={true}
                    placeholder="Bank name"
                    isUpper={true}
                  />
                  <InputField
                    control={form.control}
                    name="Bank_Branch"
                    label="Bank Branch"
                    disabled={true}
                    placeholder="Branch name"
                    isUpper={true}
                  />
                  <InputField
                    control={form.control}
                    name="Holder_Name"
                    label="Account Holder"
                    disabled={disabled}
                    placeholder="Account holder name"
                    isUpper={true}
                  />
                  <InputField
                    control={form.control}
                    name="Account_No"
                    label="Account No"
                    disabled={disabled}
                    placeholder="Bank account number"
                    isUpper={true}
                  />
                </SectionCard>

                {/* ── Payment Details (read-only) ── */}
                <SectionCard
                  icon={CreditCard}
                  label="Payment Details"
                  color="violet"
                >
                  <div className="space-y-2">
                    <label className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                      Payment Mode
                    </label>
                    <div className="flex gap-3">
                      <PillRadio
                        value="UPI"
                        currentValue={form.watch("paidMode")}
                        label="UPI"
                        icon={QrCode}
                        activeClass="border-violet-400 bg-violet-50 text-violet-700 shadow-sm"
                        onChange={() => {}}
                        disabled={true}
                      />
                      <PillRadio
                        value="Cash"
                        currentValue={form.watch("paidMode")}
                        label="Cash"
                        icon={BadgeIndianRupee}
                        activeClass="border-violet-400 bg-violet-50 text-violet-700 shadow-sm"
                        onChange={() => {}}
                        disabled={true}
                      />
                    </div>
                  </div>

                  {form.watch("paidMode") === "UPI" && (
                    <InputField
                      control={form.control}
                      name="transNo"
                      label="Transaction Number"
                      disabled={true}
                      placeholder="UPI transaction number"
                    />
                  )}
                </SectionCard>

                <div className="h-1" />
              </div>
            </div>

            {/* ── FOOTER ──────────────────────────────────────────────────── */}
            <div className="flex-shrink-0 flex items-center justify-between gap-2 px-4 sm:px-5 py-3 border-t border-slate-100 bg-white">
              <div className="flex items-center gap-2">
                {editEnabled ? (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                    Editing
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-400 font-medium">
                    View mode
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="h-8 px-3.5 rounded-xl text-[12px] font-semibold text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-all duration-150 border border-slate-200"
                >
                  Close
                </button>

                {editEnabled && (
                  <button
                    type="submit"
                    disabled={!form.formState.isDirty || loadingUpdate}
                    className="
                      h-8 px-4 rounded-xl text-[12px] font-bold
                      inline-flex items-center gap-1.5 text-white
                      transition-all duration-200
                      disabled:opacity-40 disabled:cursor-not-allowed
                      enabled:hover:scale-[1.02] enabled:active:scale-[0.98]
                    "
                    style={{
                      background:
                        "linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)",
                      boxShadow: form.formState.isDirty
                        ? "0 2px 10px rgba(6,182,212,0.4), inset 0 1px 0 rgba(255,255,255,0.15)"
                        : "none",
                    }}
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save Changes
                  </button>
                )}
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default MemberUpdateDialog;
