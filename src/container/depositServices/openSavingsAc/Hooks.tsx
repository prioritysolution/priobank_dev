"use client";

import { useDispatch } from "react-redux";
import * as yup from "yup";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import getCookieData from "@/src/utils/getCookieData";
import {
  setLoading,
  setOperationModeList,
  setPaymentModeList,
  setProductList,
  setRelationList,
} from "./openSavingsAcReducer";
import {
  getOpenSavingsMemberInfoApi,
  getOpenSavingsNomRelationApi,
  getOperationModeApi,
  getProdDepositApi,
  getSavingsTransModeApi,
  openSavingsAccountApi,
} from "./openSavingsAcApi";

const defaultValues = {
  openingDate: "",
  productName: "",
  firstHolder: "",
  firstHolderId: "",
  firstHolderName: "",
  jointHolder: "",
  jointHolderId: "",
  jointHolderName: "",
  nomineeName: "",
  nomineeAge: "",
  relation: "",
  nomineeAddress: "",
  operationMode: "",
  openingAmount: "",
  paymentMode: "",
  transactionNo: "",
};

const toNumberOrNull = (value: any) => {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

export const useOpenSavingsAcHook = () => {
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

  const formSchema = yup.object({
    openingDate: yup.mixed().required("Opening date is required"),
    productName: yup.string().required("Product name is required"),
    firstHolder: yup.string().required("First holder is required"),
    firstHolderId: yup.string().required("Valid first holder is required"),
    firstHolderName: yup.string().nullable(),
    jointHolder: yup.string().notRequired(),
    jointHolderId: yup.string().nullable(),
    jointHolderName: yup.string().nullable(),
    nomineeName: yup.string().notRequired(),
    nomineeAge: yup.string().notRequired(),
    relation: yup.string().notRequired(),
    nomineeAddress: yup.string().notRequired(),
    operationMode: yup.string().required("Operation mode is required"),
    openingAmount: yup.string().notRequired(),
    paymentMode: yup.string().notRequired(),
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

  const firstHolder = useWatch({ control: form.control, name: "firstHolder" });
  const jointHolder = useWatch({ control: form.control, name: "jointHolder" });

  useEffect(() => {
    if (!firstHolder) {
      form.setValue("firstHolderId", "");
      form.setValue("firstHolderName", "");
      return;
    }

    const fetchMember = async () => {
      try {
        const res = await getOpenSavingsMemberInfoApi(String(firstHolder));
        if (res.data.message === "Success") {
          const data = res.data.details[0];
          form.setValue("firstHolderId", String(data.Assoc_Id ?? ""));
          form.setValue("firstHolderName", data.Name ?? "");
          form.clearErrors("firstHolderId");
        } else {
          toast.error(res.data.details || "Member not found");
          form.setValue("firstHolderId", "");
          form.setValue("firstHolderName", "");
        }
      } catch (error) {
        console.error("Error fetching first holder:", error);
        form.setValue("firstHolderId", "");
        form.setValue("firstHolderName", "");
      }
    };

    fetchMember();
  }, [firstHolder]);

  useEffect(() => {
    if (!jointHolder) {
      form.setValue("jointHolderId", "");
      form.setValue("jointHolderName", "");
      return;
    }

    const fetchMember = async () => {
      try {
        const res = await getOpenSavingsMemberInfoApi(String(jointHolder));
        if (res.data.message === "Success") {
          const data = res.data.details[0];
          form.setValue("jointHolderId", String(data.Assoc_Id ?? ""));
          form.setValue("jointHolderName", data.Name ?? "");
        } else {
          toast.error(res.data.details || "Joint holder not found");
          form.setValue("jointHolderId", "");
          form.setValue("jointHolderName", "");
        }
      } catch (error) {
        console.error("Error fetching joint holder:", error);
        form.setValue("jointHolderId", "");
        form.setValue("jointHolderName", "");
      }
    };

    fetchMember();
  }, [jointHolder]);

  const resetForm = () => {
    form.reset(defaultValues);
  };

  const loadDropdownData = async () => {
    const normalizeList = (details: any) => {
      if (Array.isArray(details)) return details;
      if (details && typeof details === "object") return [details];
      return [];
    };

    const [productRes, operationRes, paymentRes, relationRes] =
      await Promise.allSettled([
        getProdDepositApi(),
        getOperationModeApi(),
        getSavingsTransModeApi(),
        getOpenSavingsNomRelationApi(),
      ]);

    if (productRes.status === "fulfilled" && productRes.value?.status === 200) {
      dispatch(setProductList(normalizeList(productRes.value.data?.details)));
    } else if (productRes.status === "rejected") {
      dispatch(setProductList([]));
      toast.error(
        productRes.reason?.response?.data?.details ||
          productRes.reason?.response?.data?.message ||
          "Failed to load products",
      );
    }

    if (
      operationRes.status === "fulfilled" &&
      operationRes.value?.status === 200
    ) {
      dispatch(
        setOperationModeList(normalizeList(operationRes.value.data?.details)),
      );
    }

    if (paymentRes.status === "fulfilled" && paymentRes.value?.status === 200) {
      dispatch(
        setPaymentModeList(normalizeList(paymentRes.value.data?.details)),
      );
    }

    if (
      relationRes.status === "fulfilled" &&
      relationRes.value?.status === 200
    ) {
      dispatch(setRelationList(normalizeList(relationRes.value.data?.details)));
    }
  };

  const onSubmit = async (data: any) => {
    if (!orgBranchId) {
      toast.error("Branch not found. Please login again.");
      return;
    }

    const openDate =
      data.openingDate instanceof Date
        ? format(data.openingDate, "yyyy-MM-dd")
        : data.openingDate
          ? format(new Date(data.openingDate), "yyyy-MM-dd")
          : "";

    const payload = {
      open_date: openDate,
      product_id: toNumberOrNull(data.productName),
      member_id: toNumberOrNull(data.firstHolderId),
      joint_member_id: toNumberOrNull(data.jointHolderId),
      nominee_name: data.nomineeName || null,
      nominee_age: toNumberOrNull(data.nomineeAge),
      nominee_relation: toNumberOrNull(data.relation),
      nominee_address: data.nomineeAddress || null,
      operation_mode: toNumberOrNull(data.operationMode),
      open_amount: toNumberOrNull(data.openingAmount),
      trans_mode: toNumberOrNull(data.paymentMode),
      trans_no:
        String(data.paymentMode) === "2" ? data.transactionNo || null : null,
      branch_id: orgBranchId,
    };

    if (!payload.member_id) {
      toast.error("Select a valid first holder from member search");
      return;
    }

    try {
      dispatch(setLoading(true));
      const res = await openSavingsAccountApi(payload);

      if (res.status === 200 || res.data?.message === "Success") {
        const details =
          (res.data as any)?.details ||
          `Savings Account opened successfully. Account No is ${(res.data as any)?.account_no ?? ""}`;
        setSuccessMessage(details);
        setOpenSuccessMessage(true);
        resetForm();
      } else {
        toast.error(res.data?.details || res.data?.message || "Save failed");
      }
    } catch (error: any) {
      console.error("Error opening savings account:", error);
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to open savings account",
      );
    } finally {
      dispatch(setLoading(false));
    }
  };

  return {
    form,
    onSubmit,
    resetForm,
    loadDropdownData,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
  };
};
