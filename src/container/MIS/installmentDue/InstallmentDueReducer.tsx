import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  InstallmentData: [],
};

const installmentDueSlice = createSlice({
  name: "installmentDueSlice",
  initialState,
  reducers: {
    setInstallmentData: (state, action) => {
      state.InstallmentData = action.payload;
    },
  },
});

export const { setInstallmentData } = installmentDueSlice.actions;
export default installmentDueSlice.reducer;
