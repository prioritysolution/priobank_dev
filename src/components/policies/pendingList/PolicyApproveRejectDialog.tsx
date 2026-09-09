import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  QrCode,
  CheckCircle2,
  XCircle,
  BadgeIndianRupee,
  User,
  Hash,
  Star,
  GitBranch,
  Calendar,
  CreditCard,
  FileText,
} from "lucide-react";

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

import InputField from "@/src/common/formFields/InputField";
import RadioField from "@/src/common/formFields/RadioFields";
import { Form } from "@/src/components/ui/form";
import { ScrollArea } from "@/src/components/ui/scroll-area";

// ── Types ─────────────────────────────────────────────────────────────────────
interface PolicyApproveRejectDialogProps {
  open: boolean;
  onClose: () => void;
  policy: any | null;
  onSubmit: (data: ApproveRejectData) => void;
}

interface ApproveRejectData {
  policyId: number;
  operationMode: "Approved" | "Rejected";
  remarks?: string;
}

type FormData = Omit<ApproveRejectData, "policyId">;

// ── Sub-components ────────────────────────────────────────────────────────────

/** A read-only info tile used in the Policy Details card */
function InfoTile({
  icon: Icon,
  label,
  value,
  mono = false,
  className,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  mono?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-emerald-600/70">
        <Icon className="h-3 w-3" />
        {label}
      </span>
      <div
        className={cn(
          "rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm text-blue-900",
          mono && "font-mono",
        )}
      >
        {value}
      </div>
    </div>
  );
}

