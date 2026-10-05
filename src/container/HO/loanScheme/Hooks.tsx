"use client";

import { useForm, useWatch } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch, useSelector } from "react-redux";
import { useCallback, useEffect } from "react";
import toast from "react-hot-toast";
import {
  addLoanSchemeApi,
  getChargeTypeApi,
  getDuraUnitApi,
  getLoanSchemeListApi,
  getLoanTypeApi,
  updateLoanSchemeApi,
} from "./loanSchemeApis";
import {
  clearLoanSchemeData,
  setChargeTypeOptions,
  setDuraUnitOptions,
  setLoading,
  setLoanTypeOptions,
  setSchemeList,
} from "./loanSchemeReducer";
import {
  isWeeklyLoanType,
  type LoanSchemeFormValues,
  type LoanTypeOption as ApplOption,
} from "./loanSchemeTypes";

const defaultValues: LoanSchemeFormValues = {
  prod_name: "",
  short_name: "",
  roi: "",
  max_sanc_amt: "",
  max_duration: "",
  dura_unit: "",
  loan_type: "",
  charges_amount: "",
  charge_type: "",
  insurance_charge: "",
  insurance_charge_type: "",
  per_hundred_ewi: "",
  is_active: "1",
};

const toNumberOrNull = (value: any) => {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

const toApplOption = (row: any): ApplOption => ({
  Opt_Code: row?.Opt_Code ?? row?.opt_code ?? row?.Opt_Id ?? row?.opt_id ?? "",
  Opt_Description:
    row?.Opt_Description ??
    row?.opt_description ??
    row?.Opt_Desc ??
    row?.Opt_Name ??
    String(row?.Opt_Code ?? ""),
});

const parseApplOptions = (
  result: PromiseSettledResult<any>,
  errorMessage: string,
): ApplOption[] => {
  if (result.status === "rejected") {
    toast.error(
      result.reason?.response?.data?.details ||
        result.reason?.response?.data?.message ||
        errorMessage,
    );
    return [];
  }

  if (result.value?.status !== 200) return [];

  const res = result.value.data;
  const rows = res?.details || res?.Data || res?.data || [];
  return Array.isArray(rows) ? rows.map(toApplOption) : [];
};

export const useLoanSchemeHook = () => {
  const dispatch = useDispatch();
  const loanTypeOptions = useSelector(
    (state: any) => state.loanSchemeSlice?.loanTypeOptions || [],
  );

  const formSchema = yup.object({
    prod_name: yup.string().required("Product name is required"),
    short_name: yup.string().required("Short name is required"),
    roi: yup.string().required("RoI is required"),
    max_sanc_amt: yup.string().required("Max amount is required"),
    max_duration: yup.string().required("Max duration is required"),
    dura_unit: yup.string().required("Duration unit is required"),
    loan_type: yup.string().required("Loan type is required"),
    charges_amount: yup.string().required("Charges amount is required"),
    charge_type: yup.string().required("Charge type is required"),
    insurance_charge: yup.string().nullable().notRequired(),
    insurance_charge_type: yup.string().nullable().notRequired(),
    per_hundred_ewi: yup.string().when("loan_type", {
      is: (loanType: string) => isWeeklyLoanType(loanTypeOptions, loanType),
      then: (schema) =>
        schema
          .required("Per 100 EWI amount is required")
          .test(
            "is-valid-amount",
            "Enter a valid amount",
            (value) =>
              !value || (!Number.isNaN(Number(value)) && Number(value) >= 0),
          ),
      otherwise: (schema) => schema.nullable().notRequired(),
    }),
    is_active: yup.string().required("Status is required"),
  });

  const form = useForm<LoanSchemeFormValues>({
    resolver: yupResolver(formSchema) as any,
    defaultValues,
  });

  const loanType = useWatch({ control: form.control, name: "loan_type" });
  const isEwiLoanType = isWeeklyLoanType(loanTypeOptions, loanType);

  useEffect(() => {
    if (!isEwiLoanType && form.getValues("per_hundred_ewi")) {
      form.setValue("per_hundred_ewi", "");
      form.clearErrors("per_hundred_ewi");
    }
  }, [isEwiLoanType, form]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        dispatch(setLoading(true));
        const [schemeRes, loanTypeRes, duraUnitRes, chargeTypeRes] =
          await Promise.allSettled([
            getLoanSchemeListApi(),
            getLoanTypeApi(),
            getDuraUnitApi(),
            getChargeTypeApi(),
          ]);

        if (cancelled) return;

        if (schemeRes.status === "fulfilled" && schemeRes.value?.status === 200) {
          dispatch(setSchemeList(schemeRes.value.data?.details || []));
        } else {
          dispatch(setSchemeList([]));
          if (schemeRes.status === "rejected") {
            toast.error(
              schemeRes.reason?.response?.data?.details ||
                schemeRes.reason?.response?.data?.message ||
                "Failed to load loan schemes",
            );
          }
        }

        if (
          loanTypeRes.status === "fulfilled" &&
          loanTypeRes.value?.status === 200
        ) {
          dispatch(setLoanTypeOptions(loanTypeRes.value.data?.details || []));
        } else {
          dispatch(setLoanTypeOptions([]));
          if (loanTypeRes.status === "rejected") {
            toast.error(
              loanTypeRes.reason?.response?.data?.details ||
                loanTypeRes.reason?.response?.data?.message ||
                "Failed to load loan types",
            );
          }
        }

        dispatch(
          setDuraUnitOptions(
            parseApplOptions(duraUnitRes, "Failed to load duration units"),
          ),
        );

        dispatch(
          setChargeTypeOptions(
            parseApplOptions(chargeTypeRes, "Failed to load charge types"),
          ),
        );
      } finally {
        if (!cancelled) dispatch(setLoading(false));
      }
    };

    load();

    return () => {
      cancelled = true;
      dispatch(clearLoanSchemeData());
    };
  }, [dispatch]);

  const loadSchemeList = useCallback(async () => {
    try {
      dispatch(setLoading(true));
      const res = await getLoanSchemeListApi();
      if (res?.status === 200) {
        dispatch(setSchemeList(res.data?.details || []));
      } else {
        dispatch(setSchemeList([]));
      }
    } catch (error: any) {
      dispatch(setSchemeList([]));
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to load loan schemes",
      );
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const buildPayload = (data: LoanSchemeFormValues, productId?: number) => {
    const payload: Record<string, any> = {
      prod_name: data.prod_name.trim(),
      short_name: data.short_name.trim(),
      roi: toNumberOrNull(data.roi),
      max_sanc_amt: toNumberOrNull(data.max_sanc_amt),
      max_duration: toNumberOrNull(data.max_duration),
      dura_unit: toNumberOrNull(data.dura_unit),
      loan_type: toNumberOrNull(data.loan_type),
      charges_amount: toNumberOrNull(data.charges_amount),
      charge_type: toNumberOrNull(data.charge_type),
      insurance_charge: toNumberOrNull(data.insurance_charge),
      insurance_charge_type: toNumberOrNull(data.insurance_charge_type),
      per_hundred_ewi: isWeeklyLoanType(loanTypeOptions, data.loan_type)
        ? toNumberOrNull(data.per_hundred_ewi)
        : null,
      is_active: toNumberOrNull(data.is_active) ?? 1,
    };

    if (productId !== undefined) {
      payload.product_id = productId;
    }

    return payload;
  };

  const handleAddScheme = async (data: LoanSchemeFormValues) => {
    try {
      const res = await addLoanSchemeApi(buildPayload(data));
      if (res?.status === 200) {
        toast.success(res.data?.details || "Loan scheme added successfully");
        await loadSchemeList();
        return true;
      }

      toast.error(res?.data?.details || res?.data?.message || "Add failed");
      return false;
    } catch (error: any) {
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to add loan scheme",
      );
      return false;
    }
  };

  const handleUpdateScheme = async (
    data: LoanSchemeFormValues,
    productId: number,
  ) => {
    try {
      const res = await updateLoanSchemeApi(buildPayload(data, productId));
      if (res?.status === 200) {
        toast.success(res.data?.details || "Loan scheme updated successfully");
        await loadSchemeList();
        return true;
      }

      toast.error(res?.data?.details || res?.data?.message || "Update failed");
      return false;
    } catch (error: any) {
      toast.error(
        error?.response?.data?.details ||
          error?.response?.data?.message ||
          "Failed to update loan scheme",
      );
      return false;
    }
  };

  return {
    form,
    handleAddScheme,
    handleUpdateScheme,
    isEwiLoanType,
  };
};
