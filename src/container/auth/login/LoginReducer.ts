import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  LoginFinYear: [],
  activeBranch: [],
};

const loginSlice = createSlice({
  name: "login",
  initialState,
  reducers: {
    setLoginFinYear: (state, action) => {
      state.LoginFinYear = action.payload;
    },
    setActiveBranch: (state, action) => {
      state.activeBranch = action.payload;
    },
  },
});

export const { setLoginFinYear, setActiveBranch } = loginSlice.actions;
export default loginSlice.reducer;
