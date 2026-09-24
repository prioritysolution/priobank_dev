import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  OperateBranch: [],
  maturityDetails: null as any,
};

const maturitySlice = createSlice({
  name: "payments/maturity",
  initialState,
  reducers: {
    setOperateBranch: (state, action) => {
      state.OperateBranch = action.payload;
    },
    setMaturityDetails: (state, action) => {
      state.maturityDetails = action.payload;
    },
  },
});

export const { setOperateBranch, setMaturityDetails } = maturitySlice.actions;
export default maturitySlice.reducer;
