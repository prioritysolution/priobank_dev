"use client";

import getCookieData from "@/src/utils/getCookieData";

import { yupResolver } from "@hookform/resolvers/yup";

import {
  format,
  isAfter,
  isBefore,
  startOfDay,
  subMonths,
} from "date-fns";

import { useEffect, useState } from "react";

import {
  useForm,
} from "react-hook-form";

import {
  useDispatch,
} from "react-redux";

import * as yup from "yup";

import toast from "react-hot-toast";

import {
  getOperateBranchApi,
  getReceiptPaymentSummeryApi,
} from "./ReceiptPaymentSummeryApi";

import {
  setOperateBranch,
  setSummaryData,
} from "./ReceiptPaymentSummeryReducer";

import type {
  ReceiptPaymentFormValues,
} from "./ReceiptPaymentSummeryTypes";


/* ============================================================
   VALIDATION SCHEMA
============================================================ */

const formSchema: yup.ObjectSchema<ReceiptPaymentFormValues> =
  yup.object({

    /* -------------------------
       Branch
    ------------------------- */
    branchId: yup
      .string()
      .trim()
      .required("Please select a branch"),

    /* -------------------------
       From Date
    ------------------------- */
    fromDate: yup
      .date()
      .typeError(
        "Please select a valid From Date"
      )
      .required(
        "From Date is required"
      )

      .test(
        "from-date-not-future",
        "From Date cannot be in the future",
        (value) => {
          if (!value) {
            return false;
          }

          return !isAfter(
            startOfDay(value),
            startOfDay(new Date())
          );
        }
      ),

    /* -------------------------
       To Date
    ------------------------- */
    toDate: yup
      .date()
      .typeError(
        "Please select a valid To Date"
      )
      .required(
        "To Date is required"
      )

      /* Cannot be future */
      .test(
        "to-date-not-future",
        "To Date cannot be in the future",
        (value) => {
          if (!value) {
            return false;
          }

          return !isAfter(
            startOfDay(value),
            startOfDay(new Date())
          );
        }
      )

      /* Must be >= From Date */
      .test(
        "valid-date-range",
        "To Date must be greater than or equal to From Date",
        function (value) {

          const {
            fromDate,
          } = this.parent as ReceiptPaymentFormValues;

          if (!value || !fromDate) {
            return true;
          }

          return !isBefore(
            startOfDay(value),
            startOfDay(fromDate)
          );
        }
      )

      /* Maximum 1 year */
      .test(
        "maximum-date-range",
        "Report period cannot exceed 1 year",
        function (value) {

          const {
            fromDate,
          } = this.parent as ReceiptPaymentFormValues;

          if (!value || !fromDate) {
            return true;
          }

          const from =
            startOfDay(fromDate);

          const to =
            startOfDay(value);

          const differenceInDays =
            (to.getTime() - from.getTime()) /
            (1000 * 60 * 60 * 24);

          return differenceInDays <= 366;
        }
      ),
  });


/* ============================================================
   HOOK
============================================================ */

