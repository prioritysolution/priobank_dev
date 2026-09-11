import { createSlice } from "@reduxjs/toolkit";
import type {
  PerformanceBonusPagination,
  PerformanceBonusRow,
  PlanOption,
  RankOption,
} from "./performanceBonusTypes";

const initialState = {
  bonusList: [] as PerformanceBonusRow[],
  rankOptions: [] as RankOption[],
  planOptions: [] as PlanOption[],
  pagination: null as PerformanceBonusPagination | null,
  loading: false,
};

const performanceBonusSlice = createSlice({
  name: "performanceBonusSlice",
  initialState,
  reducers: {
    setBonusList: (state, action) => {
      state.bonusList = action.payload;
    },
    setRankOptions: (state, action) => {
      state.rankOptions = action.payload;
    },
    setPlanOptions: (state, action) => {
      state.planOptions = action.payload;
    },
    setPagination: (state, action) => {
      state.pagination = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    clearPerformanceBonusData: (state) => {
      state.bonusList = [];
      state.rankOptions = [];
      state.planOptions = [];
      state.pagination = null;
      state.loading = false;
    },
  },
});

export const {
  setBonusList,
  setRankOptions,
  setPlanOptions,
  setPagination,
  setLoading,
  clearPerformanceBonusData,
} = performanceBonusSlice.actions;

export default performanceBonusSlice.reducer;
