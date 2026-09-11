"use client";

import { useCallback, useState } from "react";

import { useForm, type Resolver } from "react-hook-form";

import * as yup from "yup";

import { yupResolver } from "@hookform/resolvers/yup";

import { useDispatch } from "react-redux";

import {
  format,
  isAfter,
  isBefore,
  startOfDay,
} from "date-fns";

import toast from "react-hot-toast";

import {
  setTreeData,
  setSelectedAgentBusiness,
  clearSelectedAgentBusiness,
  clearTeamBusinessData,
  setSelectedAgent,
  setDetailsLoading,
  setTeamBusinessError,
} from "./TeamBusinessReducer";

import {
  getSelfBusinessApi,
  getTeamBusinessApi,
} from "./TeamBusinessApi";

/* ============================================================
   FORM TYPE
============================================================ */

export interface TeamBusinessFormValues {
  agentCode: string;
  fromDate: Date | string;
  toDate: Date | string;
}

/* ============================================================
   VALIDATION
============================================================ */

const formSchema = yup.object({
  agentCode: yup
    .string()
    .trim()
    .required("Agent Code is required")
    .min(
      2,
      "Please enter a valid Agent Code",
    )
    .max(
      20,
      "Agent Code is too long",
    )
    .matches(
      /^[A-Za-z0-9-]+$/,
      "Agent Code can contain only letters, numbers and hyphen",
    ),

  fromDate: yup
    .date()
    .typeError(
      "Please select a valid From Date",
    )
    .required(
      "From Date is required",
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
          startOfDay(new Date()),
        );
      },
    ),

  toDate: yup
    .date()
    .typeError(
      "Please select a valid To Date",
    )
    .required(
      "To Date is required",
    )
    .test(
      "to-date-not-future",
      "To Date cannot be in the future",
      (value) => {
        if (!value) {
          return false;
        }

        return !isAfter(
          startOfDay(value),
          startOfDay(new Date()),
        );
      },
    )
    .test(
      "valid-date-range",
      "To Date must be greater than or equal to From Date",
      function (value) {
        const { fromDate } =
          this.parent;

        if (!value || !fromDate) {
          return true;
        }

        return !isBefore(
          startOfDay(value),
          startOfDay(
            new Date(fromDate),
          ),
        );
      },
    ),
});

/* ============================================================
   HOOK
============================================================ */