export const useReceiptPaymentSummery = () => {

  const dispatch = useDispatch();

  const [
    orgBranchId,
    setOrgBranchId,
  ] = useState<number | null>(null);

  const [
    loading,
    setLoading,
  ] = useState(false);


  /* ==========================================================
     DEFAULT DATES
  ========================================================== */

  const today =
    startOfDay(new Date());

  const oneMonthAgo =
    subMonths(today, 1);


  /* ==========================================================
     GET LOGGED-IN BRANCH
  ========================================================== */

  useEffect(() => {

    if (
      typeof window === "undefined"
    ) {
      return;
    }

    const cookieBranchId =
      getCookieData<string | number | null>(
        "PrioBankBranchId"
      );

    if (
      cookieBranchId !== null &&
      cookieBranchId !== undefined &&
      cookieBranchId !== ""
    ) {

      setOrgBranchId(
        Number(cookieBranchId)
      );

    } else {

      setOrgBranchId(null);

    }

  }, []);


  /* ==========================================================
     REACT HOOK FORM
  ========================================================== */

  const form =
    useForm<ReceiptPaymentFormValues>({
      resolver:
        yupResolver(formSchema),

      defaultValues: {
        branchId: "",

        fromDate:
          oneMonthAgo,

        toDate:
          today,
      },

      /*
       * Don't show validation errors
       * before first submit.
       */
      mode: "onSubmit",

      /*
       * After submit, revalidate
       * when user changes a field.
       */
      reValidateMode:
        "onChange",

      shouldFocusError: true,
    });


  /* ==========================================================
     GET OPERATING BRANCH
  ========================================================== */

  const getOperateBranchApiCall =
    async (
      branchId: string
    ) => {

      try {

        const res =
          await getOperateBranchApi(
            branchId
          );

        if (
          res?.status === 200
        ) {

          const branches =
            res?.data?.details ||
            res?.data?.data ||
            [];

          dispatch(
            setOperateBranch(
              Array.isArray(branches)
                ? branches
                : []
            )
          );

        } else {

          dispatch(
            setOperateBranch([])
          );

          toast.error(
            res?.data?.message ||
            "Unable to load branch list"
          );
        }

      } catch (error) {

        console.error(
          "Operate Branch API Error:",
          error
        );

        dispatch(
          setOperateBranch([])
        );

        toast.error(
          "Unable to load branch list"
        );
      }
    };


  /* ==========================================================
     RECEIPT PAYMENT SUMMARY API
  ========================================================== */

  const receiptPaymentSummeryApiCall =
    async (
      branchId: string,
      fromDate: string,
      toDate: string
    ) => {

      try {

        setLoading(true);

        const res =
          await getReceiptPaymentSummeryApi(
            branchId || "0",
            fromDate,
            toDate
          );


        /* -----------------------------------------
           SUCCESS
        ----------------------------------------- */

        if (
          res?.status === 200 &&
          res?.data?.status === true
        ) {

          const apiData =
            res?.data?.data;


          if (!apiData) {

            dispatch(
              setSummaryData(null)
            );

            toast.error(
              "No report data received"
            );

            return;
          }


          const receipts =
            Array.isArray(
              apiData?.receipts
            )
              ? apiData.receipts
              : [];


          const payments =
            Array.isArray(
              apiData?.payments
            )
              ? apiData.payments
              : [];


          const totals =
            apiData?.totals || {};


          /*
           * Store the complete backend
           * response object.
           *
           * Do NOT flatten receipts/payments
           * into one array.
           */

          dispatch(
            setSummaryData({

              from_date:
                apiData?.from_date ||
                fromDate,

              to_date:
                apiData?.to_date ||
                toDate,

              branch_id:
                apiData?.branch_id ??
                Number(branchId || 0),

              receipts,

              payments,

              totals,
            })
          );


          /* ---------------------------------------
             SUCCESS MESSAGE
          --------------------------------------- */

          const recordCount =
            receipts.length +
            payments.length;

          if (
            recordCount === 0
          ) {

            toast.success(
              "Report generated. No records found for the selected period."
            );

          } else {

            toast.success(
              "Receipt Payment Summary loaded successfully"
            );
          }

        }

        /* -----------------------------------------
           API ERROR
        ----------------------------------------- */

        else {

          dispatch(
            setSummaryData(null)
          );

          toast.error(
            res?.data?.message ||
            "Failed to load Receipt Payment Summary"
          );
        }

      } catch (error: any) {

        console.error(
          "Receipt Payment Summary API Error:",
          error
        );

        dispatch(
          setSummaryData(null)
        );

        toast.error(
          error?.response?.data?.message ||
          "Unable to load Receipt Payment Summary"
        );

      } finally {

        setLoading(false);

      }
    };


  /* ==========================================================
     SUBMIT
  ========================================================== */

  const onSubmit =
    async (
      data: ReceiptPaymentFormValues
    ) => {

      try {

        const formattedFromDate =
          format(
            data.fromDate,
            "yyyy-MM-dd"
          );


        const formattedToDate =
          format(
            data.toDate,
            "yyyy-MM-dd"
          );


        const branchId =
          data.branchId || "0";


        await receiptPaymentSummeryApiCall(
          branchId,
          formattedFromDate,
          formattedToDate
        );

      } catch (error) {

        console.error(
          "Receipt Payment Summary Submit Error:",
          error
        );

        setLoading(false);

      }
    };


  /* ==========================================================
     RESET
  ========================================================== */

  const resetForm = () => {

    form.reset({

      branchId:
        orgBranchId !== null
          ? orgBranchId.toString()
          : "",

      fromDate:
        oneMonthAgo,

      toDate:
        today,
    });


    /*
     * Explicitly clear any
     * existing validation errors.
     */

    form.clearErrors();


    /*
     * Clear previous report.
     */

    dispatch(
      setSummaryData(null)
    );
  };


  /* ==========================================================
     RETURN
  ========================================================== */

  return {

    form,

    onSubmit,

    getOperateBranchApiCall,

    orgBranchId,

    loading,

    resetForm,

  };
};