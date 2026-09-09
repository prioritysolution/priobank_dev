import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  branchList: [],
  stateList: [],
  distList: [],
};

const newBranchSlice = createSlice({
  name: "newBranch",
  initialState,
  reducers: {
    setBranchList: (state, action) => {
      state.branchList = action.payload;
    },
    setStateList: (state, action) => {
      state.stateList = action.payload;
    },
    setDistList: (state, action) => {
      state.distList = action.payload;
    },
  },
});

export const { setBranchList, setStateList, setDistList } =
  newBranchSlice.actions;
export default newBranchSlice.reducer;
