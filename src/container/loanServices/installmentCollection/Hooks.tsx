"use client";

import { useForm, useWatch } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import getCookieData from "@/src/utils/getCookieData";

import {
  getInstallmentSbAcDetailsApi,
  getLoanTransModeApi,
  getLoanAcDemandApi,
  getMemberDepositAccountsApi,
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
  trans_no: "",
  sb_account_no: "",
};

const getUnpaidSchedule = (account: any, schedule: any[]) => {
  const lastPaid = Number(account?.Last_Paid_Instl_No) || 0;
  return (Array.isArray(schedule) ? schedule : [])
    .filter((row) => Number(row?.Instl_No) > lastPaid)
    .sort((a, b) => Number(a.Instl_No) - Number(b.Instl_No));
};

const sumInstallments = (rows: any[], count: number, fallback: number) =>
  rows
    .slice(0, Math.max(0, count))
    .reduce((sum, row) => sum + (Number(row?.Instl_Amount) || fallback), 0);

/**
 * Amount for the next `count` unpaid installments. Demand_Amount already covers
 * the due installments plus any overdue extras, so other counts are adjusted
 * from it by the schedule's installment amounts.
 */
export const calcCollectionAmount = (
  account: any,
  schedule: any[],
  count: number,
) => {
  if (!account || !Number.isFinite(count) || count < 1) return null;
  const unpaid = getUnpaidSchedule(account, schedule);
  const installAmt = Number(account.Install_Amount) || 0;
  const demand = Number(account.Demand_Amount) || 0;
  const dueCount = Number(account.Due_Installment_Count) || 0;
  if (unpaid.length === 0 && !installAmt) return null;

  const rows = unpaid.length ? unpaid : [];
  const sumFor = (n: number) =>
    rows.length
      ? sumInstallments(rows, n, installAmt) +
        Math.max(0, n - rows.length) * installAmt
      : n * installAmt;

  const amount =
    demand > 0 && dueCount > 0
      ? demand + sumFor(count) - sumFor(dueCount)
      : sumFor(count);
  return +Math.max(0, amount).toFixed(2);
};

export type SbAccountDetails = {
  accountNo: string;
  holderName: string;
  productName: string;
  balance: number;
  operationMode: string;
};

export type MemberSbAccountOption = {
  Id: string;
  Account_No: string;
  Label: string;
};

const normalizeCode = (value: unknown) =>
  String(value ?? "").trim().toUpperCase();

/** Loan demand rows carry either Member_Code or "CODE - Name" in Member_Code_Name. */
const getLoanMemberCode = (account: any) =>
  normalizeCode(
    account?.Member_Code ||
      String(account?.Member_Code_Name ?? "").split(/\s+[-—–]\s+/)[0],
  );

const toMemberSbOptions = (details: any, memberCode: string) => {
  const list = Array.isArray(details)
    ? details
    : details && typeof details === "object"
      ? [details]
      : [];

  const own = list.filter((row: any) => {
    if (!row?.Account_No) return false;
    const code = normalizeCode(
      row.Member_Code ||
        String(row.Member_Code_Name ?? "").split(/\s+[-—–]\s+/)[0],
    );
    return code === memberCode;
  });

  const savings = own.filter((row: any) =>
    /saving|\bsb\b/i.test(String(row.Prod_Name ?? "")),
  );

  return (savings.length ? savings : own).map((row: any) => {
    const balance = Number(row.Cur_Balance);
    return {
      Id: String(row.Account_No).trim(),
      Account_No: String(row.Account_No).trim(),
      Label: [
        String(row.Account_No).trim(),
        row.Prod_Name,
        Number.isFinite(balance)
          ? `₹${balance.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`
          : "",
      ]
        .filter(Boolean)
        .join(" — "),
    };
  });
};

const getTransModeLabel = (transModes: any[], code: unknown) => {
  if (code === null || code === undefined || code === "") return "";
  const mode = transModes.find(
    (item: any) => String(item?.Opt_Code) === String(code),
  );
  return String(mode?.Opt_Description ?? mode?.Option_Value ?? "");
};

