import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface AccountStatementState {
  accountInfo: any | null;
  statementList: any[];
}

const initialState: AccountStatementState = {
  accountInfo: null,
  statementList: [],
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
    clearAccountStatement: (state) => {
      state.accountInfo = null;
      state.statementList = [];
    },
  },
});

export const { setAccountInfo, setStatementList, clearAccountStatement } = accountStatementSlice.actions;
export default accountStatementSlice.reducer;