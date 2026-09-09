import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  MemberRefInfoData: [],
  AgentNameData: [],
};

const editReferenceSlice = createSlice({
  name: "editReferenceSlice",
  initialState,
  reducers: {
    setMemberRefInfoData: (state, action) => {
      state.MemberRefInfoData = action.payload;
    },
    setAgentNameData: (state, action) => {
      state.AgentNameData = action.payload;
    },
  },
});

export const { setMemberRefInfoData, setAgentNameData } =
  editReferenceSlice.actions;
export default editReferenceSlice.reducer;
