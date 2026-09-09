import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  reportTypeList: [] as Array<{
    Opt_Code: number;
    Opt_Description: string;
  }>,
  branchList: [] as any[],
  productList: [] as any[],
  reportData: [] as any[],
  selectedReportType: "" as string,
  detailsVisible: false,
  loading: false,
};

const depositReportsSlice = createSlice({
  name: "depositReportsSlice",
  initialState,
  reducers: {
    setReportTypeList: (state, action) => {
      state.reportTypeList = action.payload;
    },
    setBranchList: (state, action) => {
      state.branchList = action.payload;
    },
    setProductList: (state, action) => {
      state.productList = action.payload;
    },
    setReportData: (state, action) => {
      state.reportData = action.payload;
    },
    setSelectedReportType: (state, action) => {
      state.selectedReportType = action.payload;
    },
    setDetailsVisible: (state, action) => {
      state.detailsVisible = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    clearReportData: (state) => {
      state.reportData = [];
      state.selectedReportType = "";
      state.detailsVisible = false;
      state.loading = false;
    },
  },
});

export const {
  setReportTypeList,
  setBranchList,
  setProductList,
  setReportData,
  setSelectedReportType,
  setDetailsVisible,
  setLoading,
  clearReportData,
} = depositReportsSlice.actions;

export default depositReportsSlice.reducer;
