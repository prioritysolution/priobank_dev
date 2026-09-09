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
  getLoanTransModeApi,
  getLoanAcDemandApi,
  postLoanInstallmentApi,
} from "./InstallmentCollectionApi";
import {
  setTransModes,
  setDemandDetails,
  clearDemandDetails,
} from "./InstallmentCollectionReducer";
import type { LoanApplRow } from "@/src/components/loanServices/groupFormation/ApplSearchDialog";
import type { LoanGroupRow } from "@/src/container/loanServices/groupFormation/GroupFormationReducer";
import { getLoanGroupApi } from "@/src/container/loanServices/groupFormation/GroupFormationApi";
import type { GroupMemberRow } from "@/src/components/loanServices/newApplication/GroupMembersTable";

const APPLICATION_FOR = {
  INDIVIDUAL: "individual",
  GROUP: "group",
} as const;

const defaultValues = {
  application_for: APPLICATION_FOR.INDIVIDUAL,
  search_account_no: "",
  group_id: "",
  group_code: "",
  group_name: "",
  collection_date: "",
  no_of_installment: "1",
  collection_amount: "",
  trans_mode: "",
};

const normalizeGroupMembers = (members: any[]): GroupMemberRow[] =>
  (Array.isArray(members) ? members : []).map((member) => ({
    ...member,
    Member_Id_Primary:
      member.Member_Id_Primary ??
      member.member_id ??
      member.Assoc_Id ??
      member.Member_Id,
  }));

const hasCollectibleAccount = (member: GroupMemberRow) => {
  const accountNo = String(member.Account_No ?? "").trim();
  return Boolean(accountNo && accountNo !== "0" && accountNo !== "-");
};