export const isSavingsTransMode = (transModes: any[], code: unknown) =>
  /saving|\bsb\b/i.test(getTransModeLabel(transModes, code));

/** Non-cash, non-savings modes (Online/UPI, NEFT, ...) need a transaction reference. */
export const isNonCashTransMode = (transModes: any[], code: unknown) => {
  const label = getTransModeLabel(transModes, code);
  return (
    Boolean(label) &&
    !/cash/i.test(label) &&
    !isSavingsTransMode(transModes, code)
  );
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
  const [sbAccount, setSbAccount] = useState<SbAccountDetails | null>(null);
  const [sbLoading, setSbLoading] = useState(false);
  const [memberSbAccounts, setMemberSbAccounts] = useState<
    MemberSbAccountOption[]
  >([]);
  const [memberSbLoading, setMemberSbLoading] = useState(false);
  const skipAutoAmountFor = useRef<string | null>(null);

  const demandDetails = useSelector(
    (state: any) => state.loanInstallmentSlice?.demandDetails || null,
  );

  const account = demandDetails?.account || null;
  const transModes = useSelector(
    (state: any) => state.loanInstallmentSlice?.transModes || [],
  );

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
    no_of_installment: yup
      .string()
      .required("No. of installments is required")
      .test("installment-count", function (value) {
        const count = Number(value);
        if (!Number.isInteger(count) || count < 1) {
          return this.createError({ message: "Enter at least 1 installment" });
        }
        const remaining = getUnpaidSchedule(
          demandDetails?.account,
          demandDetails?.schedule || [],
        ).length;
        if (remaining > 0 && count > remaining) {
          return this.createError({
            message: `Only ${remaining} installment(s) remaining`,
          });
        }
        return true;
      }),
    collection_amount: yup.string().required("Collection amount is required"),
    trans_mode: yup.string().required("Transaction mode is required"),
    trans_no: yup
      .string()
      .trim()
      .test("trans-no-required", function (value) {
        if (!isNonCashTransMode(transModes, this.parent.trans_mode)) return true;
        if (value) return true;
        return this.createError({ message: "Transaction ID is required" });
      }),
    sb_account_no: yup
      .string()
      .trim()
      .test("sb-account", function (value) {
        if (!isSavingsTransMode(transModes, this.parent.trans_mode)) return true;
        if (!value) {
          return this.createError({
            message: "Savings account number is required",
          });
        }
        if (!sbAccount || sbAccount.accountNo !== value) {
          return this.createError({
            message: "Load a valid savings account",
          });
        }
        if (Number(this.parent.collection_amount) > sbAccount.balance) {
          return this.createError({
            message: "Insufficient balance in savings account",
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
  const isGroup = String(applicationFor) === APPLICATION_FOR.GROUP;
  const noOfInstallment = String(
    useWatch({ control: form.control, name: "no_of_installment" }) ?? "",
  );

  useEffect(() => {
    if (skipAutoAmountFor.current === noOfInstallment) {
      skipAutoAmountFor.current = null;
      return;
    }
    if (!demandDetails?.account) return;
    const amount = calcCollectionAmount(
      demandDetails.account,
      demandDetails.schedule || [],
      Number(noOfInstallment),
    );
    if (amount === null) return;
    form.setValue("collection_amount", amount.toFixed(2), {
      shouldValidate: true,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noOfInstallment]);

  const transMode = useWatch({ control: form.control, name: "trans_mode" });
  const showTransNo = isNonCashTransMode(transModes, transMode);
  const showSbAccount = isSavingsTransMode(transModes, transMode);
  const sbAccountNo = String(
    useWatch({ control: form.control, name: "sb_account_no" }) || "",
  ).trim();

  useEffect(() => {
    if (!showTransNo) {
      form.setValue("trans_no", "");
      form.clearErrors("trans_no");
    }
  }, [showTransNo, form]);

  useEffect(() => {
    if (!showSbAccount) {
      form.setValue("sb_account_no", "");
      form.clearErrors("sb_account_no");
      setSbAccount(null);
    }
  }, [showSbAccount, form]);

  useEffect(() => {
    if (!showSbAccount) return;
    if (!sbAccountNo) {
      setSbAccount(null);
      return;
    }
    if (sbAccount?.accountNo === sbAccountNo) return;

    setSbAccount(null);
    let cancelled = false;
    const timer = setTimeout(async () => {
      setSbLoading(true);
      try {
        const res = await getInstallmentSbAcDetailsApi(sbAccountNo);
        if (cancelled) return;
        const details = (res?.data as any)?.details;
        const ok =
          res?.status === 200 &&
          details &&
          typeof details === "object" &&
          (!details.Error_No || details.Error_No === 0) &&
          details.Account_No;

        if (ok) {
          setSbAccount({
            accountNo: String(details.Account_No ?? sbAccountNo),
            holderName:
              details.Member_Name && details.Member_Code
                ? `${details.Member_Code} — ${details.Member_Name}`
                : details.Member_Name || "—",
            productName: details.Prod_Name || "—",
            balance: Number(details.Cur_Balance) || 0,
            operationMode: details.Operation_Mode_Name || "—",
          });
          form.clearErrors("sb_account_no");
        } else {
          form.setError("sb_account_no", {
            message:
              details?.Message ||
              (typeof details === "string" ? details : "") ||
              "Savings account not found",
          });
        }
      } catch (error: any) {
        if (cancelled) return;
        form.setError("sb_account_no", {
          message:
            error?.response?.data?.details || "Failed to fetch savings account",
        });
      } finally {
        if (!cancelled) setSbLoading(false);
      }
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sbAccountNo, showSbAccount]);

  const loanMemberCode = getLoanMemberCode(account);

  useEffect(() => {
    setMemberSbAccounts([]);
    if (!showSbAccount || !loanMemberCode) return;

    let cancelled = false;
    const loadMemberAccounts = async () => {
      setMemberSbLoading(true);
      try {
        const res = await getMemberDepositAccountsApi(loanMemberCode);
        if (cancelled) return;
        const options =
          res?.status === 200
            ? toMemberSbOptions(res.data?.details, loanMemberCode)
            : [];
        setMemberSbAccounts(options);

        const current = String(form.getValues("sb_account_no") || "");
        if (!options.some((opt) => opt.Account_No === current)) {
          form.setValue(
            "sb_account_no",
            options.length === 1 ? options[0].Account_No : "",
          );
        }
      } catch (error) {
        if (!cancelled) setMemberSbAccounts([]);
        console.error("Failed to fetch member savings accounts", error);
      } finally {
        if (!cancelled) setMemberSbLoading(false);
      }
    };

    loadMemberAccounts();
    return () => {
      cancelled = true;
    };
  }, [showSbAccount, loanMemberCode, form]);

  useEffect(() => {
    dispatch(clearDemandDetails());
    form.setValue("collection_amount", "");
    form.setValue("no_of_installment", "1");
    form.setValue("trans_mode", "");
    form.setValue("trans_no", "");
    form.setValue("sb_account_no", "");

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
      const defaultCount = String(
        Math.max(1, Number(accountData.Due_Installment_Count) || 0),
      );
      skipAutoAmountFor.current =
        String(form.getValues("no_of_installment")) === defaultCount
          ? null
          : defaultCount;
      form.setValue("no_of_installment", defaultCount);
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
    setSbAccount(null);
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
        trans_no: showTransNo ? String(data.trans_no || "").trim() : null,
        sb_account_no:
          showSbAccount && sbAccount ? Number(sbAccount.accountNo) : null,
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
    showTransNo,
    showSbAccount,
    sbAccount,
    sbLoading,
    memberSbAccounts,
    memberSbLoading,
  };
};
