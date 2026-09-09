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
  getDisbursePaymentModeApi,
  getLoanApplDetailsApi,
  postLoanDisbursementApi,
} from "./DisbursementApi";
import {
  setPaymentModes,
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
};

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
    return () => {
      dispatch(clearDisbursementData());
    };
  }, [dispatch]);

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

  useEffect(() => {
    dispatch(clearDisbursementData());
    form.setValue("disb_amount", "");
    form.setValue("disb_date", "");
    form.setValue("payment_mode", "");
    form.setValue("ref_ac_no", "");
    form.setValue("remarks", "");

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

  const resetForm = () => {
    form.reset(defaultValues);
    setGroupMembers([]);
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
    isGroup,
    groupMembers,
    handleSearchApplication,
    handleSelectApplication,
    handleSelectGroup,
    handleSelectGroupMember,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
  };
};
