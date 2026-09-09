import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  payTypeList: [],
  rejectionList: [],
  operateBranchList: [],
  rejectionListPagination: null,
  GenReceiptData: [],
};

const collectionrejectionListSlice = createSlice({
  name: "rejectionList",
  initialState,
  reducers: {
    setPayTypeList: (state, action) => {
      state.payTypeList = action.payload;
    },
    setRejectionList: (state, action) => {
      state.rejectionList = action.payload;
    },
    setOperateBranchList: (state, action) => {
      state.operateBranchList = action.payload;
    },
    setRejectionListPagination: (state, action) => {
      state.rejectionListPagination = action.payload;
    },
    setGenReceiptData: (state, action) => {
      state.GenReceiptData = action.payload;
    },
  },
});

export const {
  setPayTypeList,
  setRejectionList,
  setOperateBranchList,
  setRejectionListPagination,
  setGenReceiptData,
} = collectionrejectionListSlice.actions;

export default collectionrejectionListSlice.reducer;
