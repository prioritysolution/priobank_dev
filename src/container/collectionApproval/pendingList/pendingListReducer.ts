import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  payTypeList: [],
  pendingList: [],
  operateBranchList: [],
  approvedListPagination: null,
  GenReceiptData: [],
};

const collectionpendingListSlice = createSlice({
  name: "pendingList",
  initialState,
  reducers: {
    setPayTypeList: (state, action) => {
      state.payTypeList = action.payload;
    },
    setPendingList: (state, action) => {
      state.pendingList = action.payload;
    },
    setOperateBranchList: (state, action) => {
      state.operateBranchList = action.payload;
    },
    setApprovedListPagination: (state, action) => {
      state.approvedListPagination = action.payload;
    },
    setGenReceiptData: (state, action) => {
      state.GenReceiptData = action.payload;
    },
  },
});

export const {
  setPayTypeList,
  setPendingList,
  setOperateBranchList,
  setApprovedListPagination,
  setGenReceiptData,
} = collectionpendingListSlice.actions;
export default collectionpendingListSlice.reducer;
