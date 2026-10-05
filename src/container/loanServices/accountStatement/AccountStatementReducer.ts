import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type TransAccountRow = {
  Account_No: string;
  Appl_No?: string;
  Member_Name?: string;
  Loan_Product?: string;
  Last_Trans_Date?: string;
  Trans_Count?: number;
  Amount_Outs?: string | number;
};

interface AccountStatementState {
  accountInfo: any | null;
  statementList: any[];
  transAccountList: TransAccountRow[];
}

const initialState: AccountStatementState = {
  accountInfo: null,
  statementList: [],
  transAccountList: [],
};

const accountStatementSlice = createSlice({
  name: "loanAccountStatementSlice",
  initialState,
  reducers: {
    setAccountInfo: (state, action: PayloadAction<any | null>) => {
      state.accountInfo = action.payload;
    },
    setStatementList: (state, action: PayloadAction<any[]>) => {
      state.statementList = action.payload;
    },
    setTransAccountList: (state, action: PayloadAction<TransAccountRow[]>) => {
      state.transAccountList = action.payload;
    },
    clearAccountStatement: (state) => {
      state.accountInfo = null;
      state.statementList = [];
    },
  },
});

export const {
  setAccountInfo,
  setStatementList,
  setTransAccountList,
  clearAccountStatement,
} = accountStatementSlice.actions;
export default accountStatementSlice.reducer;
