import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  DashboardData: [],
  ReceiptHistory: [] as any[],
  ReceiptSummary: null as any,
};

const dashboardSlice = createSlice({
  name: "dashboardSlice",
  initialState,
  reducers: {
    setDashboardData: (state, action) => {
      state.DashboardData = action.payload;
    },
    setReceiptHistory: (state, action) => {
      state.ReceiptHistory = action.payload || [];
    },
    setReceiptSummary: (state, action) => {
      state.ReceiptSummary = action.payload ?? null;
    },
  },
});

export const { setDashboardData, setReceiptHistory, setReceiptSummary } =
  dashboardSlice.actions;
export default dashboardSlice.reducer;
