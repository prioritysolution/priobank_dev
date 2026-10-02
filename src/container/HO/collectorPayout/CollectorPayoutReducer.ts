import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  agentPayoutList: [],
  agentPayoutListPagination: null,
  payoutDetails: [],
  OperateBranch: [],
  payoutYears: [] as number[],
};

const collectorPayoutSlice = createSlice({
  name: "collectorPayoutSlice",
  initialState,
  reducers: {
    setAgentPayoutList: (state, action) => {
      state.agentPayoutList = action.payload;
    },
    setAgentPayoutListPagination: (state, action) => {
      state.agentPayoutListPagination = action.payload;
    },
    setPayoutDetails: (state, action) => {
      state.payoutDetails = action.payload;
    },
    setOperateBranch: (state, action) => {
      state.OperateBranch = action.payload;
    },
    setPayoutYears: (state, action) => {
      state.payoutYears = action.payload;
    },
  },
});

export const {
  setAgentPayoutList,
  setAgentPayoutListPagination,
  setPayoutDetails,
  setOperateBranch,
  setPayoutYears,
} = collectorPayoutSlice.actions;
export default collectorPayoutSlice.reducer;
