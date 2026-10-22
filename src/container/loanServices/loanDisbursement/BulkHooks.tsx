"use client";

import { useForm, useWatch } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";

import {
  getLoanApplDetailsApi,
  postLoanDisbursementApi,
} from "./DisbursementApi";
import {
  chargeValuesFromDetails,
  computeCharges,
  findAccountPaymentMode,
  getRemainingAmount,
  toNumber,
  type DisburseMode,
} from "./Hooks";
import {
  memberHasLoanAccount,
  sanitizeMemberAmount,
  type GroupMemberRow,
} from "@/src/components/loanServices/newApplication/GroupMembersTable";

export type BulkRowStatus = "loading" | "ready" | "error" | "success" | "failed";

export type BulkRow = {
  details: any | null;
  amount: string;
  status: BulkRowStatus;
  message?: string;
};

export type BulkRowInfo = {
  remain: number;
  amount: number;
  charges: ReturnType<typeof computeCharges>;
  paymentMode: string;
  paymentModeFromAccount: boolean;
  error: string;
};

const getApplNo = (member: GroupMemberRow) =>
  String(member.Appl_No ?? "").trim();

export const isBulkEligibleMember = (member: GroupMemberRow) => {
  const applNo = getApplNo(member);
  return Boolean(applNo && applNo !== "0" && memberHasLoanAccount(member));
};

const formatDate = (value: any) => {
  if (!value) return "";
  if (value instanceof Date) return format(value, "yyyy-MM-dd");
  return format(new Date(value), "yyyy-MM-dd");
};

const bulkDefaultValues = {
  disb_date: "",
  payment_mode: "",
  remarks: "",
};

const bulkSchema = yup.object({
  disb_date: yup.mixed().required("Disbursement date is required"),
  payment_mode: yup.string().nullable(),
  remarks: yup.string().nullable(),
});

