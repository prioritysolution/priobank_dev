import { createSlice } from "@reduxjs/toolkit";
import type { DepositeSchemeRow } from "./depositeSchemeTypes";

const initialState = {
  schemeList: [] as DepositeSchemeRow[],
  loading: false,
};

const depositeSchemeSlice = createSlice({
  name: "depositeSchemeSlice",
  initialState,
  reducers: {
    setSchemeList: (state, action) => {
      state.schemeList = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    clearDepositeSchemeData: (state) => {
      state.schemeList = [];
      state.loading = false;
    },
  },
});

export const {
  setSchemeList,
  setLoading,
  clearDepositeSchemeData,
} = depositeSchemeSlice.actions;

export default depositeSchemeSlice.reducer;
