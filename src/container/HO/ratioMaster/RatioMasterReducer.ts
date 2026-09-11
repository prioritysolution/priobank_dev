import { createSlice } from "@reduxjs/toolkit";
import type { RatioMasterRow } from "./ratioMasterTypes";

const initialState = {
  ratioList: [] as RatioMasterRow[],
  loading: false,
};

const ratioMasterSlice = createSlice({
  name: "ratioMasterSlice",
  initialState,
  reducers: {
    setRatioList: (state, action) => {
      state.ratioList = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    clearRatioMasterData: (state) => {
      state.ratioList = [];
      state.loading = false;
    },
  },
});

export const { setRatioList, setLoading, clearRatioMasterData } =
  ratioMasterSlice.actions;

export default ratioMasterSlice.reducer;
