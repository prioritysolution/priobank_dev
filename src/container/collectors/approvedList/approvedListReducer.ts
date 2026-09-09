import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  MembersApprovedListData: [],
  MembersApprovedListPagination: null,
  GenCollectReceiptData: [],
};

const CollectorApprovedSlice = createSlice({
  name: "CollectorApprovedSlice",
  initialState,
  reducers: {
    setMembersApprovedListData: (state, action) => {
      state.MembersApprovedListData = action.payload;
    },
    setMembersApprovedListPagination: (state, action) => {
      state.MembersApprovedListPagination = action.payload;
    },
    setGenCollectReceiptData: (state, action) => {
      state.GenCollectReceiptData = action.payload;
    },
  },
});

export const {
  setMembersApprovedListData,
  setMembersApprovedListPagination,
  setGenCollectReceiptData,
} = CollectorApprovedSlice.actions;
export default CollectorApprovedSlice.reducer;
