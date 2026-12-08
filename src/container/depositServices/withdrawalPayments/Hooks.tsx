"use client";

import { useDispatch } from "react-redux";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import getCookieData from "@/src/utils/getCookieData";
import {
  clearAccountDetails,
  setAccountDetails,
  setDetailsLoading,
  setDetailsVisible,
  setPaymentModeList,
  setSubmitLoading,
} from "./withdrawalPaymentsReducer";
import {
  getWithdrawalSavingsAcDetailsApi,
  getWithdrawalSpecimenApi,
  getWithdrawalTransModeApi,
  postSavingsWithdrawalApi,
} from "./withdrawalPaymentsApi";
import type { DepositAccountRow } from "@/src/components/depositServices/AccountSearchDialog";
import {
  isNoSpecimenFlag,
  useSpecimenImage,
} from "@/src/hooks/use-specimen-image";

const defaultValues = {
  entryDate: "",
  accountNo: "",
  bearerName: "",
  paymentAmount: "",
  paymentMode: "",
  transactionNo: "",
};

const toNumberOrNull = (value: any) => {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

export const useWithdrawalPaymentsHook = () => {
  const dispatch = useDispatch();
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  const [openSuccessMessage, setOpenSuccessMessage] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  const {
    specimen,
    loadSpecimen,
    reloadSpecimen,
    clearSpecimen,
    markNoSpecimen,
  } = useSpecimenImage(getWithdrawalSpecimenApi);

  // Clear Redux account data when leaving the page
  useEffect(() => {
    dispatch(clearAccountDetails());
    return () => {
      dispatch(clearAccountDetails());
    };
  }, [dispatch]);

  const formSchema = yup.object({
    entryDate: yup.mixed().required("Entry date is required"),
    accountNo: yup
      .string()
      .required("Account number is required")
      .matches(/^\d+$/, "Account number must contain only digits"),
    bearerName: yup.string().notRequired(),
    paymentAmount: yup.string().required("Payment amount is required"),
    paymentMode: yup.string().required("Payment mode is required"),
    transactionNo: yup.string().when("paymentMode", {
      is: (val: string) => String(val) === "2",
      then: (schema) =>
        schema.required("Transaction number is required for Online/UPI"),
      otherwise: (schema) => schema.notRequired(),
    }),
  });

  const form = useForm<any>({
    resolver: yupResolver(formSchema),
    defaultValues,
  });

  const resetForm = () => {
    form.reset(defaultValues);
    dispatch(clearAccountDetails());
    clearSpecimen();
  };

  const loadDropdownData = async () => {
    try {
      const res = await getWithdrawalTransModeApi();
      if (res.status === 200) {
        dispatch(setPaymentModeList(res.data.details || []));
      }
    } catch (error) {
      console.error("Error loading payment modes:", error);
      toast.error("Failed to load payment modes");
    }
  };

  const handleSelectAccount = (row: DepositAccountRow) => {
    const accountNo = String(row.Account_No || "").trim();
    if (!accountNo) {
      toast.error("Invalid account number");
      return;
    }
    form.setValue("accountNo", accountNo, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const showAccountDetails = async () => {
    const isValid = await form.trigger(["entryDate", "accountNo"]);
    if (!isValid) return;

    const accountNo = String(form.getValues("accountNo") || "").trim();
    if (!accountNo) {
      toast.error("Enter account number");
      return;
    }

    try {
      dispatch(setDetailsLoading(true));
      const res = await getWithdrawalSavingsAcDetailsApi(accountNo);
      const details = (res.data as any)?.details;

      if (
        res.status === 200 &&
        (res.data?.message === "Data Found" ||
          details?.Message === "Success" ||
          details?.Error_No === 0)
      ) {
        if (details?.Error_No && details.Error_No !== 0) {
          dispatch(clearAccountDetails());
          clearSpecimen();
          toast.error(details?.Message || "Account not found");
          return;
        }

        dispatch(
          setAccountDetails({
            accountNo: String(details.Account_No ?? accountNo),
            holderName:
              details.Member_Name && details.Member_Code
                ? `${details.Member_Code} — ${details.Member_Name}`
                : details.Member_Name || "—",
            jointHolderName:
              details.Joint_Member_Name && details.Joint_Member_Code
                ? `${details.Joint_Member_Code} — ${details.Joint_Member_Name}`
                : details.Joint_Member_Name || "—",
            productName: details.Prod_Name || "—",
            balanceAmount: details.Cur_Balance || "0.00",
            branchName: details.Branch_Id
              ? `Branch ${details.Branch_Id}`
              : "—",
            operationMode: details.Operation_Mode_Name || "—",
          }),
        );
        dispatch(setDetailsVisible(true));
        form.clearErrors([
          "bearerName",
          "paymentAmount",
          "paymentMode",
          "transactionNo",
        ]);
        toast.success("Account details loaded");

        if (isNoSpecimenFlag(details.Has_Specimen)) {
          markNoSpecimen();
        } else {
          loadSpecimen(String(details.Account_No ?? accountNo));
        }
      } else {
        dispatch(clearAccountDetails());
        clearSpecimen();
        toast.error(
          details?.Message ||
            (res.data as any)?.details ||
            res.data?.message ||
            "Account not found",
        );
      }
    } catch (error: any) {
      dispatch(clearAccountDetails());
      clearSpecimen();
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to fetch account details",
      );
    } finally {
      dispatch(setDetailsLoading(false));
    }
  };

  const onSubmit = async (data: any) => {
    if (!orgBranchId) {
      toast.error("Branch not found. Please login again.");
      return;
    }

    const entryDate =
      data.entryDate instanceof Date
        ? format(data.entryDate, "yyyy-MM-dd")
        : data.entryDate
          ? format(new Date(data.entryDate), "yyyy-MM-dd")
          : "";

    const payload = {
      entry_date: entryDate,
      account_no: toNumberOrNull(data.accountNo),
      bearer_name: data.bearerName || null,
      payment_amount: toNumberOrNull(data.paymentAmount),
      trans_mode: toNumberOrNull(data.paymentMode),
      trans_no:
        String(data.paymentMode) === "2" ? data.transactionNo || null : null,
      branch_id: orgBranchId,
    };

    try {
      dispatch(setSubmitLoading(true));
      const res = await postSavingsWithdrawalApi(payload);

      if (res.status === 200 || res.data?.message === "Success") {
        const details =
          (res.data as any)?.details ||
          "Withdrawal payment posted successfully";
        setSuccessMessage(
          typeof details === "string" ? details : JSON.stringify(details),
        );
        setOpenSuccessMessage(true);
        resetForm();
      } else {
        toast.error(res.data?.details || res.data?.message || "Save failed");
      }
    } catch (error: any) {
      console.error("Error posting savings withdrawal:", error);
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to post withdrawal payment",
      );
    } finally {
      dispatch(setSubmitLoading(false));
    }
  };

  return {
    form,
    onSubmit,
    resetForm,
    showAccountDetails,
    handleSelectAccount,
    loadDropdownData,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
    specimen,
    reloadSpecimen,
  };
};
