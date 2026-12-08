import { createSlice } from "@reduxjs/toolkit";
import type { StatementRow } from "@/src/components/depositServices/accountStatement/AccountStatementTable";

export type MemberInfo = {
  memberCode: string;
  memberName: string;
  accountNo?: string;
  productName?: string;
  jointHolder?: string;
  openDate?: string;
  operationMode?: string;
  branchName?: string;
} | null;

const initialState = {
  memberInfo: null as MemberInfo,
  statementData: [] as StatementRow[],
  loading: false,
  detailsVisible: false,
};

const accountStatementSlice = createSlice({
  name: "accountStatementSlice",
  initialState,
  reducers: {
    setMemberInfo: (state, action) => {
      state.memberInfo = action.payload;
    },
    setStatementData: (state, action) => {
      state.statementData = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setDetailsVisible: (state, action) => {
      state.detailsVisible = action.payload;
    },
    clearStatement: (state) => {
      state.memberInfo = null;
      state.statementData = [];
      state.detailsVisible = false;
      state.loading = false;
    },
  },
});

export const {
  setMemberInfo,
  setStatementData,
  setLoading,
  setDetailsVisible,
  clearStatement,
} = accountStatementSlice.actions;

export default accountStatementSlice.reducer;
