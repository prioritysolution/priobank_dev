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
  getDisburseChargeTypeApi,
  getDisbursePaymentModeApi,
  getLoanApplDetailsApi,
  postLoanDisbursementApi,
} from "./DisbursementApi";
import {
  setPaymentModes,
  setChargeTypes,
  setApplicationDetails,
  clearDisbursementData,
} from "./DisbursementReducer";
import type { LoanApplRow } from "@/src/components/loanServices/groupFormation/ApplSearchDialog";
import type { LoanGroupRow } from "@/src/container/loanServices/groupFormation/GroupFormationReducer";
import { getLoanGroupApi } from "@/src/container/loanServices/groupFormation/GroupFormationApi";
import {
  memberHasLoanAccount,
  type GroupMemberRow,
} from "@/src/components/loanServices/newApplication/GroupMembersTable";

const APPLICATION_FOR = {
  INDIVIDUAL: "individual",
  GROUP: "group",
} as const;

export const CHARGE_TYPE = {
  FIXED: 1,
  PERCENTAGE: 2,
} as const;

const MAX_PERCENTAGE = 100;

// Used when GetApplOptions (Opt_Grp_Id=27) fails, so the dropdowns are never empty.
const FALLBACK_CHARGE_TYPES = [
  { Opt_Code: CHARGE_TYPE.FIXED, Opt_Description: "Fixed" },
  { Opt_Code: CHARGE_TYPE.PERCENTAGE, Opt_Description: "Percentage" },
];

// Must stay identical to the API's charge formula.
const calcCharge = (base: number, value: number, type: number) =>
  type === CHARGE_TYPE.PERCENTAGE ? +((base * value) / 100).toFixed(2) : +value;

export const toNumber = (value: unknown) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
};

const toChargeType = (value: unknown) =>
  Number(value) === CHARGE_TYPE.PERCENTAGE
    ? CHARGE_TYPE.PERCENTAGE
    : CHARGE_TYPE.FIXED;

const capChargeValue = (value: number, type: number) =>
  type === CHARGE_TYPE.PERCENTAGE ? Math.min(value, MAX_PERCENTAGE) : value;

/** Product charge values stored on the application, capped like prefillCharges. */
export const chargeValuesFromDetails = (details: any) => {
  const type = toChargeType(details?.Charge_Type);
  const insuranceType = toChargeType(details?.Insurance_Charge_Type);
  return {
    charge_type: type,
    charges_amount: capChargeValue(toNumber(details?.Charges_Amount), type),
    insurance_charge_type: insuranceType,
    insurance_charge: capChargeValue(
      toNumber(details?.Insurance_Charge),
      insuranceType,
    ),
  };
};

export const getRemainingAmount = (details: any) => {
  const sancAmount = Number(details?.Sanc_Amount ?? 0);
  const alreadyDisbursed = Number(details?.Disb_Amount ?? 0);
  return Number(details?.Remain_Amount ?? sancAmount - alreadyDisbursed);
};

const normalizeChargeTypes = (rows: any): any[] =>
  (Array.isArray(rows) ? rows : [])
    .map((row) => ({
      Opt_Code: row?.Opt_Code ?? row?.opt_code ?? row?.Opt_Id ?? row?.opt_id,
      Opt_Description:
        row?.Opt_Description ??
        row?.opt_description ??
        row?.Option_Value ??
        row?.Opt_Desc ??
        String(row?.Opt_Code ?? ""),
    }))
    .filter((row) => row.Opt_Code !== undefined && row.Opt_Code !== null);

const getOptionLabel = (option: any) =>
  String(option?.Option_Value ?? option?.Opt_Description ?? "")
    .trim()
    .toLowerCase();

// The loan account stores the repayment/disbursement mode chosen at application time.
export const findAccountPaymentMode = (details: any, modes: any[]) => {
  if (!details || !Array.isArray(modes) || modes.length === 0) return null;

  const code = details.Repay_Mode ?? details.Payment_Mode ?? details.Disb_Mode;
  if (code !== null && code !== undefined && code !== "") {
    const byCode = modes.find((mode) =>
      [mode?.Opt_Code, mode?.Id].some(
        (value) =>
          value !== null && value !== undefined && String(value) === String(code),
      ),
    );
    if (byCode) return byCode;
  }

  const name = String(
    details.Repay_Mode_Name ?? details.Payment_Mode_Name ?? "",
  )
    .trim()
    .toLowerCase();
  if (!name) return null;
  return modes.find((mode) => getOptionLabel(mode) === name) ?? null;
};

