import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { EligiblePayoutRow } from "./eligiblePayoutTypes";

type EligiblePayoutState = {
  rows: EligiblePayoutRow[];
  operateBranch: any[];
  payoutYears: number[];
};

const initialState: EligiblePayoutState = {
  rows: [],
  operateBranch: [],
  payoutYears: [],
};

const eligiblePayoutSlice = createSlice({
  name: "eligiblePayoutSlice",
  initialState,
  reducers: {
    setEligiblePayoutRows: (
      state,
      action: PayloadAction<EligiblePayoutRow[]>,
    ) => {
      state.rows = action.payload;
    },
    clearEligiblePayoutRows: (state) => {
      state.rows = [];
    },
    setEligibleOperateBranch: (state, action: PayloadAction<any[]>) => {
      state.operateBranch = action.payload;
    },
    setEligiblePayoutYears: (state, action: PayloadAction<number[]>) => {
      state.payoutYears = action.payload;
    },
  },
});

export const {
  setEligiblePayoutRows,
  clearEligiblePayoutRows,
  setEligibleOperateBranch,
  setEligiblePayoutYears,
} = eligiblePayoutSlice.actions;

export default eligiblePayoutSlice.reducer;