export const useBulkDisbursementHook = ({
  isGroup,
  groupId,
  groupMembers,
  paymentModes,
  orgBranchId,
  disburseMode,
  onCompleted,
  setSuccessMessage,
  setOpenSuccessMessage,
}: {
  isGroup: boolean;
  groupId: string;
  groupMembers: GroupMemberRow[];
  paymentModes: any[];
  orgBranchId: number | null;
  disburseMode: DisburseMode;
  onCompleted: () => Promise<void>;
  setSuccessMessage: (message: string) => void;
  setOpenSuccessMessage: (open: boolean) => void;
}) => {
  const [selected, setSelected] = useState<string[]>([]);
  const [rows, setRows] = useState<Record<string, BulkRow>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const generation = useRef(0);

  const bulkForm = useForm<any>({
    resolver: yupResolver(bulkSchema),
    defaultValues: bulkDefaultValues,
  });

  const fallbackPaymentMode = String(
    useWatch({ control: bulkForm.control, name: "payment_mode" }) || "",
  );

  const isBulk = isGroup && disburseMode === "bulk";

  useEffect(() => {
    generation.current += 1;
    setSelected([]);
    setRows({});
    setConfirmOpen(false);
    bulkForm.reset(bulkDefaultValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isBulk, groupId]);

  const rowInfo = useMemo(() => {
    const info: Record<string, BulkRowInfo> = {};
    selected.forEach((applNo) => {
      const row = rows[applNo];
      if (!row?.details) return;

      const remain = getRemainingAmount(row.details);
      const amount = toNumber(row.amount);
      const charges = computeCharges(
        amount,
        chargeValuesFromDetails(row.details),
      );
      const accountMode = findAccountPaymentMode(row.details, paymentModes);
      const paymentMode = accountMode
        ? String(accountMode.Opt_Code ?? accountMode.Id)
        : fallbackPaymentMode;

      let error = "";
      if (!amount || amount <= 0) {
        error = "Amount must be greater than zero";
      } else if (amount > remain) {
        error = `Cannot exceed remaining ₹${remain.toLocaleString("en-IN")}`;
      } else if (charges.netPayable < 0) {
        error = "Charges exceed the amount";
      }

      info[applNo] = {
        remain,
        amount,
        charges,
        paymentMode,
        paymentModeFromAccount: Boolean(accountMode),
        error,
      };
    });
    return info;
  }, [selected, rows, paymentModes, fallbackPaymentMode]);

  const totals = useMemo(
    () =>
      Object.values(rowInfo).reduce(
        (sum, info) => ({
          amount: sum.amount + info.amount,
          loanCharge: sum.loanCharge + info.charges.loanCharge,
          insuranceCharge: sum.insuranceCharge + info.charges.insuranceCharge,
          netPayable: sum.netPayable + info.charges.netPayable,
        }),
        { amount: 0, loanCharge: 0, insuranceCharge: 0, netPayable: 0 },
      ),
    [rowInfo],
  );

  const needsFallbackPaymentMode = Object.values(rowInfo).some(
    (info) => !info.paymentModeFromAccount,
  );

  const deselect = (applNo: string) =>
    setSelected((prev) => prev.filter((value) => value !== applNo));

  const loadRow = async (applNo: string) => {
    const currentGeneration = generation.current;
    setRows((prev) => ({
      ...prev,
      [applNo]: { details: null, amount: "", status: "loading" },
    }));

    const fail = (message: string) => {
      if (currentGeneration !== generation.current) return;
      setRows((prev) => ({
        ...prev,
        [applNo]: { details: null, amount: "", status: "error", message },
      }));
      deselect(applNo);
      toast.error(`Appl ${applNo}: ${message}`);
    };

    try {
      const res = await getLoanApplDetailsApi(applNo);
      if (currentGeneration !== generation.current) return;
      const message = res?.data?.message;
      const details = res?.data?.details;
      const isSuccess =
        res?.status === 200 &&
        (message === "Data Found" || message === "Success") &&
        details &&
        typeof details === "object" &&
        !Array.isArray(details);

      if (!isSuccess) {
        fail(typeof details === "string" ? details : "Application not found");
        return;
      }

      const remain = getRemainingAmount(details);
      if (remain <= 0) {
        fail("Sanction amount is fully disbursed");
        return;
      }

      setRows((prev) => ({
        ...prev,
        [applNo]: { details, amount: String(remain), status: "ready" },
      }));
    } catch (error: any) {
      fail(
        error?.response?.data?.details || "Failed to fetch application details",
      );
    }
  };

  // Remaining amount is only known from the application details (same as single mode).
  const selectable = groupMembers.filter((member) => {
    const status = rows[getApplNo(member)]?.status;
    return (
      isBulkEligibleMember(member) &&
      status !== "success" &&
      status !== "error"
    );
  });

  const toggleRow = (member: GroupMemberRow, checked: boolean) => {
    const applNo = getApplNo(member);
    if (!applNo) return;
    if (!checked) {
      deselect(applNo);
      return;
    }
    setSelected((prev) => (prev.includes(applNo) ? prev : [...prev, applNo]));
    if (!rows[applNo]?.details) loadRow(applNo);
  };

  const toggleAll = (checked: boolean) => {
    if (!checked) {
      setSelected([]);
      return;
    }
    const applNos = selectable.map(getApplNo);
    setSelected(applNos);
    applNos.forEach((applNo) => {
      if (!rows[applNo]?.details) loadRow(applNo);
    });
  };

  const setRowAmount = (applNo: string, value: string) => {
    setRows((prev) =>
      prev[applNo]
        ? {
            ...prev,
            [applNo]: {
              ...prev[applNo],
              amount: sanitizeMemberAmount(value),
            },
          }
        : prev,
    );
  };

  const requestSubmit = async () => {
    if (!orgBranchId) {
      toast.error("Branch not found. Please login again.");
      return;
    }
    if (selected.length === 0) {
      toast.error("Select at least one member application to disburse");
      return;
    }
    if (selected.some((applNo) => rows[applNo]?.status === "loading")) {
      toast.error("Please wait — application details are still loading");
      return;
    }
    if (!(await bulkForm.trigger())) return;

    if (selected.some((applNo) => rowInfo[applNo]?.error)) {
      toast.error("Please fix the highlighted member amounts");
      return;
    }
    if (selected.some((applNo) => !rowInfo[applNo]?.paymentMode)) {
      bulkForm.setError("payment_mode", {
        message: "Payment mode is required for members without one",
      });
      toast.error(
        "Select a payment mode for members without one on their loan account",
      );
      return;
    }
    setConfirmOpen(true);
  };

  const confirmSubmit = async () => {
    const { disb_date, remarks } = bulkForm.getValues();
    const disbDate = formatDate(disb_date);
    const succeeded: string[] = [];
    const failed: { applNo: string; message: string }[] = [];

    setSubmitting(true);
    // Sequential on purpose: each disbursement posts its own vouchers.
    for (const applNo of selected) {
      const info = rowInfo[applNo];
      const payload = {
        appl_no: applNo,
        disb_date: disbDate,
        ref_ac_no: null,
        disb_amount: info.amount,
        payment_mode: Number(info.paymentMode),
        remarks: remarks || "",
        branch_id: orgBranchId,
        charge_type: info.charges.chargeType,
        charges_amount: info.charges.chargeValue,
        insurance_charge_type: info.charges.insuranceType,
        insurance_charge: info.charges.insuranceValue,
        loan_charge: info.charges.loanCharge,
        loan_insurance_charge: info.charges.insuranceCharge,
      };

      let ok = false;
      let message = "";
      try {
        const res = await postLoanDisbursementApi(payload);
        ok = res?.status === 200 && res?.data?.message === "Success";
        const details = res?.data?.details;
        message =
          typeof details === "string"
            ? details
            : ok
              ? "Disbursed"
              : "Failed to disburse loan";
      } catch (error: any) {
        const details = error?.response?.data?.details;
        message = typeof details === "string" ? details : "Something went wrong";
      }

      if (ok) succeeded.push(applNo);
      else failed.push({ applNo, message });

      setRows((prev) => ({
        ...prev,
        [applNo]: {
          ...prev[applNo],
          status: ok ? "success" : "failed",
          message,
        },
      }));
    }

    setSubmitting(false);
    setConfirmOpen(false);
    setSelected((prev) => prev.filter((applNo) => !succeeded.includes(applNo)));

    if (succeeded.length > 0) {
      const failedText = failed.length
        ? ` Failed: ${failed.map((f) => `${f.applNo} (${f.message})`).join(", ")}.`
        : "";
      setSuccessMessage(
        `${succeeded.length} of ${succeeded.length + failed.length} loan(s) disbursed successfully.${failedText}`,
      );
      setOpenSuccessMessage(true);
      await onCompleted();
    }
    if (failed.length > 0) {
      toast.error(
        `${failed.length} disbursement(s) failed — they remain selected for retry`,
      );
    }
  };

  return {
    isBulk,
    bulkForm,
    selected,
    rows,
    rowInfo,
    totals,
    selectableCount: selectable.length,
    needsFallbackPaymentMode,
    toggleRow,
    toggleAll,
    setRowAmount,
    requestSubmit,
    confirmSubmit,
    confirmOpen,
    setConfirmOpen,
    submitting,
  };
};

export type BulkDisbursementState = ReturnType<typeof useBulkDisbursementHook>;
