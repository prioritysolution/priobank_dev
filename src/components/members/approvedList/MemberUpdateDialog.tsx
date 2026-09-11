"use client";

import { useEffect, useState } from "react";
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
} from "lucide-react";
import InputField from "@/src/common/formFields/InputField";
import DropdownField from "@/src/common/formFields/DropdownField";
import dayjs from "dayjs";
import { getBankDetailsApi } from "@/src/container/members/addNew/AddNewApi";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import RadioField from "@/src/common/formFields/RadioFields";

// ─── Types ────────────────────────────────────────────────────────────────────
export interface MemberRow {
  Assoc_Id?: number;
  Branch_Id?: number;
  Org_Br_Name?: string;
  Br_Code?: string;
  Member_Code?: string;
  Name?: string;
  Mobile?: string;
  EMail?: string;
  Ref_Id?: number | null;
  Agent_Name?: string | null;
  Agent_Code?: string | null;
  Adm_Date?: string;
  Mem_Fees?: number | null;
  Guardian_Name?: string;
  Village?: string | null;
  PO?: string | null;
  PIN?: string | null;
  DoB?: string;
  Age?: string | null;
  Gender?: string | number;
  Occupation?: string;
  Annual_Income?: string | null;
  PAN_No?: string | null;
  Aadhaar_No?: string | null;
  Nominee_Name?: string;
  Nominee_Mobile?: string | null;
  Bank_IFSC?: string;
  Bank_Name?: string;
  Bank_Branch?: string;
  Holder_Name?: string;
  Account_No?: string | null;
  [key: string]: any;
}

interface DialogFormValues {
  Name: string;
  Guardian_Name: string;
  DoB: any;
  Adm_Date: any;
  Gender: string;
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
}

