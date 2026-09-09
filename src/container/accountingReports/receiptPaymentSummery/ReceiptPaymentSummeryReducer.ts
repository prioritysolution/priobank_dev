
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  summaryData: null,
  operateBranch: [],
};

const receiptPaymentSummerySlice =
  createSlice({
    name: "receiptPaymentSummery",

    initialState,

    reducers: {
      setSummaryData: (
        state,
        action
      ) => {
        state.summaryData =
          action.payload;
      },

      setOperateBranch: (
        state,
        action
      ) => {
        state.operateBranch =
          action.payload || [];
      },

      clearSummaryData: (
        state
      ) => {
        state.summaryData = null;
      },

      clearOperateBranch: (
        state
      ) => {
        state.operateBranch = [];
      },
    },
  });

export const {
  setSummaryData,
  setOperateBranch,
  clearSummaryData,
  clearOperateBranch,
} =
  receiptPaymentSummerySlice.actions;

export default receiptPaymentSummerySlice.reducer;