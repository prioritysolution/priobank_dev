import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface GroupMember {
  appl_no: string;
  member_id?: number | null;
  member_code?: string;
  member_name?: string;
  guardian_name?: string;
  address?: string;
  dob?: string;
  age?: number | string | null;
  mobile?: string;
  ref_code?: string;
  ref_name?: string;
  rank_name?: string;
  ref_id?: number | null;
  sanc_amount?: number;
}

export type LoanGroupRow = {
  Group_Id: number;
  Formation_Date?: string;
  Group_Code?: string;
  Group_Name?: string;
  Member_No?: number;
  Total_Loan_Amount?: string | number;
  Agent_Id?: number | null;
  Agent_Code?: string | null;
  Agent_Name?: string | null;
  Sanc_By?: number;
  Sanc_By_Name?: string;
  Sanc_On?: string;
  Members?: any[];
};

const initialState = {
  groupMembers: [] as GroupMember[],
  groupList: [] as LoanGroupRow[],
  listLoading: false,
};

const groupFormationSlice = createSlice({
  name: "loanGroupFormationSlice",
  initialState,
  reducers: {
    addGroupMember: (state, action: PayloadAction<GroupMember>) => {
      const exists = state.groupMembers.find(
        (m) => m.appl_no === action.payload.appl_no,
      );
      if (!exists) {
        state.groupMembers.push(action.payload);
      }
    },
    removeGroupMember: (state, action: PayloadAction<string>) => {
      state.groupMembers = state.groupMembers.filter(
        (m) => m.appl_no !== action.payload,
      );
    },
    clearGroupMembers: (state) => {
      state.groupMembers = [];
    },
    setGroupList: (state, action: PayloadAction<LoanGroupRow[]>) => {
      state.groupList = action.payload;
    },
    setListLoading: (state, action: PayloadAction<boolean>) => {
      state.listLoading = action.payload;
    },
    clearGroupFormationData: (state) => {
      state.groupMembers = [];
      state.groupList = [];
      state.listLoading = false;
    },
  },
});

export const {
  addGroupMember,
  removeGroupMember,
  clearGroupMembers,
  setGroupList,
  setListLoading,
  clearGroupFormationData,
} = groupFormationSlice.actions;
export default groupFormationSlice.reducer;
