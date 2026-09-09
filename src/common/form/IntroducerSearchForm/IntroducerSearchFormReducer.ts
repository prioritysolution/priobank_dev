import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  introducersData: [] as any[],
  pagination: null,
};

const IntroducerSearchFormSlice = createSlice({
  name: "introducerSearchForm",
  initialState,
  reducers: {
    setIntroducersData: (state, action) => {
      state.introducersData = action.payload;
    },
    setPagination: (state, action) => {
      state.pagination = action.payload;
    },
  },
});

export const { setIntroducersData, setPagination } =
  IntroducerSearchFormSlice.actions;

export default IntroducerSearchFormSlice.reducer;
