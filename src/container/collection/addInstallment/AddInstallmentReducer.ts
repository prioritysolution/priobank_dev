import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  ActivePolList: [],
  PolicyType: [],
  OperateBranch: [],
  policyPlan: [],
  pagination: null,
  dueInstList: [],
};

const addInstallmentSlice = createSlice({
  name: "addInstallment",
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
    setDueInstList: (state, action) => {
      state.dueInstList = action.payload;
    },
  },
});

export const {
  setActivePolList,
  setPolicyType,
  setOperateBranch,
  setPolicyPlan,
  setPagination,
  setDueInstList,
} = addInstallmentSlice.actions;

export default addInstallmentSlice.reducer;
