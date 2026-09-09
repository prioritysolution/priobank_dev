import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  MembersPendingListData: [],
  MembersPendingListPagination: null,
  MembershipReceiptData: [],
};

const membersPendingSlice = createSlice({
  name: "membersPendingSlice",
  initialState,
  reducers: {
    setMembersPendingListData: (state, action) => {
      state.MembersPendingListData = action.payload;
    },
    setMembersPendingListPagination: (state, action) => {
      state.MembersPendingListPagination = action.payload;
    },
    setMembershipReceiptData: (state, action) => {
      state.MembershipReceiptData = action.payload;
    },
  },
});

export const {
  setMembersPendingListData,
  setMembersPendingListPagination,
  setMembershipReceiptData,
} = membersPendingSlice.actions;
export default membersPendingSlice.reducer;
