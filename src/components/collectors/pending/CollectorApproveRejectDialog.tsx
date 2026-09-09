// ─── CollectorApproveRejectDialog.tsx ────────────────────────────────────────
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
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/src/components/ui/dialog";
import { Button } from "@/src/components/ui/button";
import { Badge } from "@/src/components/ui/badge";
import { Separator } from "@/src/components/ui/separator";
import { Label } from "@/src/components/ui/label";
import { cn } from "@/src/lib/utils";

import { CollectorRow } from "@/src/container/collectors/pending/PendingTypes";
import InputField from "@/src/common/formFields/InputField";
import { Form } from "@/src/components/ui/form";
import { format } from "date-fns";
import { DatePicker } from "@/src/common/formFields/DatePicker";

// ── Types ─────────────────────────────────────────────────────────────────────
interface CollectorApproveRejectDialogProps {
  open: boolean;
  onClose: () => void;
  member: CollectorRow | null;
  onSubmit: (data: ApproveRejectData) => void;
  // form: any;
}

interface ApproveRejectData {
  assocId: number;
  operationMode: "Approved" | "Rejected";
  date: string | Date;
  amount: number;
  paymentMode: "UPI" | "Cash";
  transactionNo: string;
  remarks: string;
}

type FormData = {
  collId: string;
  apprvSts: "Approved" | "Rejected";
  branchId: string;
  transDate: string;
  totAmount: string;
  paidMode: "UPI" | "Cash";
  transNo: string;
  remarks: string;
};

// ── Sub-components ────────────────────────────────────────────────────────────

