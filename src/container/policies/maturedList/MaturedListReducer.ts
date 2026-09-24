import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  activepolTypeData: [],
  maturedPolListData: [],
  policyPlanData: [],
  maturedListPagination: null,
  PolicyReceipt: null,
};

const PoliciesMaturedListSlice = createSlice({
  name: "Policies/maturedList",
  initialState,
  reducers: {
    setActivepolType: (state, action) => {
      state.activepolTypeData = action.payload;
    },
    setMaturedPolList: (state, action) => {
      state.maturedPolListData = action.payload;
    },
    setMaturedListPagination: (state, action) => {
      state.maturedListPagination = action.payload;
    },
    setPolicyReceipt: (state, action) => {
      state.PolicyReceipt = action.payload;
    },
    setPolicyPlan: (state, action) => {
      state.policyPlanData = action.payload;
    },
  },
});

export const {
  setActivepolType,
  setMaturedPolList,
  setMaturedListPagination,
  setPolicyReceipt,
  setPolicyPlan,
} = PoliciesMaturedListSlice.actions;

export default PoliciesMaturedListSlice.reducer;