const defaultChargeValues = {
  charge_type: String(CHARGE_TYPE.FIXED),
  charges_amount: "0",
  insurance_charge_type: String(CHARGE_TYPE.FIXED),
  insurance_charge: "0",
};

const defaultValues = {
  application_for: APPLICATION_FOR.INDIVIDUAL,
  search_appl_no: "",
  group_id: "",
  group_code: "",
  group_name: "",
  disb_date: "",
  disb_amount: "",
  payment_mode: "",
  ref_ac_no: "",
  remarks: "",
  ...defaultChargeValues,
};

const chargeValueSchema = (typeField: string, label: string) =>
  yup
    .string()
    .required(`${label} is required`)
    .test("valid-charge", function (value) {
      const num = Number(value);
      if (Number.isNaN(num) || num < 0) {
        return this.createError({ message: "Enter a valid value" });
      }
      if (
        Number(this.parent[typeField]) === CHARGE_TYPE.PERCENTAGE &&
        num > MAX_PERCENTAGE
      ) {
        return this.createError({ message: "Percentage cannot exceed 100" });
      }
      return true;
    });

export const computeCharges = (base: number, values: any) => {
  const chargeType = toChargeType(values.charge_type);
  const chargeValue = toNumber(values.charges_amount);
  const insuranceType = toChargeType(values.insurance_charge_type);
  const insuranceValue = toNumber(values.insurance_charge);

  const loanCharge = calcCharge(base, chargeValue, chargeType);
  const insuranceCharge = calcCharge(base, insuranceValue, insuranceType);

  return {
    base,
    chargeType,
    chargeValue,
    loanCharge,
    insuranceType,
    insuranceValue,
    insuranceCharge,
    netPayable: +(base - loanCharge - insuranceCharge).toFixed(2),
  };
};

export type DisburseMode = "single" | "bulk";

const normalizeGroupMembers = (members: any[]): GroupMemberRow[] =>
  (Array.isArray(members) ? members : []).map((member) => ({
    ...member,
    Member_Id_Primary:
      member.Member_Id_Primary ??
      member.member_id ??
      member.Assoc_Id ??
      member.Member_Id,
    Appl_Amount:
      member.Appl_Amount === null || member.Appl_Amount === undefined
        ? ""
        : String(member.Appl_Amount),
  }));

/** Members with an existing loan application eligible for disbursement lookup. */
const getDisbursableMembers = (members: GroupMemberRow[]) =>
  members.filter((m) => {
    const applNo = String(m.Appl_No ?? "").trim();
    return Boolean(applNo && applNo !== "0" && memberHasLoanAccount(m));
  });

