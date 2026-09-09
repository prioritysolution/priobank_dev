import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  PolicyTypeData: [],
  PolicyPlanData: [],
  OperateBranchData: [],
  NewPolRegisterData: [],
};

const newPolRegisterSlice = createSlice({
  name: "newPolRegisterSlice",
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
    setNewPolRegister: (state, action) => {
      state.NewPolRegisterData = action.payload;
    },
  },
});

export const {
  setPolicyType,
  setPolicyPlan,
  setOperateBranch,
  setNewPolRegister,
} = newPolRegisterSlice.actions;
export default newPolRegisterSlice.reducer;
