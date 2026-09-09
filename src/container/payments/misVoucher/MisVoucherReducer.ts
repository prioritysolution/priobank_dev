import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  voucherData: [],
  pagination: null,
  operateBranch: [],
  misPayListAll: [],
};

const misVoucherSlice = createSlice({
  name: "misVoucherSlice",
  initialState,
  reducers: {
    setVoucherData: (state, action) => {
      state.voucherData = action.payload;
    },
    setPagination: (state, action) => {
      state.pagination = action.payload;
    },
    setOperateBranch: (state, action) => {
      state.operateBranch = action.payload;
    },
    setMisPayListAll: (state, action) => {
      state.misPayListAll = action.payload;
    },
  },
});

export const { setVoucherData, setOperateBranch, setMisPayListAll } =
  misVoucherSlice.actions;
export default misVoucherSlice.reducer;