export const useDisbursementHook = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  const [openSuccessMessage, setOpenSuccessMessage] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [groupMembers, setGroupMembers] = useState<GroupMemberRow[]>([]);
  const [paymentModeLocked, setPaymentModeLocked] = useState(false);
  const [disburseMode, setDisburseMode] = useState<DisburseMode>("single");

  const applicationDetails = useSelector(
    (state: any) => state.loanDisbursementSlice?.applicationDetails || null,
  );
  const paymentModes = useSelector(
    (state: any) => state.loanDisbursementSlice?.paymentModes || [],
  );

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrgBranchId(getCookieData<number | null>("PrioBankBranchId"));
    }
    loadPaymentModes();
    loadChargeTypes();
    return () => {
      dispatch(clearDisbursementData());
    };
  }, [dispatch]);

  const loadChargeTypes = async () => {
    try {
      const res = await getDisburseChargeTypeApi();
      const rows =
        res?.status === 200
          ? normalizeChargeTypes(
              res.data?.details || (res.data as any)?.Data || [],
            )
          : [];
      dispatch(setChargeTypes(rows.length ? rows : FALLBACK_CHARGE_TYPES));
    } catch (error) {
      console.error("Failed to fetch charge types", error);
      dispatch(setChargeTypes(FALLBACK_CHARGE_TYPES));
    }
  };

  const loadPaymentModes = async () => {
    try {
      const res = await getDisbursePaymentModeApi();
      if (res?.status === 200) {
        dispatch(setPaymentModes(res.data.details || []));
      }
    } catch (error) {
      console.error("Failed to fetch payment modes", error);
    }
  };

  const formSchema = yup.object({
    application_for: yup.string().required("Type is required"),
    search_appl_no: yup.string().notRequired(),
    group_id: yup.string().when("application_for", {
      is: APPLICATION_FOR.GROUP,
      then: (schema) => schema.required("Please select a loan group"),
      otherwise: (schema) => schema.notRequired(),
    }),
    group_code: yup.string().notRequired(),
    group_name: yup.string().notRequired(),
    disb_date: yup.mixed().required("Disbursement date is required"),
    disb_amount: yup.string().required("Amount is required"),
    payment_mode: yup.string().required("Payment mode is required"),
    ref_ac_no: yup.string().nullable(),
    remarks: yup.string().nullable(),
    charge_type: yup.string().required("Charge type is required"),
    charges_amount: chargeValueSchema("charge_type", "Processing charge"),
    insurance_charge_type: yup
      .string()
      .required("Insurance charge type is required"),
    insurance_charge: chargeValueSchema(
      "insurance_charge_type",
      "Insurance charge",
    ),
  });

  const form = useForm<any>({
    resolver: yupResolver(formSchema),
    defaultValues,
  });

  const applicationFor = useWatch({
    control: form.control,
    name: "application_for",
  });
  const isGroup = String(applicationFor) === APPLICATION_FOR.GROUP;

  const [
    disbAmount,
    chargeType,
    chargesAmount,
    insuranceChargeType,
    insuranceCharge,
  ] = useWatch({
    control: form.control,
    name: [
      "disb_amount",
      "charge_type",
      "charges_amount",
      "insurance_charge_type",
      "insurance_charge",
    ],
  });

  const resetCharges = () => {
    Object.entries(defaultChargeValues).forEach(([name, value]) =>
      form.setValue(name, value),
    );
    form.clearErrors(Object.keys(defaultChargeValues));
  };

  const prefillCharges = (details: any) => {
    const type = toChargeType(details?.Charge_Type);
    const insuranceType = toChargeType(details?.Insurance_Charge_Type);
    const rawCharge = toNumber(details?.Charges_Amount);
    const rawInsurance = toNumber(details?.Insurance_Charge);
    const charge = capChargeValue(rawCharge, type);
    const insurance = capChargeValue(rawInsurance, insuranceType);

    form.setValue("charge_type", String(type));
    form.setValue("charges_amount", String(charge));
    form.setValue("insurance_charge_type", String(insuranceType));
    form.setValue("insurance_charge", String(insurance));
    form.clearErrors(Object.keys(defaultChargeValues));

    if (charge !== rawCharge || insurance !== rawInsurance) {
      toast.error(
        "This product has a charge above 100% — capped at 100%. Please review the charges.",
        { id: "charge-cap" },
      );
    }
  };

  useEffect(() => {
    const capIfNeeded = (typeField: string, valueField: string) => {
      const type = toChargeType(form.getValues(typeField));
      const value = toNumber(form.getValues(valueField));
      if (type === CHARGE_TYPE.PERCENTAGE && value > MAX_PERCENTAGE) {
        form.setValue(valueField, String(MAX_PERCENTAGE), {
          shouldValidate: true,
        });
      }
    };
    capIfNeeded("charge_type", "charges_amount");
    capIfNeeded("insurance_charge_type", "insurance_charge");
  }, [chargeType, chargesAmount, insuranceChargeType, insuranceCharge, form]);

  useEffect(() => {
    if (!applicationDetails) {
      setPaymentModeLocked(false);
      return;
    }
    if (paymentModes.length === 0) return;

    const match = findAccountPaymentMode(applicationDetails, paymentModes);
    if (match) {
      form.setValue("payment_mode", String(match.Opt_Code ?? match.Id), {
        shouldValidate: true,
      });
      setPaymentModeLocked(true);
      return;
    }

    setPaymentModeLocked(false);
    form.setValue("payment_mode", "");
    toast.error(
      "Payment mode set on the loan account was not found. Please select it manually.",
      { id: "account-payment-mode" },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applicationDetails, paymentModes]);

  const chargeBase =
    toNumber(disbAmount) ||
    toNumber(applicationDetails?.Sanc_Amount ?? applicationDetails?.Sanc_Amt);

  const chargeSummary = computeCharges(chargeBase, {
    charge_type: chargeType,
    charges_amount: chargesAmount,
    insurance_charge_type: insuranceChargeType,
    insurance_charge: insuranceCharge,
  });

  useEffect(() => {
    dispatch(clearDisbursementData());
    form.setValue("disb_amount", "");
    form.setValue("disb_date", "");
    form.setValue("payment_mode", "");
    form.setValue("ref_ac_no", "");
    form.setValue("remarks", "");
    resetCharges();
    setDisburseMode("single");

    if (applicationFor === APPLICATION_FOR.GROUP) {
      form.setValue("search_appl_no", "");
      form.clearErrors("search_appl_no");
      return;
    }

    form.setValue("group_id", "");
    form.setValue("group_code", "");
    form.setValue("group_name", "");
    setGroupMembers([]);
    form.clearErrors("group_id");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applicationFor]);

  const formatDate = (value: any) => {
    if (!value) return "";
    if (value instanceof Date) return format(value, "yyyy-MM-dd");
    return format(new Date(value), "yyyy-MM-dd");
  };

  const loadApplicationByApplNo = async (appl_no: string) => {
    const res = await getLoanApplDetailsApi(appl_no);
    const message = res?.data?.message;
    const details = res?.data?.details;
    const isSuccess =
      res?.status === 200 &&
      (message === "Data Found" || message === "Success") &&
      details &&
      typeof details === "object" &&
      !Array.isArray(details);

    if (isSuccess) {
      dispatch(setApplicationDetails(details));
      form.setValue(
        "disb_amount",
        String(details?.Remain_Amount ?? details?.Sanc_Amount ?? ""),
      );
      prefillCharges(details);
      form.setValue("search_appl_no", appl_no, {
        shouldDirty: true,
        shouldValidate: true,
      });
      toast.success("Application details loaded");
      return true;
    }

    dispatch(clearDisbursementData());
    form.setValue("disb_amount", "");
    toast.error(
      typeof details === "string"
        ? details
        : message || "Application not found",
    );
    return false;
  };

  const handleSelectApplication = (row: LoanApplRow) => {
    const applNo = String(row.Appl_No || "").trim();
    if (!applNo) {
      toast.error("Invalid application number");
      return;
    }
    form.setValue("search_appl_no", applNo, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const handleSelectGroup = (row: LoanGroupRow) => {
    form.setValue("group_id", String(row.Group_Id), {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.setValue("group_code", row.Group_Code || "", { shouldDirty: true });
    form.setValue("group_name", row.Group_Name || "", { shouldDirty: true });
    form.clearErrors("group_id");

    const members = normalizeGroupMembers(
      Array.isArray(row.Members) ? row.Members : [],
    );
    setGroupMembers(members);
    dispatch(clearDisbursementData());
    form.setValue("disb_amount", "");
    toast.success(`Group ${row.Group_Code || row.Group_Name} selected`);
  };

  const handleSelectGroupMember = async (member: GroupMemberRow) => {
    const applNo = String(member.Appl_No || "").trim();
    if (!applNo || applNo === "0") {
      toast.error("This member has no loan application to disburse");
      return;
    }
    setSearchLoading(true);
    try {
      await loadApplicationByApplNo(applNo);
    } catch (error: any) {
      dispatch(clearDisbursementData());
      form.setValue("disb_amount", "");
      toast.error(
        error?.response?.data?.details || "Failed to fetch application details",
      );
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSearchApplication = async () => {
    if (isGroup) {
      const groupId = String(form.getValues("group_id") || "").trim();
      if (!groupId) {
        toast.error("Please search and select a loan group");
        return;
      }

      setSearchLoading(true);
      try {
        const res = await getLoanGroupApi(groupId);
        const message = res?.data?.message;
        const details = res?.data?.details;
        const list = Array.isArray(details)
          ? details
          : details && typeof details === "object"
            ? [details]
            : [];
        const group =
          list.find((g: any) => String(g.Group_Id) === groupId) || list[0];

        if (
          res?.status === 200 &&
          (message === "Data Found" || message === "Success") &&
          group
        ) {
          const members = normalizeGroupMembers(
            Array.isArray(group.Members) ? group.Members : [],
          );
          setGroupMembers(members);
          dispatch(clearDisbursementData());
          form.setValue("disb_amount", "");

          const disbursable = getDisbursableMembers(members);
          if (disbursable.length === 0) {
            toast.error(
              "No loan applications found for members of this group",
            );
          } else {
            toast.success(
              `${disbursable.length} group member application(s) ready — select one to disburse`,
            );
          }
        } else {
          setGroupMembers([]);
          toast.error(
            typeof details === "string"
              ? details
              : message || "Group details not found",
          );
        }
      } catch (error: any) {
        setGroupMembers([]);
        toast.error(
          error?.response?.data?.details || "Failed to fetch group details",
        );
      } finally {
        setSearchLoading(false);
      }
      return;
    }

    const appl_no = String(form.getValues("search_appl_no") || "").trim();
    if (!appl_no) {
      toast.error("Please enter an application number");
      return;
    }

    setSearchLoading(true);
    try {
      await loadApplicationByApplNo(appl_no);
    } catch (error: any) {
      dispatch(clearDisbursementData());
      form.setValue("disb_amount", "");
      toast.error(
        error?.response?.data?.details || "Failed to fetch application details",
      );
    } finally {
      setSearchLoading(false);
    }
  };

  const handleDisburseModeChange = (mode: DisburseMode) => {
    if (mode === disburseMode) return;
    setDisburseMode(mode);
    dispatch(clearDisbursementData());
    form.setValue("disb_amount", "");
    resetCharges();
  };

  /** Re-fetch group members without toasts, e.g. after a bulk run. */
  const reloadGroupMembers = async () => {
    const groupId = String(form.getValues("group_id") || "").trim();
    if (!groupId) return;
    try {
      const res = await getLoanGroupApi(groupId);
      const details = res?.data?.details;
      const list = Array.isArray(details)
        ? details
        : details && typeof details === "object"
          ? [details]
          : [];
      const group =
        list.find((g: any) => String(g.Group_Id) === groupId) || list[0];
      if (res?.status === 200 && group) {
        setGroupMembers(
          normalizeGroupMembers(
            Array.isArray(group.Members) ? group.Members : [],
          ),
        );
      }
    } catch (error) {
      console.error("Failed to reload group members", error);
    }
  };

  const resetForm = () => {
    form.reset(defaultValues);
    setGroupMembers([]);
    setDisburseMode("single");
    dispatch(clearDisbursementData());
  };

  const onSubmit = async (data: any) => {
    if (!orgBranchId) {
      toast.error("Branch not found. Please login again.");
      return;
    }
    if (!applicationDetails) {
      toast.error(
        isGroup
          ? "Please select a group member application first"
          : "Please search and select an application first",
      );
      return;
    }

    const sancAmount = Number(applicationDetails.Sanc_Amount ?? 0);
    const alreadyDisbursed = Number(applicationDetails.Disb_Amount ?? 0);
    const remainAmount = Number(
      applicationDetails.Remain_Amount ?? sancAmount - alreadyDisbursed,
    );
    const entryAmount = Number(data.disb_amount);

    if (
      remainAmount <= 0 ||
      (sancAmount > 0 && alreadyDisbursed >= sancAmount)
    ) {
      toast.error(
        "Sanction amount is fully disbursed. No remaining amount available for further disbursement.",
      );
      return;
    }

    if (!entryAmount || entryAmount <= 0 || Number.isNaN(entryAmount)) {
      toast.error("Disbursement amount must be greater than zero");
      return;
    }

    if (entryAmount > remainAmount) {
      toast.error(
        `Disbursement amount cannot exceed remaining amount (₹ ${remainAmount.toLocaleString("en-IN")})`,
      );
      return;
    }

    const charges = computeCharges(entryAmount, data);
    if (charges.netPayable < 0) {
      toast.error("Total charges cannot exceed the disbursement amount");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        appl_no:
          applicationDetails.Appl_No ||
          String(data.search_appl_no || "").trim(),
        disb_date: formatDate(data.disb_date),
        ref_ac_no: data.ref_ac_no || null,
        disb_amount: entryAmount,
        payment_mode: Number(data.payment_mode),
        remarks: data.remarks || "",
        branch_id: orgBranchId,
        charge_type: charges.chargeType,
        charges_amount: charges.chargeValue,
        insurance_charge_type: charges.insuranceType,
        insurance_charge: charges.insuranceValue,
        loan_charge: charges.loanCharge,
        loan_insurance_charge: charges.insuranceCharge,
      };

      const res = await postLoanDisbursementApi(payload);
      if (res?.status === 200 && res?.data?.message === "Success") {
        const responseData = res.data as any;
        const details =
          responseData.details ||
          `Loan disbursed successfully. Account No is ${responseData.account_no ?? ""}`;
        setSuccessMessage(
          typeof details === "string" ? details : JSON.stringify(details),
        );
        setOpenSuccessMessage(true);
        resetForm();
      } else {
        toast.error(res?.data?.details || "Failed to disburse loan");
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.details || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return {
    form,
    onSubmit,
    resetForm,
    loading,
    searchLoading,
    applicationDetails,
    paymentModes,
    paymentModeLocked,
    chargeSummary,
    isGroup,
    groupMembers,
    handleSearchApplication,
    handleSelectApplication,
    handleSelectGroup,
    handleSelectGroupMember,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
    setSuccessMessage,
    orgBranchId,
    disburseMode,
    handleDisburseModeChange,
    reloadGroupMembers,
  };
};
