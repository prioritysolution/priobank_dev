import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  memberList: [],
  pagination: null,
};

const MemberSearchFormSlice = createSlice({
  name: "memberSearchForm",
  initialState,
  reducers: {
    setMemberList: (state, action) => {
      state.memberList = action.payload;
    },

    setPagination: (state, action) => {
      state.pagination = action.payload;
    },
  },
});

export const { setMemberList, setPagination } = MemberSearchFormSlice.actions;

export default MemberSearchFormSlice.reducer;