export const useInstallmentCollectionHook = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  const [openSuccessMessage, setOpenSuccessMessage] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [groupMembers, setGroupMembers] = useState<GroupMemberRow[]>([]);

  const demandDetails = useSelector(
    (state: any) => state.loanInstallmentSlice?.demandDetails || null,
  );

  const account = demandDetails?.account || null;

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrgBranchId(getCookieData<number | null>("PrioBankBranchId"));
    }
    loadTransModes();
    return () => {
      dispatch(clearDemandDetails());
    };
  }, [dispatch]);

  const loadTransModes = async () => {
    try {
      const res = await getLoanTransModeApi();
      if (res?.status === 200) {
        dispatch(setTransModes(res.data.details || []));
      }
    } catch (error) {
      console.error("Failed to fetch transaction modes", error);
    }
  };

  const formSchema = yup.object({
    application_for: yup.string().required("Type is required"),
    search_account_no: yup.string().notRequired(),
    group_id: yup.string().when("application_for", {
      is: APPLICATION_FOR.GROUP,
      then: (schema) => schema.required("Please select a loan group"),
      otherwise: (schema) => schema.notRequired(),
    }),
    group_code: yup.string().notRequired(),
    group_name: yup.string().notRequired(),
    collection_date: yup.mixed().required("Collection date is required"),
    no_of_installment: yup.string().required("No. of installments is required"),
    collection_amount: yup.string().required("Collection amount is required"),
    trans_mode: yup.string().required("Transaction mode is required"),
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
    dispatch(clearDemandDetails());
    form.setValue("collection_amount", "");
    form.setValue("no_of_installment", "1");
    form.setValue("trans_mode", "");

    if (applicationFor === APPLICATION_FOR.GROUP) {
      form.setValue("search_account_no", "");
      form.clearErrors("search_account_no");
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

  const loadDemandByAccount = async (
    account_no: string,
    as_on_date: string,
  ) => {
    const res = await getLoanAcDemandApi(account_no, as_on_date);
    const details = res?.data?.details;
    const accountData = details?.account;
    const schedule = Array.isArray(details?.schedule) ? details.schedule : [];

    if (
      res?.status === 200 &&
      (res?.data?.message === "Data Found" ||
        res?.data?.message === "Success") &&
      accountData &&
      (accountData.Error_No === 0 ||
        accountData.Message === "Success" ||
        accountData.Account_No)
    ) {
      dispatch(
        setDemandDetails({
          account: accountData,
          schedule,
        }),
      );

      const demandAmt = accountData.Demand_Amount;
      const installAmt = accountData.Install_Amount;
      form.setValue(
        "collection_amount",
        String(Number(demandAmt) > 0 ? demandAmt : (installAmt ?? "")),
      );
      form.setValue("search_account_no", account_no, {
        shouldDirty: true,
        shouldValidate: true,
      });
      toast.success("Account demand details loaded");
      return true;
    }

    dispatch(clearDemandDetails());
    toast.error(
      accountData?.Message ||
        (typeof details === "string" ? details : null) ||
        "Account details not found",
    );
    return false;
  };

  const handleSelectAccount = (row: LoanApplRow) => {
    const accountNo = String(row.Account_No || row.Appl_No || "").trim();
    if (!accountNo) {
      toast.error("Invalid account number");
      return;
    }
    form.setValue("search_account_no", accountNo, {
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
    dispatch(clearDemandDetails());
    form.setValue("collection_amount", "");
    toast.success(`Group ${row.Group_Code || row.Group_Name} selected`);
  };

  const handleSelectGroupMember = async (member: GroupMemberRow) => {
    const accountNo = String(member.Account_No ?? "").trim();
    const as_on_date = form.getValues("collection_date");

    if (!accountNo || accountNo === "0") {
      toast.error("This member has no loan account for collection");
      return;
    }
    if (!as_on_date) {
      toast.error("Collection date must be selected first");
      return;
    }

    setSearchLoading(true);
    try {
      await loadDemandByAccount(accountNo, formatDate(as_on_date));
    } catch (error: any) {
      dispatch(clearDemandDetails());
      toast.error(
        error?.response?.data?.details ||
          "Failed to fetch account demand details",
      );
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSearchAccount = async () => {
    const as_on_date = form.getValues("collection_date");
    if (!as_on_date) {
      toast.error("Collection date must be selected first");
      return;
    }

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
          dispatch(clearDemandDetails());
          form.setValue("collection_amount", "");

          const collectible = members.filter(hasCollectibleAccount);
          if (collectible.length === 0) {
            toast.error(
              "No disbursed loan accounts found for members of this group",
            );
          } else {
            toast.success(
              `${collectible.length} group member account(s) ready — select one to collect`,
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

    const account_no = String(form.getValues("search_account_no") || "").trim();
    if (!account_no) {
      toast.error("Please enter an account number");
      return;
    }

    setSearchLoading(true);
    try {
      await loadDemandByAccount(account_no, formatDate(as_on_date));
    } catch (error: any) {
      dispatch(clearDemandDetails());
      toast.error(
        error?.response?.data?.details ||
          "Failed to fetch account demand details",
      );
    } finally {
      setSearchLoading(false);
    }
  };

  const resetForm = () => {
    form.reset(defaultValues);
    setGroupMembers([]);
    dispatch(clearDemandDetails());
  };

  const onSubmit = async (data: any) => {
    if (!orgBranchId) {
      toast.error("Branch not found. Please login again.");
      return;
    }
    if (!account) {
      toast.error(
        isGroup
          ? "Please select a group member account first"
          : "Please search and select an account first",
      );
      return;
    }

    setLoading(true);
    try {
      const payload = {
        account_no: Number(account.Account_No || data.search_account_no),
        collection_date: formatDate(data.collection_date),
        no_of_installment: Number(data.no_of_installment),
        collection_amount: Number(data.collection_amount),
        trans_mode: Number(data.trans_mode),
        branch_id: Number(orgBranchId),
      };

      const res = await postLoanInstallmentApi(payload);
      const responseData = res?.data as any;
      if (res?.status === 200 && responseData?.message === "Success") {
        const details =
          responseData.details ||
          `Installment collected successfully. Receipt: ${responseData.receipt_no ?? ""}`;
        setSuccessMessage(
          typeof details === "string" ? details : JSON.stringify(details),
        );
        setOpenSuccessMessage(true);
        resetForm();
      } else {
        toast.error(responseData?.details || "Failed to collect installment");
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Something went wrong",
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
    searchLoading,
    demandDetails,
    isGroup,
    groupMembers,
    handleSearchAccount,
    handleSelectAccount,
    handleSelectGroup,
    handleSelectGroupMember,
    orgBranchId,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
  };
};
