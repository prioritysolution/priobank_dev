export const REPORT_TYPES = {
  APPLICATION: "1",
  DISBURSEMENT: "2",
  REPAYMENT: "3",
  LOAN_DETAILED: "4",
} as const;

export type ReportTypeCode =
  (typeof REPORT_TYPES)[keyof typeof REPORT_TYPES];

export const REPORT_TYPE_OPTIONS = [
  { Opt_Code: 1, Opt_Description: "Application Register" },
  { Opt_Code: 2, Opt_Description: "Disbursement Register" },
  { Opt_Code: 3, Opt_Description: "Repayment Register" },
  { Opt_Code: 4, Opt_Description: "Loan Detailed List" },
];

export type ApplicationRegisterRow = {
  id: string;
  branchName: string;
  applicationDate: string;
  applicationNo: string;
  primaryMember: string;
  jointMember: string;
  agentName: string;
  guarantor: string;
  mortgageDetails: string;
  loanPurpose: string;
  applicationAmount: string;
  chargesFees: string;
};

export type DisbursementRegisterRow = {
  id: string;
  branchName: string;
  groupCodeName: string;
  applicationDate: string;
  applicationNo: string;
  applicationAmount: string;
  primaryMember: string;
  jointMember: string;
  accountNo: string;
  disbursementDate: string;
  disbursementAmount: string;
  paymentMode: string;
  remarks: string;
};

export type RepaymentRegisterRow = {
  id: string;
  branchName: string;
  collectionDate: string;
  accountNo: string;
  memberName: string;
  noOfInstallment: string;
  principalAmount: string;
  interestAmount: string;
  collectionAmount: string;
  collectionMode: string;
  outstandingAmount: string;
};

export type LoanDetailedListRow = {
  id: string;
  branchName: string;
  accountNo: string;
  memberName: string;
  loanDate: string;
  openingBalance: string;
  disbursementAmount: string;
  collectionAmount: string;
  outstandingAmount: string;
  interestReceivable: string;
  overDueInstallment: string;
  overDueAmount: string;
};
