import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  AssocTypeData: [],
  JoiningRegisterData: [],
  OperateBranchData: [],
};

const joinigRegisterSlice = createSlice({
  name: "joinigRegisterSlice",
  initialState,
  reducers: {
    setAssocType: (state, action) => {
      state.AssocTypeData = action.payload;
    },
    setJoiningRegisterData: (state, action) => {
      state.JoiningRegisterData = action.payload;
    },
    setOperateBranch: (state, action) => {
      state.OperateBranchData = action.payload;
    },
  },
});

export const { setAssocType, setJoiningRegisterData, setOperateBranch } =
  joinigRegisterSlice.actions;
export default joinigRegisterSlice.reducer;
