import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  vouchType: [],
  purpose: [],
};

const otherVoucherSlice = createSlice({
  name: "otherVoucherSlice",
  initialState,
  reducers: {
    setVouchType: (state, action) => {
      state.vouchType = action.payload;
    },
    setPurpose: (state, action) => {
      state.purpose = action.payload;
    },
  },
});

export const { setVouchType, setPurpose } = otherVoucherSlice.actions;
export default otherVoucherSlice.reducer;
