"use client";

import ReportTableBase from "./ReportTableBase";
import type { LoanDetailedListRow } from "./reportTypes";

type Props = {
  data: LoanDetailedListRow[];
  loading?: boolean;
};

const LoanDetailedListTable = ({ data, loading = false }: Props) => (
  <ReportTableBase
    title="Loan Detailed List"
    subtitle="Account balance & overdue summary"
    loading={loading}
    minWidthClass="min-w-[1200px]"
    columns={[
      { key: "branchName", label: "Branch Name" },
      { key: "accountNo", label: "Account No", primary: true },
      { key: "memberName", label: "Member Name" },
      { key: "loanDate", label: "Loan Date", secondary: true },
      { key: "openingBalance", label: "Opening Balance", align: "right" },
      {
        key: "disbursementAmount",
        label: "Disbursement Amount",
        align: "right",
      },
      {
        key: "collectionAmount",
        label: "Collection Amount",
        align: "right",
      },
      {
        key: "outstandingAmount",
        label: "Outstanding Amount",
        align: "right",
      },
      {
        key: "interestReceivable",
        label: "Interest Receivable",
        align: "right",
      },
      { key: "overDueInstallment", label: "OverDue Installment" },
      { key: "overDueAmount", label: "OverDue Amount", align: "right" },
    ]}
    data={data}
  />
);

export default LoanDetailedListTable;
