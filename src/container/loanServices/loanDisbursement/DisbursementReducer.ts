import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface DisbursementState {
  paymentModes: any[];
  chargeTypes: any[];
  applicationDetails: any | null;
}

const initialState: DisbursementState = {
  paymentModes: [],
  chargeTypes: [],
  applicationDetails: null,
};

const disbursementSlice = createSlice({
  name: "loanDisbursementSlice",
  initialState,
  reducers: {
    setPaymentModes: (state, action: PayloadAction<any[]>) => {
      state.paymentModes = action.payload;
    },
    setChargeTypes: (state, action: PayloadAction<any[]>) => {
      state.chargeTypes = action.payload;
    },
    setApplicationDetails: (state, action: PayloadAction<any | null>) => {
      state.applicationDetails = action.payload;
    },
    clearDisbursementData: (state) => {
      state.applicationDetails = null;
    },
  },
});

export const {
  setPaymentModes,
  setChargeTypes,
  setApplicationDetails,
  clearDisbursementData,
} = disbursementSlice.actions;
export default disbursementSlice.reducer;