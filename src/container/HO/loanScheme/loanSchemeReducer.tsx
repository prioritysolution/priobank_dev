import { createSlice } from "@reduxjs/toolkit";
import type { LoanSchemeRow, LoanTypeOption } from "./loanSchemeTypes";

const initialState = {
  schemeList: [] as LoanSchemeRow[],
  loanTypeOptions: [] as LoanTypeOption[],
  loading: false,
};

const loanSchemeSlice = createSlice({
  name: "loanSchemeSlice",
  initialState,
  reducers: {
    setSchemeList: (state, action) => {
      state.schemeList = action.payload;
    },
    setLoanTypeOptions: (state, action) => {
      state.loanTypeOptions = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    clearLoanSchemeData: (state) => {
      state.schemeList = [];
      state.loanTypeOptions = [];
      state.loading = false;
    },
  },
});

export const {
  setSchemeList,
  setLoanTypeOptions,
  setLoading,
  clearLoanSchemeData,
} = loanSchemeSlice.actions;

export default loanSchemeSlice.reducer;
