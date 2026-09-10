import { createSlice } from "@reduxjs/toolkit";
import type { RankOption, RatioMasterRow } from "./ratioMasterTypes";

const initialState = {
  ratioList: [] as RatioMasterRow[],
  rankOptions: [] as RankOption[],
  loading: false,
};

const ratioMasterSlice = createSlice({
  name: "ratioMasterSlice",
  initialState,
  reducers: {
    setRatioList: (state, action) => {
      state.ratioList = action.payload;
    },
    setRankOptions: (state, action) => {
      state.rankOptions = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    clearRatioMasterData: (state) => {
      state.ratioList = [];
      state.rankOptions = [];
      state.loading = false;
    },
  },
});

export const {
  setRatioList,
  setRankOptions,
  setLoading,
  clearRatioMasterData,
} = ratioMasterSlice.actions;

export default ratioMasterSlice.reducer;
