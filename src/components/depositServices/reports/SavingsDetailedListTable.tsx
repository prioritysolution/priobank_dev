"use client";

import ReportTableBase from "./ReportTableBase";
import type { SavingsDetailedListRow } from "./reportTypes";

type Props = {
  data: SavingsDetailedListRow[];
  loading?: boolean;
};

const SavingsDetailedListTable = ({ data, loading = false }: Props) => (
  <ReportTableBase
    title="Savings Detailed List"
    subtitle="Account balance summary"
    loading={loading}
    minWidthClass="min-w-[1100px]"
    columns={[
      { key: "accountNo", label: "Account No", primary: true },
      { key: "memberName", label: "Member Name" },
      { key: "startDate", label: "Start Date", secondary: true },
      { key: "openingBalance", label: "Opening Balance", align: "right" },
      { key: "depositCr", label: "Deposit (Cr)", align: "right" },
      { key: "withdrawalDr", label: "Withdrawal (Dr)", align: "right" },
      { key: "interestCr", label: "Interest (Cr)", align: "right" },
      { key: "closingBalance", label: "Closing Balance", align: "right" },
    ]}
    data={data}
  />
);

export default SavingsDetailedListTable;
