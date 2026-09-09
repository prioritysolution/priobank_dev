import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  pendingListData: [],
  pendingListPagination: null,
  OperateBranch: [],
  PolicyType: [],
  PolicyPlan: [],
};

const PendingListSlice = createSlice({
  name: "PendingList",
  initialState,
  reducers: {
    setPendingListData: (state, action) => {
      state.pendingListData = action.payload;
    },
    setOperateBranch: (state, action) => {
      state.OperateBranch = action.payload;
    },
    setPolicyType: (state, action) => {
      state.PolicyType = action.payload;
    },
    setPolicyPlan: (state, action) => {
      state.PolicyPlan = action.payload;
    },
    setPendingListPagination: (state, action) => {
      state.pendingListPagination = action.payload;
    },
  },
});

export const {
  setPendingListData,
  setOperateBranch,
  setPolicyType,
  setPolicyPlan,
  setPendingListPagination,
} = PendingListSlice.actions;
export default PendingListSlice.reducer;
