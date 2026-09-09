export const REPORT_TYPES = {
  AC_OPENING: "1",
  TRANSACTION: "2",
  SAVINGS_DETAILED: "3",
} as const;

export type ReportTypeCode =
  (typeof REPORT_TYPES)[keyof typeof REPORT_TYPES];

export const REPORT_TYPE_OPTIONS = [
  { Opt_Code: 1, Opt_Description: "A/c Opening Register" },
  { Opt_Code: 2, Opt_Description: "Transaction Register" },
  { Opt_Code: 3, Opt_Description: "Savings Detailed List" },
];

export type AcOpeningRegisterRow = {
  id: string;
  branchName: string;
  openingDate: string;
  primaryMember: string;
  secondaryMember: string;
  accountNo: string;
  operationMode: string;
  nomineeName: string;
  relation: string;
};

export type TransactionRegisterRow = {
  id: string;
  branchName: string;
  transactionDate: string;
  accountNo: string;
  memberName: string;
  mode: string;
  deposit: string;
  withdrawal: string;
  balance: string;
};

export type SavingsDetailedListRow = {
  id: string;
  branchName: string;
  accountNo: string;
  memberName: string;
  startDate: string;
  openingBalance: string;
  depositCr: string;
  withdrawalDr: string;
  interestCr: string;
  closingBalance: string;
};
