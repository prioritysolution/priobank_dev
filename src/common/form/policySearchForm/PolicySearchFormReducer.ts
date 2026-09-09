import { createSlice } from "@reduxjs/toolkit";
import { PolicyData, Pagination } from "./types";

const initialState = {
  ActivePolList: [] as PolicyData[],
  PolicyType: [],
  OperateBranch: [],
  policyPlan: [],
  pagination: null as Pagination | null,
};

const PolicySearchFormSlice = createSlice({
  name: "policySearchForm",
  initialState,
  reducers: {
    setActivePolList: (state, action) => {
      state.ActivePolList = action.payload;
    },
    setPolicyType: (state, action) => {
      state.PolicyType = action.payload;
    },
    setOperateBranch: (state, action) => {
      state.OperateBranch = action.payload;
    },
    setPolicyPlan: (state, action) => {
      state.policyPlan = action.payload;
    },
    setPagination: (state, action) => {
      state.pagination = action.payload;
    },
  },
});

export const {
  setActivePolList,
  setPolicyType,
  setOperateBranch,
  setPolicyPlan,
  setPagination,
} = PolicySearchFormSlice.actions;

export default PolicySearchFormSlice.reducer;
