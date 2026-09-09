import { createSlice } from "@reduxjs/toolkit";

export type AccountDetails = {
  accountNo: string;
  holderName: string;
  jointHolderName: string;
  productName: string;
  balanceAmount: string;
  branchName: string;
  operationMode: string;
} | null;

const initialState = {
  accountDetails: null as AccountDetails,
  detailsLoading: false,
  detailsVisible: false,
  submitLoading: false,
  paymentModeList: [] as Array<{
    Opt_Code: number;
    Opt_Description: string;
  }>,
};

const withdrawalPaymentsSlice = createSlice({
  name: "withdrawalPaymentsSlice",
  initialState,
  reducers: {
    setAccountDetails: (state, action) => {
      state.accountDetails = action.payload;
    },
    setDetailsLoading: (state, action) => {
      state.detailsLoading = action.payload;
    },
    setDetailsVisible: (state, action) => {
      state.detailsVisible = action.payload;
    },
    setSubmitLoading: (state, action) => {
      state.submitLoading = action.payload;
    },
    setPaymentModeList: (state, action) => {
      state.paymentModeList = action.payload;
    },
    clearAccountDetails: (state) => {
      state.accountDetails = null;
      state.detailsVisible = false;
      state.detailsLoading = false;
      state.submitLoading = false;
    },
  },
});

export const {
  setAccountDetails,
  setDetailsLoading,
  setDetailsVisible,
  setSubmitLoading,
  setPaymentModeList,
  clearAccountDetails,
} = withdrawalPaymentsSlice.actions;

export default withdrawalPaymentsSlice.reducer;