/** Pill-style radio option */
function PillRadio({
  value,
  currentValue,
  label,
  icon: Icon,
  activeClass,
  onChange,
}: {
  value: string;
  currentValue: string;
  label: string;
  icon: React.ElementType;
  activeClass: string;
  onChange: (value: string) => void;
}) {
  const isActive = currentValue === value;
  return (
    <button
      type="button"
      onClick={() => onChange(value)}
      className={cn(
        "flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 font-semibold text-sm transition-all duration-200",
        isActive
          ? `${activeClass} border-current shadow-lg scale-105`
          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50",
      )}
    >
      <Icon className={cn("h-4 w-4", isActive && "text-current")} />
      {label}
    </button>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export default function PolicyApproveRejectDialog({
  open,
  onClose,
  policy,
  onSubmit,
}: PolicyApproveRejectDialogProps) {
  const form = useForm<FormData>({
    defaultValues: {
      operationMode: "Approved",
      remarks: "",
    },
  });

  const { watch, setValue, handleSubmit, reset } = form;
  const operationMode = watch("operationMode");
  const remarks = watch("remarks");

  // Reset form when dialog closes or policy changes
  useEffect(() => {
    if (!open) {
      reset();
    }
  }, [open, reset]);

  const onFormSubmit = (data: FormData) => {
    if (!policy) return;

    onSubmit({
      policyId: policy.Policy_Id,
      operationMode: data.operationMode,
      remarks: data.operationMode === "Rejected" ? data.remarks : undefined,
    });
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

  if (!policy) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="   
                sm:max-w-2xl
                max-h-[95vh]
                flex flex-col
                p-0
                gap-0
                overflow-hidden"
      >
        <DialogHeader className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-amber-50 to-orange-50">
          <DialogTitle className="flex items-center gap-3 text-xl font-bold text-slate-800">
            <div className="p-2 rounded-full bg-amber-100">
              <FileText className="h-5 w-5 text-amber-600" />
            </div>
            Policy Approval
          </DialogTitle>
          <DialogDescription className="text-slate-600">
            Review the policy details and approve or reject the application.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="overflow-y-auto px-6 py-4">
          <Form {...form}>
            <form
              onSubmit={handleSubmit(onFormSubmit)}
              className="space-y-6 px-4 sm:px-6 py-4 sm:py-5"
            >
              {/* Policy Details Card */}
              <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 p-6 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InfoTile
                    icon={Calendar}
                    label="Policy Date"
                    value={formatDate(policy.Policy_Date)}
                  />
                  <InfoTile
                    icon={FileText}
                    label="Type"
                    value={policy.Type_Name || "—"}
                  />
                  <InfoTile
                    icon={Star}
                    label="Plan"
                    value={policy.Plan_Name || "—"}
                  />
                  <InfoTile
                    icon={User}
                    label="Member Name"
                    value={policy.Name || "—"}
                  />
                  <InfoTile
                    icon={BadgeIndianRupee}
                    label="Amount"
                    value={`₹${policy.Policy_Amount || "0"}`}
                    mono
                  />
                  <InfoTile
                    icon={User}
                    label="Collector Name"
                    value={policy.Ref_Name || "—"}
                  />
                  <InfoTile
                    icon={GitBranch}
                    label="Branch Name"
                    value={policy.Branch_Name || "—"}
                    mono
                  />
                  <InfoTile
                    icon={CreditCard}
                    label="Paid Mode"
                    value={policy.Pay_Type || "—"}
                  />
                  <InfoTile
                    icon={Hash}
                    label="Transaction No"
                    value={policy.Ref_TNo || "—"}
                    mono
                    className="md:col-span-2"
                  />
                </div>
              </div>

              <Separator className="my-6" />

              {/* Approval Decision */}
              <div className="bg-slate-50 rounded-xl p-6">
                <Label className="text-base font-semibold text-slate-700 mb-4 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                  Action Required
                </Label>
                <div className="flex flex-row gap-4">
                  <PillRadio
                    value="Approved"
                    currentValue={operationMode}
                    label="Approve Policy"
                    icon={CheckCircle2}
                    activeClass="bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-700 border-emerald-300 shadow-md"
                    onChange={(value) =>
                      setValue(
                        "operationMode",
                        value as "Approved" | "Rejected",
                      )
                    }
                  />
                  <PillRadio
                    value="Rejected"
                    currentValue={operationMode}
                    label="Reject Policy"
                    icon={XCircle}
                    activeClass="bg-gradient-to-r from-red-100 to-pink-100 text-red-700 border-red-300 shadow-md"
                    onChange={(value) =>
                      setValue(
                        "operationMode",
                        value as "Approved" | "Rejected",
                      )
                    }
                  />
                </div>
              </div>

              {/* Remarks - Only show when rejected */}
              {/* {operationMode === "Rejected" && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-6 animate-in slide-in-from-top-2 duration-200">
                  <Label className="text-base font-semibold text-red-700 mb-3 flex items-center gap-2">
                    <XCircle className="h-4 w-4" />
                    Rejection Reason <span className="text-red-500">*</span>
                  </Label>
                  <p className="text-sm text-red-600 mb-3">
                    Please provide a detailed reason for rejecting this policy
                    application.
                  </p>
                  <InputField
                    form={form.control}
                    name="remarks"
                    placeholder="Enter reason for rejection..."
                    required
                  />
                </div>
              )} */}
            </form>
          </Form>
        </ScrollArea>
        <DialogFooter
          className="
                px-4 sm:px-6 sm:py-4
                border-t
                shrink-0
                flex 
                gap-2 sm:gap-3
                flex-row justify-end mb-1 mr-1
              "
        >
          {/* Action Buttons */}
          {/* <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-slate-100"> */}
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="w-auto h-11 font-semibold transition-all duration-200 hover:shadow-md"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={operationMode === "Rejected" && !remarks?.trim()}
            className={cn(
              "w-auto h-11 font-semibold transition-all duration-200 hover:shadow-lg",
              operationMode === "Approved"
                ? "bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 text-white"
                : "bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white",
            )}
          >
            {operationMode === "Approved" ? (
              <>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Approve Policy
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4 mr-2" />
                Reject Policy
              </>
            )}
          </Button>
          {/* </div> */}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
