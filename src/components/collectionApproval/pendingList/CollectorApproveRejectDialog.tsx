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

// import { CollectorRow } from "@/container/collectors/pending/PendingTypes";
import InputField from "@/src/common/formFields/InputField";
import RadioField from "@/src/common/formFields/RadioFields";
import { Form } from "@/src/components/ui/form";
// Receipt data interface
interface ReceiptRow {
  Receipt_Id: number;
  Type_Cd: number;
  Type_Id: number;
  Rec_Date: string;
  Pay_For: string;
  Recpt_Amount: string;
  Pay_Mode: string;
  Ref_TNo: string | null;
  Details: string;
}

// ── Types ─────────────────────────────────────────────────────────────────────
interface CollectorApproveRejectDialogProps {
  open: boolean;
  onClose: () => void;
  receipt: ReceiptRow | null;
  onSubmit: (data: ApproveRejectData) => void;
}

interface ApproveRejectData {
  coll_id: string;
  apprv_sts: string;
  pay_type: string;
  type_id: string;
  remarks: any;
  receipt_data: {
    Receipt_Id: number;
    Type_Cd: number;
    Type_Id: number;
    Rec_Date: string;
    Pay_For: string;
    Recpt_Amount: string;
    Pay_Mode: string;
    Ref_TNo: string | null;
    Details: string;
    Member_Code: string;
    Member_Name: string;
    Member_Mobile: any;
  };
}

type FormData = {
  apprvSts: string;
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
  receipt,
  onSubmit,
}: CollectorApproveRejectDialogProps) => {
  // Helper function to parse Details JSON
  const parseDetails = (details: string) => {
    try {
      const parsed = JSON.parse(details);
      return Array.isArray(parsed) ? parsed[0] : parsed;
    } catch {
      return null;
    }
  };
  const [showQrCode, setShowQrCode] = useState(false);

  const memberData = useForm({
    defaultValues: {
      apprvSts: "Approved",
      remarks: "",
    },
  });

  const { handleSubmit, watch, setValue } = memberData;
  const watchedOperationMode = watch("apprvSts");
  const isApproved = watchedOperationMode === "Approved";

  useEffect(() => {
    if (receipt) {
      setValue("apprvSts", "Approved");
      setValue("remarks", "");
    }
  }, [receipt, setValue]);

  if (!receipt) return null;

  const details = parseDetails(receipt.Details);

  const handleFormSubmit = (data: FormData) => {
    // Parse details to get member information
    const details = parseDetails(receipt.Details);

    const submitData = {
      coll_id: receipt.Receipt_Id.toString(),
      apprv_sts: data.apprvSts === "Approved" ? "2" : "3",
      pay_type: receipt.Type_Cd?.toString() || "",
      type_id: receipt.Type_Id?.toString() || "",
      remarks: data.remarks || "",
      // Additional receipt details
      receipt_data: {
        Receipt_Id: receipt.Receipt_Id,
        Type_Cd: receipt.Type_Cd,
        Type_Id: receipt.Type_Id,
        Rec_Date: receipt.Rec_Date,
        Pay_For: receipt.Pay_For,
        Recpt_Amount: receipt.Recpt_Amount,
        Pay_Mode: receipt.Pay_Mode,
        Ref_TNo: receipt.Ref_TNo,
        Details: receipt.Details,
        Member_Code: details?.Code || "",
        Member_Name: details?.Name || "",
        Member_Mobile: details?.Mobile || "",
      },
    };

    console.log("Form submitted with data:", submitData);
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
                Receipt Approve / Reject
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 mt-0.5">
                Review and process the receipt below.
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
              className="px-6 py-5 space-y-5 pb-2 "
            >
              {/* Receipt Details Card */}
              <section className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Receipt Details
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <InfoTile
                    icon={Hash}
                    label="Date"
                    value={new Date(receipt.Rec_Date).toLocaleDateString(
                      "en-IN",
                    )}
                  />
                  <InfoTile icon={User} label="Type" value={receipt.Pay_For} />
                  <InfoTile
                    icon={BadgeIndianRupee}
                    label="Amount"
                    value={`₹${receipt.Recpt_Amount}`}
                    mono
                  />
                  <InfoTile
                    icon={GitBranch}
                    label="Payment Mode"
                    value={receipt.Pay_Mode}
                  />
                  <InfoTile
                    icon={Hash}
                    label="Transaction No"
                    value={receipt.Ref_TNo || "—"}
                    mono
                  />
                  {details && (
                    <>
                      <InfoTile
                        icon={User}
                        label="User Code"
                        value={details.Code || "—"}
                        mono
                      />
                      <InfoTile
                        icon={User}
                        label="Name"
                        value={details.Name || "—"}
                      />
                      <InfoTile
                        icon={Hash}
                        label="Mobile No"
                        value={details.Mobile || "—"}
                        mono
                      />
                    </>
                  )}
                  {isApproved && (
                    <div className="col-span-2">
                      <InputField
                        control={memberData.control}
                        name="remarks"
                        // label="Remarks"
                        placeholder="Enter remarks"
                      />
                    </div>
                  )}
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
                    activeClass="border-emerald-400 bg-emerald-50 text-emerald-600 shadow-sm"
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

              {!isApproved && (
                <InputField
                  control={memberData.control}
                  name="remarks"
                  label="Remarks"
                  placeholder="Enter remarks (mandatory when rejecting)"
                  rules={{
                    required: "Remarks are required when rejecting",
                  }}
                />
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
                ? "bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600 hover:shadow-emerald-200"
                : "bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 hover:shadow-red-200",
            )}
          >
            {isApproved ? (
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" /> Approve Receipt
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <XCircle className="h-4 w-4" /> Reject Receipt
              </span>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CollectorApproveRejectDialog;
