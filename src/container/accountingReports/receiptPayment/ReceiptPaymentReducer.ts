import { createSlice } from "@reduxjs/toolkit";

interface ReceiptPaymentState {
  receiptPayment: [];
  summary: [];
  operateBranch: any[];
}

const initialState: ReceiptPaymentState = {
  receiptPayment: [],
  summary: [],
  operateBranch: [],
};

const receiptPaymentSlice = createSlice({
  name: "receiptPayment",
  initialState,
  reducers: {
    setReceiptPayment: (state, action) => {
      state.receiptPayment = action.payload;
    },
    setOperateBranch: (state, action) => {
      state.operateBranch = action.payload;
    },
    setSummary: (state, action) => {
      state.summary = action.payload;
    },
  },
});

export const { setReceiptPayment, setOperateBranch, setSummary } =
  receiptPaymentSlice.actions;
export default receiptPaymentSlice.reducer;
