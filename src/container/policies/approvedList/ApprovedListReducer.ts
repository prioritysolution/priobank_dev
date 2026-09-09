import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  activepolTypeData: [],
  activePolListData: [],
  policyPlanData: [],
  pendingListPagination: null,
  PolicyReceipt: null,
};

const PoliciesApprovedListSlice = createSlice({
  name: "Policies/approvedList",
  initialState,
  reducers: {
    setActivepolType: (state, action) => {
      state.activepolTypeData = action.payload;
    },
    setActivePolList: (state, action) => {
      state.activePolListData = action.payload;
    },
    setPendingListPagination: (state, action) => {
      state.pendingListPagination = action.payload;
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
  setActivePolList,
  setPendingListPagination,
  setPolicyReceipt,
  setPolicyPlan,
} = PoliciesApprovedListSlice.actions;
export default PoliciesApprovedListSlice.reducer;
