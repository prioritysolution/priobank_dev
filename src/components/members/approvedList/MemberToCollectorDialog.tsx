"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { format } from "date-fns";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import {
  BadgeCheck,
  Calendar,
  ChevronRight,
  Fingerprint,
  GitBranch,
  Landmark,
  Loader2,
  Phone,
  Save,
  ShieldCheck,
  User,
  X,
} from "lucide-react";

import { Form } from "@/src/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import InputField from "@/src/common/formFields/InputField";
import DropdownField from "@/src/common/formFields/DropdownField";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import RadioField from "@/src/common/formFields/RadioFields";
import IntroducerSearchFormInput from "@/src/common/form/IntroducerSearchForm";
import getCookieData from "@/src/utils/getCookieData";
import {
  getAgentNameApi,
  getChargeDetailsApi,
  getRankApi,
} from "@/src/container/collectors/addNew/AddNewApi";
import { memberToCollectorApi } from "@/src/container/members/approvedList/approvedListApi";
import { MemberRow } from "./MemberUpdateDialog";

interface DialogFormValues {
  adm_date: any;
  introducer_code: string;
  introducer_name: string;
  introducer_Id: string;
  rankId: string;
  mem_name: string;
  mobile: string;
  email: string;
  guardian_name: string;
  gender: string;
  pan_no: string;
  aadhar_no: string;
  mem_fees: string;
  join_fees: string;
  paidMode: string;
  ref_no: string;
  remarks: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  member: MemberRow | null;
  onSuccess?: () => void;
}

const toGenderLabel = (gender: string | number | undefined | null) => {
  if (gender === 1 || gender === "1" || gender === "M" || gender === "Male")
    return "Male";
  if (gender === 2 || gender === "2" || gender === "F" || gender === "Female")
    return "Female";
  if (gender === 3 || gender === "3" || gender === "O" || gender === "Other")
    return "Other";
  return gender ? String(gender) : "";
};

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
        background: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
        boxShadow: "0 2px 8px rgba(124,58,237,0.35)",
      }}
    >
      {initials}
    </div>
  );
};

const formSchema = yup.object({
  adm_date: yup.mixed().required("Admission date is required"),
  introducer_code: yup.string().required("Introducer code is required"),
  introducer_name: yup.string().required("Introducer name is required"),
  introducer_Id: yup.string().required("Valid introducer is required"),
  rankId: yup.string().required("Rank is required"),
  mem_name: yup.string().required("Name is required"),
  mobile: yup.string().required("Mobile is required"),
  email: yup.string().optional(),
  guardian_name: yup.string().required("Guardian name is required"),
  gender: yup.string().required("Gender is required"),
  pan_no: yup.string().optional(),
  aadhar_no: yup.string().optional(),
  mem_fees: yup.string().required("Share fees is required"),
  join_fees: yup.string().required("Registration fees is required"),
  paidMode: yup.string().when(["mem_fees", "join_fees"], {
    is: (mem_fees: string, join_fees: string) =>
      Number(mem_fees || 0) + Number(join_fees || 0) > 0,
    then: (schema) => schema.required("Payment mode is required"),
    otherwise: (schema) => schema.optional(),
  }),
  ref_no: yup.string().when("paidMode", {
    is: "UPI",
    then: (schema) =>
      schema.required("Transaction number is required for UPI payments"),
    otherwise: (schema) => schema.optional(),
  }),
  remarks: yup.string().optional(),
});

