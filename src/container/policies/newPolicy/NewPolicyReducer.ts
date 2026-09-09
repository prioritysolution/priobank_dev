import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  policyType: [],
  policyPlan: [],
  relationData: [],
  operateBranchData: [],
};

const NewPolicySlice = createSlice({
  name: "NewPolicy",
  initialState,
  reducers: {
    setPolicyType: (state, action) => {
      state.policyType = action.payload;
    },
    setPolicyPlan: (state, action) => {
      state.policyPlan = action.payload;
    },
    setRelationData: (state, action) => {
      state.relationData = action.payload;
    },
    setOperateBranchData: (state, action) => {
      state.operateBranchData = action.payload;
    },
  },
});

export const {
  setPolicyType,
  setPolicyPlan,
  setRelationData,
  setOperateBranchData,
} = NewPolicySlice.actions;
export default NewPolicySlice.reducer;
