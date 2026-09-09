import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  productList: [] as any[],
  purposeList: [] as any[],
  repayModeList: [] as any[],
  relationList: [] as any[],
  receiptModeList: [] as any[],
};

const newApplicationSlice = createSlice({
  name: "loanNewApplicationSlice",
  initialState,
  reducers: {
    setProductList: (state, action) => {
      state.productList = action.payload;
    },
    setPurposeList: (state, action) => {
      state.purposeList = action.payload;
    },
    setRepayModeList: (state, action) => {
      state.repayModeList = action.payload;
    },
    setRelationList: (state, action) => {
      state.relationList = action.payload;
    },
    setReceiptModeList: (state, action) => {
      state.receiptModeList = action.payload;
    },
    clearNewApplicationData: (state) => {
      state.productList = [];
      state.purposeList = [];
      state.repayModeList = [];
      state.relationList = [];
      state.receiptModeList = [];
    },
  },
});

export const {
  setProductList,
  setPurposeList,
  setRepayModeList,
  setRelationList,
  setReceiptModeList,
  clearNewApplicationData,
} = newApplicationSlice.actions;

export default newApplicationSlice.reducer;