/** A read-only info tile used in the Member Details card */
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
      <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-emerald-700/70">
        <Icon className="h-3 w-3" />
        {label}
      </span>
      <div
        className={cn(
          "rounded-lg border border-emerald-200 bg-white px-3 py-2 text-sm text-emerald-900",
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
  onChange: (v: string) => void;
}) {
  const isSelected = value === currentValue;
  return (
    <button
      type="button"
      onClick={() => onChange(value)}
      className={cn(
        "flex flex-1 items-center justify-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-semibold transition-all duration-150",
        isSelected
          ? activeClass
          : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50",
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
const CollectorApproveRejectDialog = ({
  open,
  onClose,
  member,
  onSubmit,
  // form,
}: CollectorApproveRejectDialogProps) => {
  const [showQrCode, setShowQrCode] = useState(false);

  const memberData = useForm<FormData>({
    defaultValues: {
      collId: "",
      apprvSts: "Approved",
      branchId: "",
      transDate: "",
      totAmount: "",
      paidMode: "UPI",
      transNo: "",
      remarks: "",
    },
  });

  const { control, handleSubmit, watch, setValue } = memberData;
  const watchedPaymentMode = watch("paidMode");
  const watchedOperationMode = watch("apprvSts");
  const isApproved = watchedOperationMode === "Approved";
  const isPaymentModeUpi = watchedPaymentMode === "UPI";

  useEffect(() => {
    if (member) {
      setValue("collId", String(member.Assoc_Id) || "");
      setValue("apprvSts", "Approved");
      setValue("branchId", member.Branch_Id?.toString() || "");
      setValue("transDate", "");
      setValue("totAmount", (member.Mem_Fees || 0).toString());
      setValue("paidMode", "UPI");
      setValue("transNo", "");
      setValue("remarks", "");
    }
  }, [member, setValue]);

  if (!member) return null;

  const totalAmount = (member.Mem_Fees || 0) + (member.Join_Fees || 0);

  const handleFormSubmit = (data: FormData) => {
    const submitData: ApproveRejectData = {
      assocId: member?.Assoc_Id || 0,
      operationMode: data.apprvSts,
      date: format(data.transDate, "yyyy-MM-dd"),
      amount: totalAmount,
      paymentMode: data.paidMode,
      transactionNo: data.transNo,
      remarks: data.remarks,
    };
    onSubmit(submitData);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg w-2xl p-0 gap-0 rounded-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* ── Header ── */}
        <DialogHeader
          className={cn(
            "flex-shrink-0 px-6 pt-6 pb-5 border-b transition-colors duration-300",
            isApproved
              ? "bg-gradient-to-br from-emerald-50 to-emerald-50 border-emerald-100"
              : "bg-gradient-to-br from-red-50 to-rose-50 border-red-100",
          )}
        >
          <div className="flex items-start gap-3">
            <div
              className={cn(
                "rounded-xl p-2.5 shadow-sm",
                isApproved ? "bg-emerald-100" : "bg-red-100",
              )}
            >
              {isApproved ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              ) : (
                <XCircle className="h-5 w-5 text-red-500" />
              )}
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-slate-800">
                Collector Approve / Reject
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 mt-0.5">
                Review and process the collector application below.
              </DialogDescription>
            </div>
            <Badge
              className={cn(
                "ml-auto text-xs font-semibold px-2.5 py-1 rounded-full",
                isApproved
                  ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                  : "bg-red-100 text-red-600 border-red-200",
              )}
              variant="outline"
            >
              {isApproved ? "Pending" : "Rejected"}
            </Badge>
          </div>
        </DialogHeader>

        {/* ── Scrollable body ── */}
        <div className="flex-1 overflow-y-auto min-h-0">
          <Form {...memberData}>
            <form
              id="collector-form"
              onSubmit={handleSubmit(handleFormSubmit)}
              className="px-6 py-5 space-y-5 pb-2"
            >
              {/* Member Details Card */}
              <section className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Member Details
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <InfoTile
                    icon={Hash}
                    label="Member ID"
                    value={member.Agent_Code}
                    mono
                  />
                  <InfoTile
                    icon={Hash}
                    label="Collector ID"
                    value={member.Agent_Code}
                    mono
                  />
                  <InfoTile icon={User} label="Name" value={member.Name} />
                  <InfoTile
                    icon={Star}
                    label="Join Rank"
                    value={member.Rank_Id}
                    mono
                  />
                  <InfoTile
                    icon={GitBranch}
                    label="Reference"
                    value={`${member.Agent_Name} – ${member.Agent_Code}`}
                    className="col-span-2"
                  />
                </div>
              </section>

              <Separator />

              {/* Operation Mode */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                  Operation Mode
                </Label>
                <div className="flex gap-3">
                  <PillRadio
                    value="Approved"
                    currentValue={watchedOperationMode}
                    label="Approve"
                    icon={CheckCircle2}
                    activeClass="border-emerald-400 bg-emerald-50 text-emerald-700 shadow-sm"
                    onChange={(v) =>
                      setValue("apprvSts", v as "Approved" | "Rejected")
                    }
                  />
                  <PillRadio
                    value="Rejected"
                    currentValue={watchedOperationMode}
                    label="Reject"
                    icon={XCircle}
                    activeClass="border-red-400 bg-red-50 text-red-600 shadow-sm"
                    onChange={(v) =>
                      setValue("apprvSts", v as "Approved" | "Rejected")
                    }
                  />
                </div>
              </div>

              <DatePicker
                name="transDate"
                control={memberData.control}
                label="Transaction Date"
                placeholder="Select date"
                // dateFormat="yyyy/mm/dd"
              />

              {isApproved && (
                <>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                      Amount
                    </Label>
                    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                      <BadgeIndianRupee className="h-5 w-5 shrink-0 text-amber-500" />
                      <span className="text-base font-bold text-slate-800 font-mono">
                        ₹{totalAmount.toLocaleString("en-IN")}
                      </span>
                      <span className="ml-auto text-xs text-slate-400">
                        Join ₹{member.Join_Fees || 0} + Member ₹
                        {member.Mem_Fees || 0}
                      </span>
                    </div>
                  </div>

                  {/* Payment Mode */}
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                      Payment Mode
                    </Label>
                    <div className="flex gap-3">
                      <PillRadio
                        value="UPI"
                        currentValue={watchedPaymentMode}
                        label="UPI"
                        icon={QrCode}
                        activeClass="border-violet-400 bg-violet-50 text-violet-700 shadow-sm"
                        onChange={(v) =>
                          setValue("paidMode", v as "UPI" | "Cash")
                        }
                      />
                      <PillRadio
                        value="Cash"
                        currentValue={watchedPaymentMode}
                        label="Cash"
                        icon={BadgeIndianRupee}
                        activeClass="border-emerald-400 bg-emerald-50 text-emerald-700 shadow-sm"
                        onChange={(v) =>
                          setValue("paidMode", v as "UPI" | "Cash")
                        }
                      />
                    </div>
                  </div>

                  {/* UPI QR Code toggle */}
                  {watchedPaymentMode === "UPI" && (
                    <div className="space-y-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setShowQrCode((p) => !p)}
                        className="flex items-center gap-2 text-xs font-medium"
                      >
                        <QrCode className="h-3.5 w-3.5" />
                        {showQrCode ? "Hide" : "Show"} QR Code
                      </Button>

                      {showQrCode && (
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
                    </div>
                  )}

                  {/* Transaction Number */}
                  {isPaymentModeUpi && (
                    <InputField
                      control={memberData.control}
                      name="transNo"
                      label="Transaction No"
                      placeholder="Enter transaction number"
                      rules={{
                        required:
                          "Transaction number is required when payment mode is UPI",
                      }}
                    />
                  )}
                </>
              )}

              {!isApproved && (
                <>
                  <InputField
                    control={memberData.control}
                    name="remarks"
                    label="Remarks"
                    placeholder="Enter remarks"
                  />
                </>
              )}
            </form>
          </Form>
        </div>

        {/* ── Sticky Footer (always visible) ── */}
        <div className="flex-shrink-0 flex gap-3 px-6 py-4 border-t border-slate-100 bg-white">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="flex-1 rounded-xl text-sm font-semibold"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="collector-form"
            className={cn(
              "flex-1 rounded-xl text-sm font-semibold text-white shadow-md transition-all duration-150 hover:-translate-y-0.5",
              isApproved
                ? "bg-linear-to-r from-emerald-400 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600 hover:shadow-emerald-200"
                : "bg-linear-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 hover:shadow-red-200",
            )}
          >
            {isApproved ? (
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" /> Approve Collector
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <XCircle className="h-4 w-4" /> Reject Collector
              </span>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CollectorApproveRejectDialog;
