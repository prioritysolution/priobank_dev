"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/src/components/ui/dialog";
import { Form } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";
import InputField from "@/src/common/formFields/InputField";
import RadioField from "@/src/common/formFields/RadioFields";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import { Send, X } from "lucide-react";

interface PostVoucherDialogProps {
  open: boolean;
  onClose: () => void;
  row: any;
  onSubmit: (data: any) => void;
}

// ── Amount to Words (Indian system) ──────────────────────────────────────────
const numberToWords = (num: number): string => {
  if (num === 0) return "Zero";
  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  const convert = (n: number): string => {
    if (n < 20) return ones[n];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
    if (n < 1000)
      return ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " + convert(n % 100) : "");
    if (n < 100000)
      return convert(Math.floor(n / 1000)) + " Thousand" + (n % 1000 ? " " + convert(n % 1000) : "");
    if (n < 10000000)
      return convert(Math.floor(n / 100000)) + " Lakh" + (n % 100000 ? " " + convert(n % 100000) : "");
    return convert(Math.floor(n / 10000000)) + " Crore" + (n % 10000000 ? " " + convert(n % 10000000) : "");
  };

  const intPart = Math.floor(Math.abs(num));
  const decPart = Math.round((Math.abs(num) - intPart) * 100);

  let result = convert(intPart) + " Rupees";
  if (decPart > 0) {
    result += " and " + convert(decPart) + " Paise";
  }
  result += " Only";
  return result;
};

// ── Format Amount ─────────────────────────────────────────────────────────────
const fmtAmount = (val: any) => {
  if (val === null || val === undefined) return "0.00";
  const num = parseFloat(val);
  if (isNaN(num)) return "0.00";
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const postVoucherSchema = yup.object({
  paymentDate: yup.string().required("Payment date is required"),
  paymentMode: yup.string().required("Payment mode is required"),
  refNo: yup.string(),
  remarks: yup.string(),
});

const PostVoucherDialog = ({
  open,
  onClose,
  row,
  onSubmit,
}: PostVoucherDialogProps) => {
  const form = useForm<any>({
    resolver: yupResolver(postVoucherSchema),
    defaultValues: {
      paymentDate: "",
      paymentMode: "1",
      refNo: "",
      remarks: "",
    },
  });

  const amount = row?.Tot_Comm ?? 0;
  const amountInWords = numberToWords(parseFloat(amount) || 0);

  const handleSubmit = (data: any) => {
    onSubmit({
      ...row,
      ...data,
      agent_id: row?.Agent_Id,
      amount: amount,
    });
    form.reset();
    onClose();
  };

  const paymentModeOptions = [
    { value: "1", label: "Cash" },
    { value: "2", label: "Bank" },
  ];

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send className="h-4 w-4 text-emerald-600" />
            Post Voucher
          </DialogTitle>
          <DialogDescription>
            Post payment voucher for{" "}
            <span className="font-semibold text-slate-700">
              {row?.Name ?? "—"}
            </span>
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="flex flex-col gap-4"
          >
            {/* Payment Date */}
            <DatePicker
              control={form.control}
              name="paymentDate"
              label="Payment Date"
            />

            {/* Payment Amount (read-only) */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">
                Payment Amount
              </label>
              <div className="flex items-center w-full rounded-md border border-input bg-muted/50 h-10 px-3">
                <span className="font-mono text-sm font-bold text-emerald-700">
                  ₹{fmtAmount(amount)}
                </span>
              </div>
            </div>

            {/* Amount In Words (read-only) */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground">
                Amount In Words
              </label>
              <div className="flex items-center w-full rounded-md border border-input bg-muted/50 min-h-[40px] px-3 py-2">
                <span className="text-xs text-slate-600 italic leading-relaxed">
                  {amountInWords}
                </span>
              </div>
            </div>

            {/* Payment Mode */}
            <RadioField
              control={form.control}
              name="paymentMode"
              label="Payment Mode"
              options={paymentModeOptions}
              orientation="horizontal"
            />

            {/* Ref No */}
            <InputField
              control={form.control}
              name="refNo"
              label="Ref No"
              placeholder="Enter reference number"
            />

            {/* Remarks */}
            <InputField
              control={form.control}
              name="remarks"
              label="Remarks"
              placeholder="Enter remarks"
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  form.reset();
                  onClose();
                }}
                className="flex items-center gap-2"
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex items-center gap-2 font-semibold"
              >
                <Send className="h-3.5 w-3.5" />
                Post Voucher
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default PostVoucherDialog;
