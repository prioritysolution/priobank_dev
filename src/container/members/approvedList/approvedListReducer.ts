import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  MembersApprovedListData: [],
  MembersApprovedListPagination: null,
  GenCollectReceiptData: [],
};

const membersApprovedSlice = createSlice({
  name: "membersApprovedSlice",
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
} = membersApprovedSlice.actions;
export default membersApprovedSlice.reducer;