const MemberToCollectorDialog = ({
  open,
  onClose,
  member,
  onSuccess,
}: Props) => {
  const [ranks, setRanks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [rankLoading, setRankLoading] = useState(false);
  const [introducerModalOpen, setIntroducerModalOpen] = useState(false);
  const orgBranchId = getCookieData<number | null>("PrioBankBranchId");

  const form = useForm<DialogFormValues>({
    resolver: yupResolver(formSchema) as any,
    defaultValues: {
      adm_date: dayjs(),
      introducer_code: "",
      introducer_name: "",
      introducer_Id: "",
      rankId: "",
      mem_name: "",
      mobile: "",
      email: "",
      guardian_name: "",
      gender: "",
      pan_no: "",
      aadhar_no: "",
      mem_fees: "0",
      join_fees: "0",
      paidMode: "Cash",
      ref_no: "",
      remarks: "",
    },
  });

  const introducerCode = useWatch({
    control: form.control,
    name: "introducer_code",
  });
  const introducerId = useWatch({
    control: form.control,
    name: "introducer_Id",
  });
  const paidMode = useWatch({ control: form.control, name: "paidMode" });
  const memFees = useWatch({ control: form.control, name: "mem_fees" });
  const joinFees = useWatch({ control: form.control, name: "join_fees" });
  const totalFees = Number(memFees || 0) + Number(joinFees || 0);

  useEffect(() => {
    if (!open || !member) return;

    form.reset({
      adm_date: dayjs(),
      introducer_code: member.Agent_Code ?? "",
      introducer_name: member.Agent_Name ?? "",
      introducer_Id: member.Ref_Id ? String(member.Ref_Id) : "",
      rankId: "",
      mem_name: member.Name ?? "",
      mobile: member.Mobile ?? "",
      email: member.EMail ?? "",
      guardian_name: member.Guardian_Name ?? "",
      gender: toGenderLabel(member.Gender),
      pan_no: member.PAN_No ?? "",
      aadhar_no: member.Aadhaar_No ?? "",
      mem_fees: "0",
      join_fees: "0",
      paidMode: "Cash",
      ref_no: "",
      remarks: "",
    });
    setRanks([]);
  }, [open, member, form]);

  // Load collector charge defaults (type_id = 1)
  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    const run = async () => {
      try {
        const res = await getChargeDetailsApi("1");
        if (cancelled) return;
        if (res?.status === 200) {
          const charge = res?.data?.details?.[0];
          form.setValue(
            "mem_fees",
            charge?.Share != null ? String(charge.Share) : "0",
          );
          form.setValue(
            "join_fees",
            charge?.Registration != null ? String(charge.Registration) : "0",
          );
        }
      } catch {
        // keep defaults
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [open, form]);

  // Resolve introducer name / id when code changes
  useEffect(() => {
    if (!open || !introducerCode?.trim()) {
      if (open && !introducerCode?.trim()) {
        form.setValue("introducer_Id", "");
        form.setValue("introducer_name", "");
      }
      return;
    }

    const branchId =
      member?.Branch_Id?.toString() || orgBranchId?.toString() || "";
    if (!branchId) return;

    let cancelled = false;
    const run = async () => {
      try {
        const res = await getAgentNameApi(introducerCode.trim(), branchId);
        if (cancelled) return;
        if (res?.data?.message === "Success") {
          const row = res?.data?.details?.[0];
          form.setValue(
            "introducer_Id",
            row?.Assoc_Id ? String(row.Assoc_Id) : "",
          );
          form.setValue("introducer_name", row?.Name || "");
        } else {
          form.setValue("introducer_Id", "");
          form.setValue("introducer_name", "");
        }
      } catch {
        if (!cancelled) {
          form.setValue("introducer_Id", "");
          form.setValue("introducer_name", "");
        }
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [introducerCode, open, member?.Branch_Id, orgBranchId, form]);

  // Load ranks for selected introducer
  useEffect(() => {
    if (!open || !introducerId) {
      setRanks([]);
      return;
    }

    let cancelled = false;
    const run = async () => {
      try {
        setRankLoading(true);
        const res = await getRankApi(String(introducerId));
        if (cancelled) return;
        if (res?.status === 200) {
          setRanks(res?.data?.details || []);
        } else {
          setRanks([]);
        }
      } catch {
        if (!cancelled) setRanks([]);
      } finally {
        if (!cancelled) setRankLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [introducerId, open]);

  const handleClose = () => {
    form.reset();
    setRanks([]);
    onClose();
  };

  const onSubmit = async (data: DialogFormValues) => {
    if (!member?.Assoc_Id) {
      toast.error("Invalid member");
      return;
    }

    const branchId = Number(member.Branch_Id || orgBranchId || 0);
    if (!branchId) {
      toast.error("Branch is required");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        mem_id: Number(member.Assoc_Id),
        rank_id: Number(data.rankId),
        ref_id: Number(data.introducer_Id),
        mem_fees: Number(data.mem_fees || 0),
        join_fees: Number(data.join_fees || 0),
        paid_mode: data.paidMode === "UPI" ? 2 : 1,
        adm_date: data.adm_date
          ? format(
              dayjs.isDayjs(data.adm_date)
                ? data.adm_date.toDate()
                : new Date(data.adm_date),
              "yyyy-MM-dd",
            )
          : format(new Date(), "yyyy-MM-dd"),
        branch_id: branchId,
        ...(data.paidMode === "UPI" && data.ref_no
          ? { ref_no: data.ref_no }
          : {}),
        ...(data.remarks?.trim() ? { remarks: data.remarks.trim() } : {}),
      };

      const res = await memberToCollectorApi(payload);
      if (res?.data?.message === "Error Found") {
        toast.error(res.data.details || "Failed to transfer member");
        return;
      }

      toast.success(
        res?.data?.details ||
          res?.data?.message ||
          "Member successfully transferred to collector",
      );
      onSuccess?.();
      handleClose();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.error ||
          error?.response?.data?.message ||
          error?.message ||
          "Failed to transfer member to collector",
      );
    } finally {
      setLoading(false);
    }
  };

  if (!member) return null;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent
        showCloseButton={false}
        className="
          !flex !flex-col !gap-0 !p-0
          w-full
          max-w-[calc(100vw-1rem)]
          sm:max-w-xl
          md:max-w-2xl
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
        <DialogHeader className="flex-shrink-0 px-4 sm:px-5 pt-4 pb-3.5 border-b border-slate-100/80 bg-white">
          <div className="flex items-center gap-3">
            <MemberAvatar name={member.Name} />
            <div className="min-w-0 flex-1">
              <DialogTitle className="text-[14.5px] sm:text-[15px] font-bold text-slate-800 leading-tight flex flex-wrap items-center gap-1.5">
                Member to Collector
                {member.Assoc_Id && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-violet-600 bg-violet-50 px-1.5 py-0.5 rounded-md border border-violet-100">
                    <BadgeCheck className="h-2.5 w-2.5" />#{member.Assoc_Id}
                  </span>
                )}
              </DialogTitle>
              <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1 truncate">
                <span className="font-semibold text-slate-600 truncate">
                  {member.Name}
                </span>
                <ChevronRight className="h-2.5 w-2.5 flex-shrink-0 opacity-50" />
                <span className="font-mono">{member.Member_Code}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="h-8 w-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all duration-150"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col min-h-0 flex-1 bg-slate-50/60"
          >
            <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  {
                    icon: Fingerprint,
                    label: "Member No",
                    value: member.Member_Code ?? "—",
                  },
                  {
                    icon: GitBranch,
                    label: "Branch",
                    value: member.Org_Br_Name ?? "—",
                  },
                  {
                    icon: Phone,
                    label: "Mobile",
                    value: member.Mobile ?? "—",
                  },
                  {
                    icon: Calendar,
                    label: "Joined",
                    value: member.Adm_Date
                      ? dayjs(member.Adm_Date).format("DD MMM YYYY")
                      : "—",
                  },
                ].map(({ icon: Icon, label, value }) => (
                  <div
                    key={label}
                    className="rounded-xl border border-violet-100 bg-white px-3 py-2.5"
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <Icon className="h-3 w-3 text-violet-400" />
                      <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                        {label}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-700 truncate font-mono">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100 bg-slate-50/80">
                  <div className="h-7 w-7 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center">
                    <User className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-[11px] font-extrabold tracking-[0.1em] uppercase text-indigo-600">
                    Member Details
                  </span>
                </div>
                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InputField
                    control={form.control}
                    name="mem_name"
                    label="Name"
                    disabled
                  />
                  <InputField
                    control={form.control}
                    name="guardian_name"
                    label="Guardian Name"
                    disabled
                  />
                  <InputField
                    control={form.control}
                    name="mobile"
                    label="Mobile"
                    disabled
                  />
                  <InputField
                    control={form.control}
                    name="gender"
                    label="Gender"
                    disabled
                  />
                  <InputField
                    control={form.control}
                    name="pan_no"
                    label="PAN"
                    disabled
                  />
                  <InputField
                    control={form.control}
                    name="aadhar_no"
                    label="Aadhaar"
                    disabled
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-violet-200 bg-white overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-violet-100 bg-violet-50/60">
                  <div className="h-7 w-7 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center">
                    <ShieldCheck className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-[11px] font-extrabold tracking-[0.1em] uppercase text-violet-600">
                    Collector Setup
                  </span>
                </div>
                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <DatePicker
                      control={form.control}
                      name="adm_date"
                      label="Collector Admission Date"
                      placeholder="Select date"
                      isRequired
                      disableFuture
                      showCurrentDate
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <IntroducerSearchFormInput
                      formMethod={form}
                      name="introducer_code"
                      onOpenModal={introducerModalOpen}
                      setonOpenModal={setIntroducerModalOpen}
                      isRequired
                    />
                  </div>

                  <InputField
                    control={form.control}
                    name="introducer_name"
                    label="Introducer Name"
                    placeholder="Auto-filled"
                    disabled
                    isRequired
                  />

                  <DropdownField
                    control={form.control}
                    name="rankId"
                    label="Rank"
                    options={ranks}
                    optionLabelKey="Name"
                    optionValueKey="Rank_Id"
                    isSearch
                    isRequired
                    loading={rankLoading}
                    sortValue="Rank_Id"
                    disabled={!introducerId || rankLoading}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-white overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-amber-100 bg-amber-50/60">
                  <div className="h-7 w-7 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                    <Landmark className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-[11px] font-extrabold tracking-[0.1em] uppercase text-amber-600">
                    Fees & Payment
                  </span>
                </div>
                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InputField
                    control={form.control}
                    name="mem_fees"
                    label="Share Fees"
                    type="number"
                    isRequired
                  />
                  <InputField
                    control={form.control}
                    name="join_fees"
                    label="Registration Fees"
                    type="number"
                    isRequired
                  />

                  <div className="sm:col-span-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600">
                    Total:{" "}
                    <span className="font-mono text-amber-700">
                      ₹{totalFees.toFixed(2)}
                    </span>
                  </div>

                  <div className="sm:col-span-2">
                    <RadioField
                      control={form.control}
                      name="paidMode"
                      label="Payment Mode"
                      options={[
                        { value: "Cash", label: "Cash" },
                        { value: "UPI", label: "UPI" },
                      ]}
                      orientation="horizontal"
                      isRequired={totalFees > 0}
                      disabled={totalFees === 0}
                    />
                  </div>

                  {paidMode === "UPI" && (
                    <div className="sm:col-span-2">
                      <InputField
                        control={form.control}
                        name="ref_no"
                        label="Transaction / Ref No"
                        placeholder="Enter UPI / bank ref"
                        isRequired
                      />
                    </div>
                  )}

                  <div className="sm:col-span-2">
                    <InputField
                      control={form.control}
                      name="remarks"
                      label="Remarks"
                      placeholder="Optional remarks"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 flex items-center justify-end gap-2 px-4 sm:px-5 py-3 border-t border-slate-100 bg-white">
              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className="h-8 px-3.5 rounded-xl text-[12px] font-semibold text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-all duration-150 border border-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="
                  h-8 px-4 rounded-xl text-[12px] font-bold
                  inline-flex items-center gap-1.5 text-white
                  transition-all duration-200
                  disabled:opacity-60 disabled:cursor-not-allowed
                  enabled:hover:scale-[1.02] enabled:active:scale-[0.98]
                "
                style={{
                  background:
                    "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
                  boxShadow: loading
                    ? "none"
                    : "0 2px 10px rgba(124,58,237,0.4), inset 0 1px 0 rgba(255,255,255,0.15)",
                }}
              >
                {loading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                Save
              </button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default MemberToCollectorDialog;
