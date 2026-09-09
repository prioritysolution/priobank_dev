import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  OperateBranch: [],
  AgentName: [],
  StateList: [],
  DistList: [],
  BankDetails: [],
  ChargeDetails: [],
  Rank: [],
  NomRelation: [],
  CollectorChain: [],
};

const addNewCollectorSlice = createSlice({
  name: "addNewCollectorSlice",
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
    setRank: (state, action) => {
      state.Rank = action.payload;
    },
    setNomRelation: (state, action) => {
      state.NomRelation = action.payload;
    },
    setCollectorChain: (state, action) => {
      state.CollectorChain = action.payload;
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
  setRank,
  setNomRelation,
  setCollectorChain,
} = addNewCollectorSlice.actions;
export default addNewCollectorSlice.reducer;
