import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  AllUserList: [],
  newUserPagination: null,
  OperateBranch: [],
  BranchEmployee: [],
  UserGroup: [],
};

const newUserSlice = createSlice({
  name: "newUserSlice",
  initialState,
  reducers: {
    setAllUserList: (state, action) => {
      state.AllUserList = action.payload;
    },
    setNewUserPagination: (state, action) => {
      state.newUserPagination = action.payload;
    },
    setOperateBranch: (state, action) => {
      state.OperateBranch = action.payload;
    },
    setBranchEmployee: (state, action) => {
      state.BranchEmployee = action.payload;
    },
    setUserGroup: (state, action) => {
      state.UserGroup = action.payload;
    },
  },
});

export const {
  setAllUserList,
  setNewUserPagination,
  setOperateBranch,
  setBranchEmployee,
  setUserGroup,
} = newUserSlice.actions;
export default newUserSlice.reducer;
