"use client";

import { useDispatch } from "react-redux";
import * as yup from "yup";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import toast from "react-hot-toast";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { getApiErrorMessage } from "@/src/utils/getApiErrorMessage";
import {
  isNoSpecimenFlag,
  useSpecimenImage,
} from "@/src/hooks/use-specimen-image";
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
  getOpenSavingsSpecimenApi,
  getProdDepositApi,
  getSavingsAccountByIdApi,
  getSavingsAccountListApi,
  getSavingsTransModeApi,
  openSavingsAccountApi,
  updateSavingsAccountApi,
  uploadSavingsSpecimenApi,
} from "./openSavingsAcApi";

export const SPECIMEN_MAX_SIZE_MB = 10;
export const SPECIMEN_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];
export const SPECIMEN_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "gif"];
export const SPECIMEN_ACCEPT = [
  ...SPECIMEN_EXTENSIONS.map((ext) => `.${ext}`),
  ...SPECIMEN_MIME_TYPES,
].join(",");

/** Returns an error message, or "" when the file is an allowed specimen image. */
export const getSpecimenFileError = (file: File) => {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (
    !SPECIMEN_EXTENSIONS.includes(ext) ||
    (file.type && !SPECIMEN_MIME_TYPES.includes(file.type))
  ) {
    return "Only JPG, JPEG, PNG, WEBP or GIF images are allowed";
  }
  if (file.size > SPECIMEN_MAX_SIZE_MB * 1024 * 1024) {
    return `Image must be ${SPECIMEN_MAX_SIZE_MB} MB or smaller`;
  }
  return "";
};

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
  specimen: null as File | null,
};

const toNumberOrNull = (value: any) => {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

const toText = (value: unknown) =>
  value === null || value === undefined ? "" : String(value);

const normalizeRows = (details: any): any[] => {
  if (Array.isArray(details)) return details;
  if (details && typeof details === "object") return [details];
  return [];
};

/** Calendar day from "yyyy-MM-dd[ ...]" or "dd-MM-yyyy", as a Date at local noon. */
const toNoonDate = (value: unknown): Date | "" => {
  const raw = toText(value).trim().split(/[ T]/)[0];
  let m = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
  m = raw.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
  if (m) return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), 12);
  return "";
};

export type SavingsAccountRecord = {
  Account_Id?: number;
  Account_No?: string | number;
  Open_Date?: string;
  Product_Id?: number;
  Prod_Name?: string;
  Member_Id?: number;
  Member_Code?: string;
  Member_Name?: string;
  Joint_Member_Id?: number | null;
  Joint_Member_Code?: string | null;
  Joint_Member_Name?: string | null;
  Operation_Mode?: number | string | null;
  Nominee_Name?: string | null;
  Nominee_Age?: number | string | null;
  Nominee_Relation?: number | string | null;
  Nominee_Address?: string | null;
  Has_Specimen?: boolean | number | string | null;
};

const recordToFormValues = (rec: SavingsAccountRecord) => ({
  ...defaultValues,
  openingDate: toNoonDate(rec.Open_Date),
  productName: toText(rec.Product_Id),
  firstHolder: toText(rec.Member_Code),
  firstHolderId: toText(rec.Member_Id),
  firstHolderName: toText(rec.Member_Name),
  jointHolder: toText(rec.Joint_Member_Code),
  jointHolderId: toText(rec.Joint_Member_Id),
  jointHolderName: toText(rec.Joint_Member_Name),
  nomineeName: toText(rec.Nominee_Name),
  nomineeAge: toText(rec.Nominee_Age),
  relation: toText(rec.Nominee_Relation),
  nomineeAddress: toText(rec.Nominee_Address),
  operationMode: toText(rec.Operation_Mode),
});

