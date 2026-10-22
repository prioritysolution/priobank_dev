"use client";

import { useForm, useWatch } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import getCookieData from "@/src/utils/getCookieData";
import {
  IFSC_LENGTH,
  isValidIfsc,
  normalizeIfsc,
} from "@/src/utils/bankDetails";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";

import {
  addLoanApplicationApi,
  getLoanBankDetailsApi,
  getLoanMemberInfoApi,
  getLoanNomRelationApi,
  getLoanPurposeApi,
  getLoanReceiptModeApi,
  getProdLoanApi,
  getRepayModeApi,
} from "./NewApplicationApi";
import {
  clearNewApplicationData,
  setProductList,
  setPurposeList,
  setReceiptModeList,
  setRelationList,
  setRepayModeList,
} from "./NewApplicationReducer";
import type { LoanGroupRow } from "@/src/container/loanServices/groupFormation/GroupFormationReducer";
import type { GroupMemberRow } from "@/src/components/loanServices/newApplication/GroupMembersTable";
import {
  sanitizeMemberAmount,
  validateMemberAmount,
  memberHasLoanAccount,
  getMemberLoanAmount,
} from "@/src/components/loanServices/newApplication/GroupMembersTable";
import { CHARGE_TYPE } from "@/src/container/loanServices/loanDisbursement/Hooks";

const APPLICATION_FOR = {
  INDIVIDUAL: "individual",
  GROUP: "group",
} as const;

const defaultValues = {
  application_for: APPLICATION_FOR.INDIVIDUAL,
  appl_date: "",
  product_id: "",
  group_id: "",
  group_code: "",
  group_name: "",
  first_applicant_code: "",
  first_applicant_id: "",
  first_applicant_name: "",
  second_applicant_code: "",
  second_applicant_id: "",
  second_applicant_name: "",
  guarantor_code: "",
  guarantor_id: "",
  guarantor_name: "",
  relation_id: "",
  mortgage_details: "",
  purpose_id: "",
  loan_duration: "",
  appl_amount: "",
  charges_amount: "",
  charge_type: "",
  insurance_charge: "",
  insurance_charge_type: "",
  roi: "",
  repay_mode: "",
  internal_sb_ac_no: "",
  bank_name: "",
  bank_branch: "",
  bank_ifsc: "",
  bank_ac_no: "",
  confirm_bank_ac_no: "",
};

