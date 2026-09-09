import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  certificateData: null,
  passbookData: null,
  configData: null,
  optionsData: [],
  innerData: null,
};

const PrintPassbookSlice = createSlice({
  name: "PrintPassbook",
  initialState,
  reducers: {
    setCertificateData: (state, action) => {
      state.certificateData = action.payload;
    },
    setPassbookData: (state, action) => {
      state.passbookData = action.payload;
    },
    setConfigData: (state, action) => {
      state.configData = action.payload;
    },
    setOptionsData: (state, action) => {
      state.optionsData = action.payload;
    },
    setInnerData: (state, action) => {
      state.innerData = action.payload;
    },
    clearPassbookData: (state) => {
      state.passbookData = null;
      state.configData = null;
      state.optionsData = [];
      state.innerData = null;
    },
    clearCertificateData: (state) => {
      state.certificateData = null;
    },
  },
});

export const {
  setCertificateData,
  setPassbookData,
  setConfigData,
  setOptionsData,
  setInnerData,
  clearPassbookData,
  clearCertificateData,
} = PrintPassbookSlice.actions;

export default PrintPassbookSlice.reducer;
