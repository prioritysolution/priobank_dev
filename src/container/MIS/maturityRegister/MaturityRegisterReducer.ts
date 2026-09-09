// import { createSlice } from "@reduxjs/toolkit";

// const initialState = {
//   OperateBranchData: [],
//   MaturityRegisterData: [], // Must be an empty array [] so it shows "No data available" initially
// };

// const maturityRegisterSlice = createSlice({
//   name: "maturityRegisterSlice",
//   initialState,
//   reducers: {
//     setOperateBranch: (state, action) => {
//       state.OperateBranchData = action.payload;
//     },
//     setMaturityRegister: (state, action) => {
//       state.MaturityRegisterData = action.payload;
//     },
//   },
// });

// export const { setOperateBranch, setMaturityRegister } = maturityRegisterSlice.actions;
// export default maturityRegisterSlice.reducer;

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  OperateBranchData: [],
  MaturityRegisterData: [],
};

const maturityRegisterSlice = createSlice({
  name: "maturityRegisterSlice",

  initialState,

  reducers: {
    setOperateBranch: (
      state,
      action
    ) => {
      state.OperateBranchData =
        action.payload || [];
    },

    setMaturityRegister: (
      state,
      action
    ) => {
      state.MaturityRegisterData =
        action.payload || [];
    },

    clearMaturityRegister: (
      state
    ) => {
      state.MaturityRegisterData = [];
    },
  },
});

export const {
  setOperateBranch,
  setMaturityRegister,
  clearMaturityRegister,
} =
  maturityRegisterSlice.actions;

export default maturityRegisterSlice.reducer;