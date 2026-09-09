import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  Rank: [],
};

const CollectorEditRankSlice = createSlice({
  name: "collectorEditRankSlice",
  initialState,
  reducers: {
    setRank: (state, action) => {
      state.Rank = action.payload;
    },
  },
});

export const { setRank } = CollectorEditRankSlice.actions;
export default CollectorEditRankSlice.reducer;
