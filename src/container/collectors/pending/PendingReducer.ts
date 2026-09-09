import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  CollectorPendingListData: [],
  CollectorPendingListPagination: null,
  MembershipReceiptData: [],
  Rank: [],
};

const collectorPendingSlice = createSlice({
  name: "collectorPendingSlice",
  initialState,
  reducers: {
    setCollectorPendingListData: (state, action) => {
      state.CollectorPendingListData = action.payload;
    },
    setCollectorPendingListPagination: (state, action) => {
      state.CollectorPendingListPagination = action.payload;
    },
    setMembershipReceiptData: (state, action) => {
      state.MembershipReceiptData = action.payload;
    },
    setRank: (state, action) => {
      state.Rank = action.payload;
    },
  },
});

export const {
  setCollectorPendingListData,
  setCollectorPendingListPagination,
  setMembershipReceiptData,
  setRank,
} = collectorPendingSlice.actions;
export default collectorPendingSlice.reducer;
