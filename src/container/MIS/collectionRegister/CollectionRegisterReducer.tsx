import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  PolicyTypeData: [],
  PolicyPlanData: [],
  OperateBranchData: [],
  CollectionRegisterData: [],
};

const collectionRegisterSlice = createSlice({
  name: "collectionRegisterSlice",
  initialState,
  reducers: {
    setPolicyType: (state, action) => {
      state.PolicyTypeData = action.payload;
    },
    setPolicyPlan: (state, action) => {
      state.PolicyPlanData = action.payload;
    },
    setOperateBranch: (state, action) => {
      state.OperateBranchData = action.payload;
    },
    setCollectionRegister: (state, action) => {
      state.CollectionRegisterData = action.payload;
    },
  },
});

export const {
  setPolicyType,
  setPolicyPlan,
  setOperateBranch,
  setCollectionRegister,
} = collectionRegisterSlice.actions;
export default collectionRegisterSlice.reducer;