export const useTeamBusinessHook = () => {
  const dispatch = useDispatch();

  /* ==========================================================
     LOADING
  ========================================================== */

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    detailsLoading,
    setDetailsLoadingState,
  ] = useState(false);

  /* ==========================================================
     FORM
  ========================================================== */

  const form =
    useForm<TeamBusinessFormValues>({
      resolver: yupResolver(
        formSchema,
      ) as Resolver<TeamBusinessFormValues>,

      defaultValues: {
        agentCode: "",
        fromDate: "",
        toDate: "",
      },

      mode: "onSubmit",

      reValidateMode:
        "onChange",
    });

  /* ==========================================================
     FORMAT DATE
  ========================================================== */

  const getFormattedDates = (
    data: TeamBusinessFormValues,
  ) => {
    let fromDate = "";
    let toDate = "";

    if (data.fromDate) {
      fromDate = format(
        new Date(data.fromDate),
        "yyyy-MM-dd",
      );
    }

    if (data.toDate) {
      toDate = format(
        new Date(data.toDate),
        "yyyy-MM-dd",
      );
    }

    return {
      fromDate,
      toDate,
    };
  };

  /* ==========================================================
     LOAD BUSINESS FOR SELECTED AGENT
     
     IMPORTANT:
     TeamBusinessTree sends the COMPLETE agent object.

     Example:

     loadAgentBusiness({
       assoc_id: 147,
       agent_code: "CL161",
       name: "GOUTAMI BURMAN",
       ...
     })
  ========================================================== */

  const loadAgentBusiness =
    useCallback(
      async (
        agent: any,
      ) => {
        /* ------------------------------------------------------
           Validate selected agent
        ------------------------------------------------------ */

        const normalizedAgentCode =
          agent?.agent_code
            ?.trim()
            ?.toUpperCase();

        if (!normalizedAgentCode) {
          toast.error(
            "Invalid agent selected",
          );

          return;
        }

        /* ------------------------------------------------------
           Get CURRENT reporting dates from form
        ------------------------------------------------------ */

        const formValues =
          form.getValues();

        const {
          fromDate,
          toDate,
        } =
          getFormattedDates(
            formValues,
          );

        if (
          !fromDate ||
          !toDate
        ) {
          toast.error(
            "Please select From Date and To Date",
          );

          return;
        }

        /* ------------------------------------------------------
           Start loading
        ------------------------------------------------------ */

        setDetailsLoadingState(
          true,
        );

        dispatch(
          setDetailsLoading(true),
        );

        /*
         * Clear old selected agent
         * business immediately.
         *
         * This prevents:
         *
         * Agent A selected
         * ↓
         * Agent B clicked
         * ↓
         * Agent A details still showing
         */

        dispatch(
          clearSelectedAgentBusiness(),
        );

        dispatch(
          setTeamBusinessError(null),
        );

        try {
          /* ====================================================
             TEAM BUSINESS API
             
             GET:
             /api/Org/FinancialReporting/TeamBusiness
             
             Parameters:
             agent_code
             from_date
             to_date
          ==================================================== */

          console.log(
            "Loading Team Business:",
            {
              agentCode:
                normalizedAgentCode,
              fromDate,
              toDate,
            },
          );

          const response =
            await getTeamBusinessApi(
              normalizedAgentCode,
              fromDate,
              toDate,
            );

          console.log(
            "TEAM BUSINESS DETAILS RESPONSE:",
            response,
          );

          /* ====================================================
             SUCCESS
          ==================================================== */

          if (
            response?.status === 200 &&
            response?.data?.status === true &&
            response?.data?.data
          ) {
            dispatch(
              setSelectedAgentBusiness(
                response.data.data,
              ),
            );

            dispatch(
              setSelectedAgent(
                agent,
              ),
            );

            return;
          }

          /* ====================================================
             BACKEND ERROR
          ==================================================== */

          const message =
            response?.data?.message ||
            "Unable to load business details";

          dispatch(
            setTeamBusinessError(
              message,
            ),
          );

          toast.error(message);
        } catch (error: any) {
          console.error(
            "TEAM BUSINESS DETAILS ERROR:",
            error,
          );

          const backendMessage =
            error?.response?.data
              ?.message;

          const message =
            backendMessage ||
            "Unable to load business details. Please try again.";

          dispatch(
            setTeamBusinessError(
              message,
            ),
          );

          toast.error(message);
        } finally {
          setDetailsLoadingState(
            false,
          );

          dispatch(
            setDetailsLoading(false),
          );
        }
      },
      [dispatch, form],
    );

  /* ==========================================================
     INITIAL TREE LOAD
     
     getSelfBusinessApi()
     --------------------
     ONLY responsible for hierarchy.

     getTeamBusinessApi()
     --------------------
     Responsible for selected
     agent's business details.
  ========================================================== */

  const onSubmit = async (
    data: TeamBusinessFormValues,
  ) => {
    setLoading(true);

    try {
      /* ======================================================
         NORMALIZE AGENT CODE
      ====================================================== */

      const agentCode =
        data.agentCode
          ?.trim()
          .toUpperCase();

      if (!agentCode) {
        toast.error(
          "Please enter an Agent Code",
        );

        return;
      }

      /* ======================================================
         FORMAT DATES
      ====================================================== */

      const {
        fromDate,
        toDate,
      } =
        getFormattedDates(data);

      if (
        !fromDate ||
        !toDate
      ) {
        toast.error(
          "Please select both From Date and To Date",
        );

        return;
      }

      /* ======================================================
         DATE SAFETY
      ====================================================== */

      const from =
        startOfDay(
          new Date(fromDate),
        );

      const to =
        startOfDay(
          new Date(toDate),
        );

      const today =
        startOfDay(new Date());

      if (isAfter(from, today)) {
        toast.error(
          "From Date cannot be in the future",
        );

        return;
      }

      if (isAfter(to, today)) {
        toast.error(
          "To Date cannot be in the future",
        );

        return;
      }

      if (isBefore(to, from)) {
        toast.error(
          "To Date must be greater than or equal to From Date",
        );

        return;
      }

      /* ======================================================
         CLEAR OLD REPORT
      ====================================================== */

      dispatch(
        clearTeamBusinessData(),
      );

      /* ======================================================
         LOAD HIERARCHY
         
         IMPORTANT:
         This API is ONLY for the tree.
      ====================================================== */

      console.log(
        "Loading Team Business Tree:",
        {
          agentCode,
          fromDate,
          toDate,
        },
      );

      const treeResponse =
        await getSelfBusinessApi(
          agentCode,
          fromDate,
          toDate,
        );

      console.log(
        "TEAM BUSINESS TREE RESPONSE:",
        treeResponse,
      );

      /* ======================================================
         VALIDATE TREE RESPONSE
      ====================================================== */

      if (
        treeResponse?.status !==
          200 ||
        treeResponse?.data
          ?.message !==
          "Success"
      ) {
        const message =
          treeResponse?.data
            ?.message ||
          "Unable to load team hierarchy";

        toast.error(message);

        return;
      }

      /* ======================================================
         EXTRACT TREE
      ====================================================== */

      const result =
        treeResponse?.data
          ?.data;

      const root =
        Array.isArray(result)
          ? result[0]
          : result;

      if (!root) {
        toast.error(
          "No team hierarchy found for this Agent Code",
        );

        return;
      }

      /* ======================================================
         SAVE TREE
      ====================================================== */

      dispatch(
        setTreeData(root),
      );

      dispatch(
        setSelectedAgent(root),
      );

      /* ======================================================
         LOAD ROOT BUSINESS
         
         IMPORTANT:
         Pass the ROOT NODE.
         
         loadAgentBusiness()
         extracts:
         
         root.agent_code
      ====================================================== */

      await loadAgentBusiness(
        root,
      );

      toast.success(
        "Team Business loaded successfully",
      );
    } catch (error: any) {
      console.error(
        "TEAM BUSINESS ERROR:",
        error,
      );

      dispatch(
        clearTeamBusinessData(),
      );

      const backendMessage =
        error?.response?.data
          ?.message;

      toast.error(
        backendMessage ||
          "Unable to load Team Business. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  /* ==========================================================
     RETURN
  ========================================================== */

  return {
    form,

    onSubmit,

    loading,

    detailsLoading,

    loadAgentBusiness,
  };
};