interface Props {
  open: boolean;
  onClose: () => void;
  member: MemberRow | null;
  onUpdate: (data: any) => void;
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

// ─── Identity Banner ──────────────────────────────────────────────────────────
// Polished glassmorphic card with 4 stat chips — mobile stacks 2×2, desktop 4×1
const IdentityBanner = ({ member }: { member: MemberRow }) => {
  const chips = [
    // {
    //   icon: Hash,
    //   label: "Assoc ID",
    //   value: member.Assoc_Id ? `#${member.Assoc_Id}` : "—",
    //   accent: "text-indigo-600",
    //   iconBg: "bg-indigo-50",
    //   iconColor: "text-indigo-400",
    // },
    {
      icon: Fingerprint,
      label: "Member Code",
      value: member.Member_Code ?? "—",
      accent: "text-violet-600",
      iconBg: "bg-violet-50",
      iconColor: "text-violet-400",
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
  ];

  return (
    <div
      className="relative rounded-2xl overflow-hidden border border-indigo-100/80 md:w-1/2"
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
const MemberAvatar = ({ name }: { name?: string }) => {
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
      className="h-10 w-10 rounded-2xl flex-shrink-0 flex items-center justify-center text-[13px] font-bold text-white select-none"
      style={{
        background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
        boxShadow: "0 2px 8px rgba(99,102,241,0.35)",
      }}
    >
      {initials}
    </div>
  );
};

// ─── Main Dialog ──────────────────────────────────────────────────────────────
const MemberUpdateDialog = ({ open, onClose, member, onUpdate }: Props) => {
  const [editEnabled, setEditEnabled] = useState(false);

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
          member.Gender === 1 ||
          member.Gender === "1" ||
          member.Gender === "M"
            ? "Male"
            : member.Gender === 2 ||
                member.Gender === "2" ||
                member.Gender === "F"
              ? "Female"
              : member.Gender === 3 ||
                  member.Gender === "3" ||
                  member.Gender === "O"
                ? "Other"
                : member.Gender != null && member.Gender !== ""
                  ? String(member.Gender)
                  : "",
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
      });
      setEditEnabled(false);
    }
  }, [member, form]);

  const handleClose = () => {
    form.reset();
    setEditEnabled(false);
    onClose();
  };
  const onSubmit = (data: DialogFormValues) => {
    // Convert Gender values back to numeric for API
    const submitData = {
      ...data,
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

  const bankIfsc = useWatch({
    control: form.control,
    name: "Bank_IFSC",
  });

  useEffect(() => {
    // if (!bankIfsc || bankIfsc.length < 10) return;

    // ❌ prevent duplicate calls
    // if (lastBankIfsc.current === bankIfsc) return;
    // lastBankIfsc.current = bankIfsc;

    // Cancel previous request (for future API enhancement)
    // const bankController = new AbortController();

    const fetchBank = async () => {
      try {
        const res = await getBankDetailsApi(bankIfsc);

        if (res?.status === 200) {
          form.setValue("Bank_Name", (res?.data as any)?.bank_name || "");
          form.setValue("Bank_Branch", (res?.data as any)?.branch_name || "");
        }
      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error("Bank API error:", err);
          form.setValue("Bank_Name", "");
          form.setValue("Bank_Branch", "");
        }
      }
    };

    fetchBank();

    // return () => bankController.abort();
  }, [bankIfsc]);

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
            <MemberAvatar name={member.Name} />

            <div className="min-w-0 flex-1">
              <DialogTitle className="text-[14.5px] sm:text-[15px] font-bold text-slate-800 leading-tight flex flex-wrap items-center gap-1.5">
                {member.Name || "Member Details"}
                {member.Assoc_Id && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded-md border border-indigo-100">
                    <BadgeCheck className="h-2.5 w-2.5" />#{member.Assoc_Id}
                  </span>
                )}
              </DialogTitle>
              <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1 truncate">
                <span className="font-mono">{member.Member_Code}</span>
                <ChevronRight className="h-2.5 w-2.5 flex-shrink-0 opacity-50" />
                <span className="truncate">{member.Org_Br_Name}</span>
                {member.Br_Code && (
                  <span className="flex-shrink-0 font-mono text-slate-300">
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
                      : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-200"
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

        {/* ── SCROLLABLE BODY --- */}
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
                  />
                  <InputField
                    control={form.control}
                    name="Guardian_Name"
                    label="Guardian Name"
                    disabled={disabled}
                    placeholder="Guardian / father name"
                  />
                  <DatePicker
                    control={form.control}
                    name="DoB"
                    label="Date of Birth"
                    disabled={disabled}
                    placeholder="Select date of birth"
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
                  />
                  <InputField
                    control={form.control}
                    name="Occupation"
                    label="Occupation"
                    disabled={disabled}
                    placeholder="Occupation"
                  />
                  <InputField
                    control={form.control}
                    name="Annual_Income"
                    label="Annual Income (₹)"
                    disabled={disabled}
                    placeholder="Annual income"
                  />
                  <DatePicker
                    control={form.control}
                    name="Adm_Date"
                    label="Admission Date"
                    // disabled={disabled}
                    disabled={true}
                    placeholder="Select admission date"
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
                  />
                  <InputField
                    control={form.control}
                    name="PO"
                    label="Post Office"
                    disabled={disabled}
                    placeholder="Post office"
                  />
                  <InputField
                    control={form.control}
                    name="PIN"
                    label="PIN Code"
                    disabled={disabled}
                    placeholder="6-digit PIN"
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
                  />
                  <InputField
                    control={form.control}
                    name="Nominee_Mobile"
                    label="Nominee Mobile"
                    disabled={disabled}
                    placeholder="Nominee mobile"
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
                  />
                  <InputField
                    control={form.control}
                    name="Bank_Name"
                    label="Bank Name"
                    disabled={true}
                    placeholder="Bank name"
                  />
                  <InputField
                    control={form.control}
                    name="Bank_Branch"
                    label="Bank Branch"
                    disabled={true}
                    placeholder="Branch name"
                  />
                  <InputField
                    control={form.control}
                    name="Holder_Name"
                    label="Account Holder"
                    disabled={disabled}
                    placeholder="Account holder name"
                  />
                  <InputField
                    control={form.control}
                    name="Account_No"
                    label="Account No"
                    disabled={disabled}
                    placeholder="Bank account number"
                  />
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
                    disabled={!form.formState.isDirty}
                    className="
                      h-8 px-4 rounded-xl text-[12px] font-bold
                      inline-flex items-center gap-1.5 text-white
                      transition-all duration-200
                      disabled:opacity-40 disabled:cursor-not-allowed
                      enabled:hover:scale-[1.02] enabled:active:scale-[0.98]
                    "
                    style={{
                      background:
                        "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
                      boxShadow: form.formState.isDirty
                        ? "0 2px 10px rgba(99,102,241,0.4), inset 0 1px 0 rgba(255,255,255,0.15)"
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
