import {
  createSlice,
  PayloadAction,
} from "@reduxjs/toolkit";

/* ============================================================
   BUSINESS SUMMARY (plan-wise row)
============================================================ */

export interface BusinessSummary {
  plan_id: number;
  plan_name: string | null;
  plan_type: string | null;
  amount: number;
  commission: number;
}

/* ============================================================
   BUSINESS DETAIL (policy row)
============================================================ */

export interface BusinessDetail {
  id: number;
  trans_date: string;
  policy_no: string | null;
  member_name: string | null;
  plan_id: number;
  plan_name: string | null;
  plan_type: string | null;
  amount: number;
  commission: number;
  business_type: "Self" | "Team";
  agent_code: string;
  agent_name: string;
  rank: string;
}

/* ============================================================
   BUSINESS SUMMARIES
============================================================ */

export interface BusinessSummaries {
  total_self_summary: BusinessSummary[];
  total_team_summary: BusinessSummary[];

  new_self_summary: BusinessSummary[];
  new_team_summary: BusinessSummary[];

  renewal_self_summary: BusinessSummary[];
  renewal_team_summary: BusinessSummary[];
}

/* ============================================================
   BUSINESS DETAILS
============================================================ */

export interface BusinessDetails {
  new_business: BusinessDetail[];
  renewal_business: BusinessDetail[];
}

/* ============================================================
   TOTAL SUMMARY
============================================================ */

export interface TotalSummary {
  self_business: number;
  team_business: number;
  total_business: number;
  new_business: number;
  renewal_business: number;

  self_commission: number;
  team_commission: number;
  total_commission: number;
}

/*
 * The UI (overview cards, details panel, print preview) reads the
 * legacy FinancialReporting/TeamBusiness keys, so the hook adds them
 * alongside the new snake_case keys.
 */
export interface LegacyTotalSummary {
  Self_Business: number;
  Total_Team_Business: number;
  Total_Business: number;

  Self_Commission: number;
  Total_Team_Commission: number;
  Total_Commission: number;
}

/* ============================================================
   REPORT AGENT
============================================================ */

export interface ReportAgent {
  assoc_id: number;
  agent_code: string;
  name: string;
  rank: string;
}

/* ============================================================
   GetSelfBusiness `report`
============================================================ */

export interface TeamBusinessReport {
  agent: ReportAgent;
  from_date: string;
  to_date: string;

  business_summaries: BusinessSummaries;

  business_details: BusinessDetails;

  total_summary: TotalSummary;
}

/* ============================================================
   TEAM BUSINESS DATA (stored in Redux)
============================================================ */

export interface TeamBusinessData
  extends Omit<TeamBusinessReport, "total_summary"> {
  agent_code: string;

  total_summary: TotalSummary & LegacyTotalSummary;
}

/* ============================================================
   TEAM BUSINESS TREE NODE
============================================================ */

export interface TeamBusinessNode {
  assoc_id: number;
  ref_id: number;

  agent_code: string;
  name: string;
  rank: string;

  self_business: number;
  team_business: number;
  grand_total: number;

  self_commission: number;
  team_commission: number;
  total_commission: number;

  self_business_summary: BusinessSummary[];
  team_business_summary: BusinessSummary[];

  direct_member_count: number;
  team_member_count: number;

  /*
   * Hierarchy
   */
  children: TeamBusinessNode[];
}

/* ============================================================
   GetSelfBusiness RESPONSE
============================================================ */

export interface GetSelfBusinessResponse {
  message: string;
  data: TeamBusinessNode[];
  report?: TeamBusinessReport;
  error?: string;
}

/* ============================================================
   STATE
============================================================ */

export interface TeamBusinessState {
  /*
   * Complete hierarchy.
   */
  treeData: TeamBusinessNode | null;

  /*
   * TeamBusiness API response for
   * currently selected agent.
   */
  selectedAgentBusiness: TeamBusinessData | null;

  /*
   * Currently selected tree node.
   */
  selectedAgent: TeamBusinessNode | null;

  /*
   * Loading state while fetching
   * selected agent business.
   */
  detailsLoading: boolean;

  /*
   * API / application error.
   */
  error: string | null;
}

/* ============================================================
   INITIAL STATE
============================================================ */

const initialState: TeamBusinessState = {
  treeData: null,

  selectedAgentBusiness: null,

  selectedAgent: null,

  detailsLoading: false,

  error: null,
};

/* ============================================================
   SLICE
============================================================ */

const teamBusinessSlice = createSlice({
  name: "teamBusinessSlice",

  initialState,

  reducers: {
    /* ========================================================
       SET TREE DATA
    ======================================================== */

    setTreeData: (
      state,
      action: PayloadAction<TeamBusinessNode>,
    ) => {
      state.treeData = action.payload;

      /*
       * Select root automatically.
       */
      state.selectedAgent =
        action.payload;
    },

    /* ========================================================
       SET SELECTED AGENT
    ======================================================== */

    setSelectedAgent: (
      state,
      action: PayloadAction<
        TeamBusinessNode | null
      >,
    ) => {
      state.selectedAgent =
        action.payload;
    },

    /* ========================================================
       SET SELECTED AGENT BUSINESS
    ======================================================== */

    setSelectedAgentBusiness: (
      state,
      action: PayloadAction<TeamBusinessData>,
    ) => {
      state.selectedAgentBusiness =
        action.payload;

      state.detailsLoading = false;

      state.error = null;
    },

    /* ========================================================
       SET DETAILS LOADING
    ======================================================== */

    setDetailsLoading: (
      state,
      action: PayloadAction<boolean>,
    ) => {
      state.detailsLoading =
        action.payload;
    },

    /* ========================================================
       SET ERROR
    ======================================================== */

    setTeamBusinessError: (
      state,
      action: PayloadAction<string | null>,
    ) => {
      state.error =
        action.payload;

      state.detailsLoading = false;
    },

    /* ========================================================
       CLEAR SELECTED BUSINESS
    ======================================================== */

    clearSelectedAgentBusiness: (
      state,
    ) => {
      state.selectedAgentBusiness =
        null;

      state.detailsLoading = false;

      state.error = null;
    },

    /* ========================================================
       CLEAR EVERYTHING
    ======================================================== */

    clearTeamBusinessData: (
      state,
    ) => {
      state.treeData = null;

      state.selectedAgentBusiness =
        null;

      state.selectedAgent = null;

      state.detailsLoading = false;

      state.error = null;
    },
  },
});

/* ============================================================
   ACTIONS
============================================================ */

export const {
  setTreeData,
  setSelectedAgent,
  setSelectedAgentBusiness,
  setDetailsLoading,
  setTeamBusinessError,
  clearSelectedAgentBusiness,
  clearTeamBusinessData,
} = teamBusinessSlice.actions;

/* ============================================================
   REDUCER
============================================================ */

export default teamBusinessSlice.reducer;