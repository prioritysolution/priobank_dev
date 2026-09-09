import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  OperateBranch: [],
  AgentName: [],
  StateList: [],
  DistList: [],
  BankDetails: [],
  ChargeDetails: [],
  NomRelation: [],
};

const addNewSlice = createSlice({
  name: "addNewSlice",
  initialState,
  reducers: {
    setOperateBranch: (state, action) => {
      state.OperateBranch = action.payload;
    },
    setAgentName: (state, action) => {
      state.AgentName = action.payload;
    },
    setStateList: (state, action) => {
      state.StateList = action.payload;
    },
    setDistList: (state, action) => {
      state.DistList = action.payload;
    },
    setBankDetails: (state, action) => {
      state.BankDetails = action.payload;
    },
    setChargeDetails: (state, action) => {
      state.ChargeDetails = action.payload;
    },
    setNomRelation: (state, action) => {
      state.NomRelation = action.payload;
    },
  },
});

export const {
  setOperateBranch,
  setAgentName,
  setStateList,
  setDistList,
  setBankDetails,
  setChargeDetails,
  setNomRelation,
} = addNewSlice.actions;
export default addNewSlice.reducer;