const toNumberOrNull = (value: any) => {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

const toChargeType = (value: unknown) =>
  Number(value) === CHARGE_TYPE.PERCENTAGE
    ? CHARGE_TYPE.PERCENTAGE
    : CHARGE_TYPE.FIXED;

// Must stay identical to the disbursement charge formula.
const calcCharge = (base: number, value: number, type: number) =>
  type === CHARGE_TYPE.PERCENTAGE ? +((base * value) / 100).toFixed(2) : +value;

const hasValue = (value: unknown) =>
  value !== undefined && value !== null && value !== "";

const formatApiMessage = (
  value: unknown,
  fallback = "Something went wrong",
): string => {
  if (value == null || value === "") return fallback;
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (Array.isArray(value)) {
    const joined = value
      .map((item) => formatApiMessage(item, ""))
      .filter(Boolean)
      .join(", ");
    return joined || fallback;
  }
  if (typeof value === "object") {
    const parts = Object.entries(value).flatMap(([key, val]) => {
      if (Array.isArray(val)) {
        return val.map((item) => `${key}: ${formatApiMessage(item, "")}`);
      }
      return [`${key}: ${formatApiMessage(val, "")}`];
    });
    const joined = parts.filter(Boolean).join(", ");
    return joined || fallback;
  }
  return fallback;
};

const resolveGroupMemberId = (member: GroupMemberRow) =>
  toNumberOrNull(
    member.Member_Id_Primary ??
      (member as any).member_id ??
      (member as any).Assoc_Id ??
      (member as any).Member_Id,
  );

const resolveMember = async (
  code: string,
  onSuccess: (id: string, name: string) => void,
  onFail: () => void,
  failToast?: string,
) => {
  try {
    const res = await getLoanMemberInfoApi(String(code));
    if (res.data?.message === "Success") {
      const data = res.data.details[0];
      onSuccess(String(data.Assoc_Id ?? ""), data.Name ?? "");
    } else {
      if (failToast) toast.error(formatApiMessage(res.data?.details, failToast));
      onFail();
    }
  } catch {
    onFail();
  }
};

export const useNewApplicationHook = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  const [openSuccessMessage, setOpenSuccessMessage] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [groupMembers, setGroupMembers] = useState<GroupMemberRow[]>([]);
  const [memberAmountErrors, setMemberAmountErrors] = useState<
    Record<number, string>
  >({});

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrgBranchId(getCookieData<number | null>("PrioBankBranchId"));
    }
  }, []);

  const productList = useSelector(
    (state: any) => state.loanNewApplicationSlice?.productList || [],
  );

  const getMaxSancAmt = (selectedProductId: unknown) => {
    const product = productList.find(
      (item: any) => String(item.Product_Id) === String(selectedProductId),
    );
    const max = Number(product?.Max_Sanc_Amt);
    return Number.isFinite(max) && max > 0 ? max : null;
  };

  const maxSancAmtError = (max: number) =>
    `Amount cannot exceed ₹${max.toLocaleString("en-IN")} for this product`;

  const formSchema = yup.object({
    application_for: yup.string().required("Application type is required"),
    appl_date: yup.mixed().required("Application date is required"),
    product_id: yup.string().required("Product name is required"),
    group_id: yup.string().when("application_for", {
      is: APPLICATION_FOR.GROUP,
      then: (schema) => schema.required("Please select a loan group"),
      otherwise: (schema) => schema.notRequired(),
    }),
    group_code: yup.string().nullable(),
    group_name: yup.string().nullable(),
    first_applicant_code: yup.string().when("application_for", {
      is: APPLICATION_FOR.INDIVIDUAL,
      then: (schema) => schema.required("First applicant is required"),
      otherwise: (schema) => schema.notRequired(),
    }),
    first_applicant_id: yup.string().when("application_for", {
      is: APPLICATION_FOR.INDIVIDUAL,
      then: (schema) => schema.required("Valid first applicant is required"),
      otherwise: (schema) => schema.nullable(),
    }),
    first_applicant_name: yup.string().nullable(),
    second_applicant_code: yup.string().notRequired(),
    second_applicant_id: yup.string().nullable(),
    second_applicant_name: yup.string().nullable(),
    guarantor_code: yup.string().notRequired(),
    guarantor_id: yup.string().nullable(),
    guarantor_name: yup.string().nullable(),
    relation_id: yup.string().notRequired(),
    mortgage_details: yup.string().notRequired(),
    purpose_id: yup.string().required("Loan purpose is required"),
    loan_duration: yup
      .string()
      .required("Duration is required")
      .test("max-duration", function (value) {
        const product = productList.find(
          (item: any) => String(item.Product_Id) === String(this.parent.product_id),
        );
        const max = Number(product?.Max_Duration);
        if (!value || !max || Number(value) <= max) return true;
        return this.createError({
          message: `Duration cannot exceed ${max} for this product`,
        });
      }),
    appl_amount: yup
      .string()
      .required("Application amount is required")
      .test("max-sanc-amt", function (value) {
        if (String(this.parent.application_for) === APPLICATION_FOR.GROUP) {
          return true;
        }
        const max = getMaxSancAmt(this.parent.product_id);
        if (!value || max === null || Number(value) <= max) return true;
        return this.createError({ message: maxSancAmtError(max) });
      }),
    charges_amount: yup.string().notRequired(),
    charge_type: yup.string().notRequired(),
    insurance_charge: yup.string().notRequired(),
    insurance_charge_type: yup.string().notRequired(),
    roi: yup.string().notRequired(),
    repay_mode: yup.string().required("Disbursement mode is required"),
    internal_sb_ac_no: yup.string().notRequired(),
    bank_name: yup.string().notRequired(),
    bank_branch: yup.string().notRequired(),
    bank_ifsc: yup.string().notRequired(),
    bank_ac_no: yup.string().when("repay_mode", {
      is: (repayMode: string) => String(repayMode) === "88",
      then: (schema) => schema.trim().required("Bank account number is required"),
      otherwise: (schema) => schema.notRequired(),
    }),
    confirm_bank_ac_no: yup
      .string()
      .test("match-bank-ac-no", function (value) {
        if (String(this.parent.repay_mode) !== "88") return true;
        const accountNo = String(this.parent.bank_ac_no ?? "").trim();
        const confirmNo = String(value ?? "").trim();
        if (!confirmNo) {
          return this.createError({
            message: "Please confirm the bank account number",
          });
        }
        if (accountNo !== confirmNo) {
          return this.createError({
            message: "Bank account numbers do not match",
          });
        }
        return true;
      }),
  });

  const form = useForm<any>({
    resolver: yupResolver(formSchema),
    defaultValues,
  });

  const applicationFor = useWatch({
    control: form.control,
    name: "application_for",
  });
  const firstCode = useWatch({
    control: form.control,
    name: "first_applicant_code",
  });
  const secondCode = useWatch({
    control: form.control,
    name: "second_applicant_code",
  });
  const guarantorCode = useWatch({
    control: form.control,
    name: "guarantor_code",
  });
  const bankIfsc = useWatch({ control: form.control, name: "bank_ifsc" });
  const bankAcNo = useWatch({ control: form.control, name: "bank_ac_no" });

  useEffect(() => {
    if (form.getValues("confirm_bank_ac_no")) {
      form.trigger("confirm_bank_ac_no");
    }
  }, [bankAcNo, form]);
  const productId = useWatch({ control: form.control, name: "product_id" });
  const repayMode = useWatch({ control: form.control, name: "repay_mode" });

  const [applAmount, chargeType, chargesAmount, insuranceType, insuranceCharge] =
    useWatch({
      control: form.control,
      name: [
        "appl_amount",
        "charge_type",
        "charges_amount",
        "insurance_charge_type",
        "insurance_charge",
      ],
    });

  const chargeBase = toNumberOrNull(applAmount) ?? 0;
  const chargeTypeValue = toChargeType(chargeType);
  const chargeValue = toNumberOrNull(chargesAmount) ?? 0;
  const insuranceTypeValue = toChargeType(insuranceType);
  const insuranceValue = toNumberOrNull(insuranceCharge) ?? 0;
  const loanCharge = calcCharge(chargeBase, chargeValue, chargeTypeValue);
  const insuranceAmount = calcCharge(
    chargeBase,
    insuranceValue,
    insuranceTypeValue,
  );

  const chargeSummary = {
    base: chargeBase,
    chargeType: chargeTypeValue,
    chargeValue,
    loanCharge,
    insuranceType: insuranceTypeValue,
    insuranceValue,
    insuranceCharge: insuranceAmount,
    netPayable: +(chargeBase - loanCharge - insuranceAmount).toFixed(2),
  };

  useEffect(() => {
    const clearCharges = () => {
      form.setValue("charges_amount", "");
      form.setValue("charge_type", "");
      form.setValue("insurance_charge", "");
      form.setValue("insurance_charge_type", "");
    };

    if (!productId) {
      form.setValue("roi", "");
      form.setValue("loan_duration", "");
      clearCharges();
      return;
    }

    const product = productList.find(
      (item: any) => String(item.Product_Id) === String(productId),
    );

    const maxDuration = product?.Max_Duration;
    if (maxDuration !== undefined && maxDuration !== null && maxDuration !== "") {
      form.setValue("loan_duration", String(maxDuration), {
        shouldDirty: true,
        shouldValidate: true,
      });
    } else {
      form.setValue("loan_duration", "");
    }

    if (product?.RoI !== undefined && product?.RoI !== null) {
      form.setValue("roi", String(product.RoI), {
        shouldDirty: true,
        shouldValidate: true,
      });
    } else {
      form.setValue("roi", "");
    }

    clearCharges();
    const charges =
      product?.Charges_Amount ?? product?.charges_amount ?? product?.Charges;
    const insurance = product?.Insurance_Charge ?? product?.insurance_charge;
    form.setValue("charges_amount", hasValue(charges) ? String(charges) : "0");
    form.setValue("charge_type", String(toChargeType(product?.Charge_Type)));
    form.setValue(
      "insurance_charge",
      hasValue(insurance) ? String(insurance) : "0",
    );
    form.setValue(
      "insurance_charge_type",
      String(toChargeType(product?.Insurance_Charge_Type)),
    );
  }, [productId, productList, form]);

  useEffect(() => {
    const mode = String(repayMode || "");
    if (mode !== "87" || applicationFor === APPLICATION_FOR.GROUP) {
      form.setValue("internal_sb_ac_no", "");
    }
    if (mode !== "88") {
      form.setValue("bank_name", "");
      form.setValue("bank_branch", "");
      form.setValue("bank_ifsc", "");
      form.setValue("bank_ac_no", "");
      form.setValue("confirm_bank_ac_no", "");
      form.clearErrors("confirm_bank_ac_no");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repayMode, applicationFor]);

  useEffect(() => {
    if (applicationFor === APPLICATION_FOR.GROUP) {
      form.setValue("first_applicant_code", "");
      form.setValue("first_applicant_id", "");
      form.setValue("first_applicant_name", "");
      form.setValue("second_applicant_code", "");
      form.setValue("second_applicant_id", "");
      form.setValue("second_applicant_name", "");
      form.setValue("guarantor_code", "");
      form.setValue("guarantor_id", "");
      form.setValue("guarantor_name", "");
      form.setValue("relation_id", "");
      form.setValue("mortgage_details", "");
      form.clearErrors([
        "first_applicant_code",
        "first_applicant_id",
        "second_applicant_code",
        "guarantor_code",
      ]);
      return;
    }

    form.setValue("group_id", "");
    form.setValue("group_code", "");
    form.setValue("group_name", "");
    setGroupMembers([]);
    setMemberAmountErrors({});
    form.clearErrors("group_id");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applicationFor]);

  useEffect(() => {
    if (applicationFor !== APPLICATION_FOR.INDIVIDUAL) return;
    if (!firstCode) {
      form.setValue("first_applicant_id", "");
      form.setValue("first_applicant_name", "");
      return;
    }
    resolveMember(
      firstCode,
      (id, name) => {
        form.setValue("first_applicant_id", id);
        form.setValue("first_applicant_name", name);
        form.clearErrors("first_applicant_id");
      },
      () => {
        form.setValue("first_applicant_id", "");
        form.setValue("first_applicant_name", "");
      },
      "First applicant not found",
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firstCode, applicationFor]);

  useEffect(() => {
    if (applicationFor !== APPLICATION_FOR.INDIVIDUAL) return;
    if (!secondCode) {
      form.setValue("second_applicant_id", "");
      form.setValue("second_applicant_name", "");
      return;
    }
    resolveMember(
      secondCode,
      (id, name) => {
        form.setValue("second_applicant_id", id);
        form.setValue("second_applicant_name", name);
      },
      () => {
        form.setValue("second_applicant_id", "");
        form.setValue("second_applicant_name", "");
      },
      "Second applicant not found",
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondCode, applicationFor]);

  useEffect(() => {
    if (applicationFor !== APPLICATION_FOR.INDIVIDUAL) return;
    if (!guarantorCode) {
      form.setValue("guarantor_id", "");
      form.setValue("guarantor_name", "");
      return;
    }
    resolveMember(
      guarantorCode,
      (id, name) => {
        form.setValue("guarantor_id", id);
        form.setValue("guarantor_name", name);
      },
      () => {
        form.setValue("guarantor_id", "");
        form.setValue("guarantor_name", "");
      },
      "Guarantor not found",
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guarantorCode, applicationFor]);

  useEffect(() => {
    const ifsc = normalizeIfsc(bankIfsc);
    if (ifsc.length < IFSC_LENGTH) return;

    if (!isValidIfsc(ifsc)) {
      form.setValue("bank_name", "");
      form.setValue("bank_branch", "");
      toast.error("Enter a valid 11-character IFSC code", { id: "ifsc-error" });
      return;
    }

    let cancelled = false;

    const fetchBank = async () => {
      try {
        const res = await getLoanBankDetailsApi(ifsc);
        if (cancelled) return;

        const data = res?.data as any;
        const bankName = data?.bank_name || "";
        const branchName = data?.branch_name || "";

        if (res?.status === 200 && bankName) {
          form.setValue("bank_name", bankName, { shouldValidate: true });
          form.setValue("bank_branch", branchName, { shouldValidate: true });
        } else {
          form.setValue("bank_name", "");
          form.setValue("bank_branch", "");
          toast.error("No bank found for this IFSC code", { id: "ifsc-error" });
        }
      } catch (err) {
        if (cancelled) return;
        form.setValue("bank_name", "");
        form.setValue("bank_branch", "");
        toast.error(getApiErrorMessage(err, "Invalid IFSC code"), {
          id: "ifsc-error",
        });
      }
    };

    fetchBank();

    return () => {
      cancelled = true;
    };
  }, [bankIfsc, form]);

  useEffect(() => {
    let cancelled = false;

    const normalizeList = (details: any) => {
      if (Array.isArray(details)) return details;
      if (details && typeof details === "object") return [details];
      return [];
    };

    const loadDropdownData = async () => {
      const [prodRes, purposeRes, repayRes, relationRes, receiptRes] =
        await Promise.allSettled([
          getProdLoanApi(),
          getLoanPurposeApi(),
          getRepayModeApi(),
          getLoanNomRelationApi(),
          getLoanReceiptModeApi(),
        ]);

      if (cancelled) return;

      if (prodRes.status === "fulfilled" && prodRes.value?.status === 200) {
        dispatch(setProductList(normalizeList(prodRes.value.data?.details)));
      }
      if (
        purposeRes.status === "fulfilled" &&
        purposeRes.value?.status === 200
      ) {
        dispatch(setPurposeList(normalizeList(purposeRes.value.data?.details)));
      }
      if (repayRes.status === "fulfilled" && repayRes.value?.status === 200) {
        dispatch(
          setRepayModeList(normalizeList(repayRes.value.data?.details)),
        );
      }
      if (
        relationRes.status === "fulfilled" &&
        relationRes.value?.status === 200
      ) {
        dispatch(
          setRelationList(normalizeList(relationRes.value.data?.details)),
        );
      } else if (relationRes.status === "rejected") {
        dispatch(setRelationList([]));
        toast.error(
          formatApiMessage(
            relationRes.reason?.response?.data?.details ??
              relationRes.reason?.response?.data?.message,
            "Failed to load relations",
          ),
        );
      }
      if (
        receiptRes.status === "fulfilled" &&
        receiptRes.value?.status === 200
      ) {
        dispatch(
          setReceiptModeList(normalizeList(receiptRes.value.data?.details)),
        );
      }
    };

    loadDropdownData();

    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  useEffect(() => {
    return () => {
      dispatch(clearNewApplicationData());
    };
  }, [dispatch]);

  const enrichGroupMembers = async (
    members: GroupMemberRow[],
  ): Promise<GroupMemberRow[]> => {
    const results = await Promise.all(
      members.map(async (member) => {
        const code = String(member.Member_Code || member.Appl_No || "").trim();
        if (!code) return member;

        const alreadyHasDetails =
          Boolean(member.Mobile) ||
          Boolean(member.Address) ||
          Boolean(member.Ref_Code);

        if (alreadyHasDetails) return member;

        try {
          const res = await getLoanMemberInfoApi(code);
          if (res.data?.message !== "Success") return member;
          const data = Array.isArray(res.data?.details)
            ? res.data.details[0]
            : res.data?.details;
          if (!data || typeof data !== "object") return member;

          return {
            ...member,
            Member_Id_Primary:
              toNumberOrNull(data.Assoc_Id) ??
              toNumberOrNull(data.Member_Id) ??
              member.Member_Id_Primary,
            Member_Code: data.Member_Code || member.Member_Code || code,
            Member_Name: data.Name || member.Member_Name,
            Mobile: data.Mobile || member.Mobile,
            Guardian_Name: data.Guardian_Name || member.Guardian_Name,
            Address: data.Address || member.Address,
            DoB: data.DoB || member.DoB,
            Age: data.Age ?? member.Age,
            Ref_Code: data.Ref_Code || member.Ref_Code,
            Ref_Name: data.Ref_Name || member.Ref_Name,
          };
        } catch {
          return member;
        }
      }),
    );
    return results;
  };

  const syncGroupApplAmount = (members: GroupMemberRow[]) => {
    // Total only from fresh members (no mst_loan_account row yet).
    const total = members.reduce((sum, member) => {
      if (memberHasLoanAccount(member)) return sum;
      const amount = toNumberOrNull(member.Appl_Amount);
      return amount === null ? sum : sum + amount;
    }, 0);

    form.setValue("appl_amount", total > 0 ? String(total) : "", {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const validateMemberAmountWithMax = (
    value: string | number | null | undefined,
  ) => {
    const baseError = validateMemberAmount(value);
    if (baseError) return baseError;
    const max = getMaxSancAmt(form.getValues("product_id"));
    if (max !== null && Number(value) > max) return maxSancAmtError(max);
    return "";
  };

  const handleMemberAmountChange = (index: number, value: string) => {
    const current = groupMembers[index];
    if (current && memberHasLoanAccount(current)) {
      toast.error("Amount not allowed — this member already has a loan account");
      return;
    }

    const sanitized = sanitizeMemberAmount(value);

    setGroupMembers((prev) =>
      prev.map((member, i) =>
        i === index ? { ...member, Appl_Amount: sanitized } : member,
      ),
    );

    setMemberAmountErrors((prev) => {
      const next = { ...prev };
      const error = validateMemberAmountWithMax(sanitized);
      if (error) next[index] = error;
      else delete next[index];
      return next;
    });
  };

  useEffect(() => {
    if (applicationFor !== APPLICATION_FOR.GROUP) return;
    syncGroupApplAmount(groupMembers);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupMembers, applicationFor]);

  useEffect(() => {
    if (applicationFor === APPLICATION_FOR.GROUP) {
      setMemberAmountErrors(() => {
        const next: Record<number, string> = {};
        groupMembers.forEach((member, index) => {
          if (memberHasLoanAccount(member)) return;
          if (!String(member.Appl_Amount ?? "").trim()) return;
          const error = validateMemberAmountWithMax(member.Appl_Amount);
          if (error) next[index] = error;
        });
        return next;
      });
      return;
    }
    if (form.getValues("appl_amount")) {
      form.trigger("appl_amount");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, productList]);

  const validateGroupMemberAmounts = () => {
    const errors: Record<number, string> = {};
    const freshMembers = groupMembers.filter((m) => !memberHasLoanAccount(m));

    if (freshMembers.length === 0) {
      setMemberAmountErrors({});
      return false;
    }

    groupMembers.forEach((member, index) => {
      if (memberHasLoanAccount(member)) return;
      const error = validateMemberAmountWithMax(member.Appl_Amount);
      if (error) errors[index] = error;
    });
    setMemberAmountErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSelectGroup = async (row: LoanGroupRow) => {
    form.setValue("group_id", String(row.Group_Id), {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.setValue("group_code", row.Group_Code || "", { shouldDirty: true });
    form.setValue("group_name", row.Group_Name || "", { shouldDirty: true });
    form.clearErrors("group_id");

    const members = (Array.isArray(row.Members) ? row.Members : []).map(
      (member) => {
        const normalized: GroupMemberRow = {
          ...member,
          Member_Id_Primary:
            toNumberOrNull(member.Member_Id_Primary) ??
            toNumberOrNull(member.member_id) ??
            toNumberOrNull(member.Assoc_Id) ??
            toNumberOrNull(member.Member_Id) ??
            undefined,
          Appl_Amount:
            member.Appl_Amount === null || member.Appl_Amount === undefined
              ? ""
              : sanitizeMemberAmount(String(member.Appl_Amount)),
        };

        // Keep existing loan amount for display; do not clear it.
        if (memberHasLoanAccount(normalized)) {
          const existingAmount = getMemberLoanAmount({
            ...normalized,
            Sanc_Amount: member.Sanc_Amount ?? normalized.Sanc_Amount,
            Disb_Amount: member.Disb_Amount ?? normalized.Disb_Amount,
          });
          normalized.Appl_Amount = existingAmount
            ? sanitizeMemberAmount(existingAmount)
            : "";
        }

        return normalized;
      },
    );
    setMemberAmountErrors({});
    setGroupMembers(members);
    toast.success(`Group ${row.Group_Code || row.Group_Name} selected`);

    const enriched = await enrichGroupMembers(members);
    setGroupMembers(enriched);
  };

  const resetForm = () => {
    form.reset(defaultValues);
    setGroupMembers([]);
    setMemberAmountErrors({});
  };

  const onSubmit = async (data: any) => {
    if (!orgBranchId) {
      toast.error("Branch not found. Please login again.");
      return;
    }

    const isGroup = String(data.application_for) === APPLICATION_FOR.GROUP;
    if (isGroup && groupMembers.length === 0) {
      toast.error("Selected group has no members");
      return;
    }

    const freshMembers = isGroup
      ? groupMembers.filter((m) => !memberHasLoanAccount(m))
      : [];

    if (isGroup && freshMembers.length === 0) {
      toast.error(
        "No fresh members available — all members already have loan accounts",
      );
      return;
    }

    if (isGroup && !validateGroupMemberAmounts()) {
      toast.error("Please enter a valid amount for every fresh group member");
      return;
    }

    const groupApplAmount = isGroup
      ? freshMembers.reduce((sum, member) => {
          const amount = toNumberOrNull(member.Appl_Amount);
          return amount === null ? sum : sum + amount;
        }, 0)
      : null;
    if (isGroup && (!groupApplAmount || groupApplAmount <= 0)) {
      toast.error("Please enter a valid amount for fresh group members");
      return;
    }

    setLoading(true);
    try {
      const applDate =
        data.appl_date instanceof Date
          ? format(data.appl_date, "yyyy-MM-dd")
          : data.appl_date
            ? format(new Date(data.appl_date), "yyyy-MM-dd")
            : "";

      const chargeAmount = toNumberOrNull(data.charges_amount);
      const repayModeValue = String(data.repay_mode || "");
      const showSb = !isGroup && repayModeValue === "87";
      const showBank = repayModeValue === "88";

      // Individual: form field. Group: each member Amount → members[].appl_amount
      const applAmount = isGroup
        ? groupApplAmount
        : toNumberOrNull(data.appl_amount);

      const payload: Record<string, any> = {
        application_for: isGroup
          ? APPLICATION_FOR.GROUP
          : APPLICATION_FOR.INDIVIDUAL,
        appl_date: applDate,
        product_id: toNumberOrNull(data.product_id),
        purpose_id: toNumberOrNull(data.purpose_id),
        loan_duration: toNumberOrNull(data.loan_duration),
        appl_amount: applAmount,
        charge_amount: chargeAmount,
        roi: toNumberOrNull(data.roi),
        repay_mode: toNumberOrNull(data.repay_mode),
        sb_account_id: showSb
          ? toNumberOrNull(data.internal_sb_ac_no)
          : null,
        bank_name: showBank ? data.bank_name || null : null,
        branch_name: showBank ? data.bank_branch || null : null,
        ifsc_code: showBank ? data.bank_ifsc || null : null,
        bank_ac_no: showBank ? data.bank_ac_no || null : null,
        receipt_mode: null,
        trans_no: null,
        mortgage_details: isGroup ? null : data.mortgage_details || null,
        branch_id: orgBranchId,
      };

      if (isGroup) {
        const loanGrpId = toNumberOrNull(data.group_id);

        const members = freshMembers
          .map((m) => {
            const memberId = resolveGroupMemberId(m);
            const memberAmount = toNumberOrNull(m.Appl_Amount);
            if (memberId === null || memberAmount === null) return null;
            return {
              member_id: memberId,
              appl_amount: memberAmount,
            };
          })
          .filter(Boolean);

        if (members.length === 0) {
          toast.error("No fresh members with valid amounts to submit");
          setLoading(false);
          return;
        }

        if (members.length !== freshMembers.length) {
          toast.error(
            "Every fresh group member needs a valid member id and amount",
          );
          setLoading(false);
          return;
        }

        payload.loan_grp_id = loanGrpId;
        payload.members = members;
      } else {
        payload.member_id = toNumberOrNull(data.first_applicant_id);
        payload.joint_member_id = toNumberOrNull(data.second_applicant_id);
        payload.guarantor_mem_id = toNumberOrNull(data.guarantor_id);
        payload.relation = toNumberOrNull(data.relation_id);
      }

      const res = await addLoanApplicationApi(payload);
      if (res?.status === 200 && res?.data?.message === "Success") {
        const responseData = res.data as any;

        let details = responseData.details;
        if (!details) {
          if (isGroup) {
            const applCount =
              responseData.appl_count ?? responseData.applications?.length ?? 0;
            details = `Group loan application saved successfully. ${applCount} application(s) created for group ${responseData.loan_grp_id ?? data.group_id}.`;
          } else {
            details = `Loan Application saved successfully. Application No is ${responseData.appl_no ?? ""}`;
          }
        }

        setSuccessMessage(formatApiMessage(details, "Saved successfully"));
        setOpenSuccessMessage(true);
        resetForm();
      } else {
        toast.error(
          formatApiMessage(
            res?.data?.details ?? res?.data?.message,
            "Failed to submit application",
          ),
        );
      }
    } catch (error: any) {
      toast.error(
        formatApiMessage(
          error?.response?.data?.details ?? error?.response?.data?.message,
          "Something went wrong",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    form,
    onSubmit,
    resetForm,
    loading,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
    groupMembers,
    memberAmountErrors,
    handleMemberAmountChange,
    handleSelectGroup,
    chargeSummary,
  };
};
