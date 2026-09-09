import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  payTypeList: [],
  approvedList: [],
  operateBranchList: [],
  approvedListPagination: null,
  GenReceiptData: [],
};

const collectionapprovedListSlice = createSlice({
  name: "approvedList",
  initialState,
  reducers: {
    setPayTypeList: (state, action) => {
      state.payTypeList = action.payload;
    },
    setApprovedList: (state, action) => {
      state.approvedList = action.payload;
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
  setApprovedList,
  setOperateBranchList,
  setApprovedListPagination,
  setGenReceiptData,
} = collectionapprovedListSlice.actions;

export default collectionapprovedListSlice.reducer;
