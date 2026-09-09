import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  designationList: [],
};

const designationSlice = createSlice({
  name: "designation",
  initialState,
  reducers: {
    setDesignationList: (state, action) => {
      state.designationList = action.payload;
    },
  },
});

export const { setDesignationList } = designationSlice.actions;
export default designationSlice.reducer;
