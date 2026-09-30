import { createSlice } from "@reduxjs/toolkit";
import type {
  ChargeTypeOption,
  DuraUnitOption,
  LoanSchemeRow,
  LoanTypeOption,
} from "./loanSchemeTypes";

const initialState = {
  schemeList: [] as LoanSchemeRow[],
  loanTypeOptions: [] as LoanTypeOption[],
  duraUnitOptions: [] as DuraUnitOption[],
  chargeTypeOptions: [] as ChargeTypeOption[],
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
    setDuraUnitOptions: (state, action) => {
      state.duraUnitOptions = action.payload;
    },
    setChargeTypeOptions: (state, action) => {
      state.chargeTypeOptions = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    clearLoanSchemeData: (state) => {
      state.schemeList = [];
      state.loanTypeOptions = [];
      state.duraUnitOptions = [];
      state.chargeTypeOptions = [];
      state.loading = false;
    },
  },
});

export const {
  setSchemeList,
  setLoanTypeOptions,
  setDuraUnitOptions,
  setChargeTypeOptions,
  setLoading,
  clearLoanSchemeData,
} = loanSchemeSlice.actions;

export default loanSchemeSlice.reducer;
