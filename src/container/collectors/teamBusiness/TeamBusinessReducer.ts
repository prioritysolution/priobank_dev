import {
  createSlice,
  PayloadAction,
} from "@reduxjs/toolkit";

/* ============================================================
   BUSINESS SUMMARY
============================================================ */

export interface BusinessSummary {
  Plan_Name: string;
  Amount: string | number;
  Commission: string | number;
}

/* ============================================================
   BUSINESS DETAIL
============================================================ */

export interface BusinessDetail {
  Plan_Name: string;
  Trans_Date: string;
  Policy_No: string;
  Member_Name: string;
  Amount: string | number;
  Commission: string | number;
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
  Self_Business: string | number;
  Total_Team_Business: string | number;
  Total_Business: string | number;

  Self_Commission: string | number;
  Total_Team_Commission: string | number;
  Total_Commission: string | number;
}

/* ============================================================
   TEAM BUSINESS API DATA
============================================================ */

export interface TeamBusinessData {
  agent_code: string;
  from_date: string;
  to_date: string;

  business_summaries: BusinessSummaries;

  business_details: BusinessDetails;

  total_summary: TotalSummary;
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

  self_business: number | string;
  team_business: number | string;
  grand_total: number | string;

  direct_member_count: number;
  team_member_count: number;

  self_commission?: number | string;
  team_commission?: number | string;
  total_commission?: number | string;

  /*
   * Hierarchy
   */
  children: TeamBusinessNode[];

  /*
   * Business information is populated
   * after TeamBusiness API is called
   * for the selected agent.
   */
  business_summaries?: BusinessSummaries;

  business_details?: BusinessDetails;

  total_summary?: TotalSummary;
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