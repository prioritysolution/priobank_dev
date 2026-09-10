import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { SavingsAcListRow } from "./savingsAcListTypes";

const initialState = {
  accountList: [] as SavingsAcListRow[],
  loading: false,
};

const savingsAcListSlice = createSlice({
  name: "savingsAcListSlice",
  initialState,
  reducers: {
    setAccountList: (state, action: PayloadAction<SavingsAcListRow[]>) => {
      state.accountList = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    clearSavingsAcListData: (state) => {
      state.accountList = [];
      state.loading = false;
    },
  },
});

export const { setAccountList, setLoading, clearSavingsAcListData } =
  savingsAcListSlice.actions;

export default savingsAcListSlice.reducer;
