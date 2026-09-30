"use client";

import { useCallback, useRef, useState } from "react";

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
  type GetSelfBusinessResponse,
  type TeamBusinessData,
  type TeamBusinessReport,
} from "./TeamBusinessReducer";

import {
  getSelfBusinessApi,
} from "./TeamBusinessApi";

import { searchAgentApi } from "@/src/common/form/IntroducerSearchForm/IntroducerSearchFormApi";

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
   RESPONSE HELPERS
============================================================ */

const normalizeAgentCode = (
  value: unknown,
): string =>
  String(value ?? "")
    .trim()
    .toUpperCase();

const toAssocId = (
  value: unknown,
): number | null => {
  const id = Number(value);

  return Number.isFinite(id) && id > 0
    ? id
    : null;
};

const isSelfBusinessSuccess = (
  response: any,
): boolean => {
  const body: GetSelfBusinessResponse | undefined =
    response?.data;

  return (
    response?.status === 200 &&
    body?.message === "Success" &&
    Boolean(body?.report)
  );
};

const toTeamBusinessData = (
  report: TeamBusinessReport,
): TeamBusinessData => {
  const summary = report.total_summary;

  return {
    ...report,

    agent_code:
      report.agent?.agent_code ?? "",

    total_summary: {
      ...summary,

      Self_Business:
        summary?.self_business ?? 0,
      Total_Team_Business:
        summary?.team_business ?? 0,
      Total_Business:
        summary?.total_business ?? 0,

      Self_Commission:
        summary?.self_commission ?? 0,
      Total_Team_Commission:
        summary?.team_commission ?? 0,
      Total_Commission:
        summary?.total_commission ?? 0,
    },
  };
};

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

  /*
   * Agent picked from the Introducer Search dialog.
   * Only trusted while the typed code still matches it.
   */
  const pickedAgentRef = useRef<{
    agentCode: string;
    assocId: number;
  } | null>(null);

  /*
   * Ignores stale responses when the user clicks
   * several tree members quickly.
   */
  const detailsRequestRef = useRef(0);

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
     AGENT PICKED FROM SEARCH DIALOG
  ========================================================== */

  const handleAgentSelect =
    useCallback(
      (agent: any) => {
        const agentCode =
          normalizeAgentCode(
            agent?.Agent_Code,
          );

        const assocId =
          toAssocId(
            agent?.Assoc_Id,
          );

        pickedAgentRef.current =
          agentCode && assocId
            ? { agentCode, assocId }
            : null;
      },
      [],
    );

  /* ==========================================================
     RESOLVE ASSOC_ID FOR TYPED AGENT CODE

     1. Agent picked from the dialog → its Assoc_Id
     2. Otherwise exact Agent_Code match via SearchAgent
     3. Otherwise null → API falls back to agent_code
  ========================================================== */

  const resolveAssocId = async (
    agentCode: string,
  ): Promise<number | null> => {
    const picked =
      pickedAgentRef.current;

    if (
      picked &&
      picked.agentCode === agentCode
    ) {
      return picked.assocId;
    }

    try {
      const response =
        await searchAgentApi(
          encodeURIComponent(agentCode),
          "1",
        );

      const rows: any[] =
        Array.isArray(response?.data?.data)
          ? response.data.data
          : [];

      const match = rows.find(
        (row) =>
          normalizeAgentCode(
            row?.Agent_Code,
          ) === agentCode,
      );

      const assocId =
        toAssocId(match?.Assoc_Id);

      if (assocId) {
        pickedAgentRef.current = {
          agentCode,
          assocId,
        };
      }

      return assocId;
    } catch (error) {
      console.error(
        "TEAM BUSINESS ASSOC_ID LOOKUP ERROR:",
        error,
      );

      return null;
    }
  };

  /* ==========================================================
     LOAD BUSINESS FOR SELECTED AGENT (drill-down)

     TeamBusinessTree sends the COMPLETE node object.
     GetSelfBusiness is called with that node's assoc_id and
     only its `report` is used; the loaded tree stays as is.
  ========================================================== */

  const loadAgentBusiness =
    useCallback(
      async (
        agent: any,
      ) => {
        /* ------------------------------------------------------
           Validate selected agent
        ------------------------------------------------------ */

        const assocId =
          toAssocId(agent?.assoc_id);

        const agentCode =
          normalizeAgentCode(
            agent?.agent_code,
          );

        if (!assocId && !agentCode) {
          toast.error(
            "Invalid agent selected",
          );

          return;
        }

        /* ------------------------------------------------------
           Get CURRENT reporting dates from form
        ------------------------------------------------------ */

        const {
          fromDate,
          toDate,
        } =
          getFormattedDates(
            form.getValues(),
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

        const requestId =
          ++detailsRequestRef.current;

        setDetailsLoadingState(
          true,
        );

        dispatch(
          setDetailsLoading(true),
        );

        /*
         * Clear the previous agent's business immediately so
         * Agent A's details never show while Agent B loads.
         */
        dispatch(
          clearSelectedAgentBusiness(),
        );

        dispatch(
          setTeamBusinessError(null),
        );

        try {
          const response =
            await getSelfBusinessApi({
              assocId,
              agentCode,
              fromDate,
              toDate,
            });

          if (
            requestId !==
            detailsRequestRef.current
          ) {
            return;
          }

          /* ====================================================
             SUCCESS
          ==================================================== */

          if (
            isSelfBusinessSuccess(
              response,
            )
          ) {
            const body =
              response.data as unknown as GetSelfBusinessResponse;

            dispatch(
              setSelectedAgentBusiness(
                toTeamBusinessData(
                  body.report as TeamBusinessReport,
                ),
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
          if (
            requestId !==
            detailsRequestRef.current
          ) {
            return;
          }

          console.error(
            "TEAM BUSINESS DETAILS ERROR:",
            error,
          );

          const message =
            error?.response?.data
              ?.message ||
            "Unable to load business details. Please try again.";

          dispatch(
            setTeamBusinessError(
              message,
            ),
          );

          toast.error(message);
        } finally {
          if (
            requestId ===
            detailsRequestRef.current
          ) {
            setDetailsLoadingState(
              false,
            );

            dispatch(
              setDetailsLoading(false),
            );
          }
        }
      },
      [dispatch, form],
    );

  /* ==========================================================
     INITIAL LOAD

     One GetSelfBusiness call returns:
       data[0] → searched agent + full downline (tree)
       report  → summaries, own policies, totals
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
        normalizeAgentCode(
          data.agentCode,
        );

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

      detailsRequestRef.current += 1;

      dispatch(
        clearTeamBusinessData(),
      );

      /* ======================================================
         LOAD TREE + REPORT
      ====================================================== */

      const assocId =
        await resolveAssocId(
          agentCode,
        );

      const response =
        await getSelfBusinessApi({
          assocId,
          agentCode,
          fromDate,
          toDate,
        });

      if (
        !isSelfBusinessSuccess(
          response,
        )
      ) {
        toast.error(
          response?.data?.message ||
            "Unable to load Team Business",
        );

        return;
      }

      const body =
        response.data as unknown as GetSelfBusinessResponse;

      const root =
        Array.isArray(body.data)
          ? body.data[0]
          : null;

      if (!root) {
        toast.error(
          "No team hierarchy found for this Agent Code",
        );

        return;
      }

      /* ======================================================
         SAVE TREE + ROOT BUSINESS
      ====================================================== */

      dispatch(
        setTreeData(root),
      );

      dispatch(
        setSelectedAgentBusiness(
          toTeamBusinessData(
            body.report as TeamBusinessReport,
          ),
        ),
      );

      dispatch(
        setSelectedAgent(root),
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

      toast.error(
        error?.response?.data
          ?.message ||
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

    handleAgentSelect,
  };
};
