import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface LoanDemandState {
  account: any | null;
  schedule: any[];
}

interface InstallmentCollectionState {
  transModes: any[];
  demandDetails: LoanDemandState | null;
}

const initialState: InstallmentCollectionState = {
  transModes: [],
  demandDetails: null,
};

const installmentCollectionSlice = createSlice({
  name: "loanInstallmentSlice",
  initialState,
  reducers: {
    setTransModes: (state, action: PayloadAction<any[]>) => {
      state.transModes = action.payload;
    },
    setDemandDetails: (state, action: PayloadAction<LoanDemandState | null>) => {
      state.demandDetails = action.payload;
    },
    clearDemandDetails: (state) => {
      state.demandDetails = null;
    },
  },
});

export const { setTransModes, setDemandDetails, clearDemandDetails } =
  installmentCollectionSlice.actions;
export default installmentCollectionSlice.reducer;