export const useOpenSavingsAcHook = (editAccountId?: string | null) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isEdit = !!editAccountId;
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  const [openSuccessMessage, setOpenSuccessMessage] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [editAccount, setEditAccount] = useState<SavingsAccountRecord | null>(
    null,
  );
  const [editLoading, setEditLoading] = useState(isEdit);
  const [editLoadError, setEditLoadError] = useState("");
  const [partialPrefill, setPartialPrefill] = useState(false);
  const loadedValuesRef = useRef<ReturnType<typeof recordToFormValues> | null>(
    null,
  );
  /** Member codes whose id/name are already in the form — skip re-lookup for them. */
  const knownFirstCodeRef = useRef("");
  const knownJointCodeRef = useRef("");
  const {
    specimen: currentSpecimen,
    loadSpecimen,
    reloadSpecimen,
    markNoSpecimen,
  } = useSpecimenImage(getOpenSavingsSpecimenApi);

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
    jointHolderId: yup
      .string()
      .nullable()
      .test(
        "jointHolderFound",
        "Select a valid joint holder from member search",
        function (id) {
          return !this.parent.jointHolder || !!id;
        },
      )
      .test(
        "notFirstHolder",
        "Joint holder cannot be the same as the first holder",
        function (id) {
          return !id || String(id) !== String(this.parent.firstHolderId || "");
        },
      ),
    jointHolderName: yup.string().nullable(),
    nomineeName: yup.string().notRequired(),
    nomineeAge: yup
      .string()
      .notRequired()
      .test(
        "age",
        "Enter a valid age (0-120)",
        (v) => !v || (/^\d+$/.test(v) && Number(v) <= 120),
      ),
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
    specimen: yup
      .mixed<File>()
      .nullable()
      .test(
        "specimenFile",
        "Invalid specimen image",
        function (file) {
          if (!file) return true;
          const message = getSpecimenFileError(file);
          return message ? this.createError({ message }) : true;
        },
      ),
  });

  const form = useForm<any>({
    resolver: yupResolver(formSchema),
    defaultValues,
  });

  const firstHolder = useWatch({ control: form.control, name: "firstHolder" });
  const jointHolder = useWatch({ control: form.control, name: "jointHolder" });

  useEffect(() => {
    if (!firstHolder) {
      knownFirstCodeRef.current = "";
      form.setValue("firstHolderId", "");
      form.setValue("firstHolderName", "");
      return;
    }
    if (firstHolder === knownFirstCodeRef.current) return;
    knownFirstCodeRef.current = firstHolder;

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
      knownJointCodeRef.current = "";
      form.setValue("jointHolderId", "");
      form.setValue("jointHolderName", "");
      return;
    }
    if (jointHolder === knownJointCodeRef.current) return;
    knownJointCodeRef.current = jointHolder;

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

  const applyFormValues = useCallback(
    (values: ReturnType<typeof recordToFormValues>) => {
      knownFirstCodeRef.current = values.firstHolderId ? values.firstHolder : "";
      knownJointCodeRef.current = values.jointHolderId ? values.jointHolder : "";
      form.reset(values);
    },
    [form],
  );

  const resetForm = () => {
    if (isEdit && loadedValuesRef.current) {
      applyFormValues(loadedValuesRef.current);
      return;
    }
    form.reset(defaultValues);
  };

  useEffect(() => {
    if (!editAccountId) return;
    let cancelled = false;

    const findInList = async (): Promise<SavingsAccountRecord | null> => {
      try {
        const res = await getSavingsAccountListApi();
        return (
          normalizeRows(res?.data?.details).find(
            (row) => String(row?.Account_Id) === String(editAccountId),
          ) ?? null
        );
      } catch {
        return null;
      }
    };

    (async () => {
      setEditLoading(true);
      setEditLoadError("");
      setPartialPrefill(false);

      let record: SavingsAccountRecord | null = null;
      let partial = false;
      try {
        const res = await getSavingsAccountByIdApi(editAccountId);
        const message = res?.data?.message;
        if (
          res?.status === 200 &&
          (message === "Data Found" || message === "Success")
        ) {
          record = normalizeRows(res.data?.details)[0] ?? null;
        }
      } catch {
        record = null;
      }

      if (!record) {
        record = await findInList();
        partial = !!record;
      }
      if (cancelled) return;

      if (!record) {
        setEditLoadError("Savings account not found or could not be loaded.");
        setEditLoading(false);
        return;
      }

      const values = recordToFormValues(record);
      loadedValuesRef.current = values;
      setEditAccount(record);
      setPartialPrefill(partial);
      applyFormValues(values);
      setEditLoading(false);

      if (isNoSpecimenFlag(record.Has_Specimen) || record.Account_No == null) {
        markNoSpecimen();
      } else {
        loadSpecimen(String(record.Account_No));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [editAccountId, applyFormValues, loadSpecimen, markNoSpecimen]);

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

  /** The account is already saved at this point, so a failed upload only warns. */
  const uploadSpecimen = async (file: File, openRes: any) => {
    const accountId = openRes?.account_id ?? openRes?.Account_Id;
    const accountNo = openRes?.account_no ?? openRes?.Account_No;
    if (accountId == null && accountNo == null) {
      toast.error(
        "Account saved, but specimen was not uploaded (account no missing). Upload it later.",
      );
      return;
    }

    const body = new FormData();
    if (accountId != null) body.append("account_id", String(accountId));
    if (accountNo != null) body.append("account_no", String(accountNo));
    body.append("specimen", file, file.name);

    try {
      await uploadSavingsSpecimenApi(body);
    } catch (error: any) {
      console.error("Error uploading specimen:", error);
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Account saved, but specimen upload failed. Upload it later.",
      );
    }
  };

  const onUpdate = async (data: any) => {
    if (!editAccount || editAccount.Account_Id == null) {
      toast.error("Account not loaded");
      return;
    }

    const payload = {
      account_id: editAccount.Account_Id,
      joint_member_id: toNumberOrNull(data.jointHolderId),
      operation_mode: toNumberOrNull(data.operationMode),
      nominee_name: String(data.nomineeName || "").trim() || null,
      nominee_age: toNumberOrNull(data.nomineeAge),
      nominee_relation: toNumberOrNull(data.relation),
      nominee_address: String(data.nomineeAddress || "").trim() || null,
    };

    try {
      dispatch(setLoading(true));
      const res = await updateSavingsAccountApi(payload);
      if (res?.status === 200) {
        if (data.specimen instanceof File) {
          await uploadSpecimen(data.specimen, {
            account_id: editAccount.Account_Id,
            account_no: editAccount.Account_No,
          });
        }
        toast.success(
          (typeof res.data?.details === "string" && res.data.details) ||
            "Savings account updated successfully",
        );
        router.push("/depositServices/savingsAcList");
        return;
      }
      toast.error(res?.data?.details || res?.data?.message || "Update failed");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update savings account"));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const onSubmit = async (data: any) => {
    if (isEdit) {
      await onUpdate(data);
      return;
    }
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
        const resData = res.data as any;
        const details =
          resData?.details ||
          `Savings Account opened successfully. Account No is ${resData?.account_no ?? ""}`;

        if (data.specimen instanceof File) {
          await uploadSpecimen(data.specimen, resData);
        }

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
    isEdit,
    editAccount,
    editLoading,
    editLoadError,
    partialPrefill,
    currentSpecimen,
    reloadSpecimen,
  };
};
