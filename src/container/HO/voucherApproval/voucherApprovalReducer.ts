import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  voucherApprovalList: [],
  OperateBranch: [],
  Pagination: null,
};

const voucherApprovalSlice = createSlice({
  name: "voucherApprovalSlice",
  initialState,
  reducers: {
    setVoucherApprovalList: (state, action) => {
      state.voucherApprovalList = action.payload;
    },
    setOperateBranch: (state, action) => {
      state.OperateBranch = action.payload;
    },
    setPagination: (state, action) => {
      state.Pagination = action.payload;
    },
  },
});

export const { setVoucherApprovalList, setOperateBranch, setPagination } =
  voucherApprovalSlice.actions;
export default voucherApprovalSlice.reducer;
