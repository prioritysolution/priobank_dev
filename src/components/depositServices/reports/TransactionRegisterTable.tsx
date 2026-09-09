"use client";

import ReportTableBase from "./ReportTableBase";
import type { TransactionRegisterRow } from "./reportTypes";

type Props = {
  data: TransactionRegisterRow[];
  loading?: boolean;
};

const TransactionRegisterTable = ({ data, loading = false }: Props) => (
  <ReportTableBase
    title="Transaction Register"
    subtitle="Deposit / withdrawal transactions"
    loading={loading}
    minWidthClass="min-w-[1000px]"
    columns={[
      { key: "transactionDate", label: "Transaction Date", secondary: true },
      { key: "accountNo", label: "Account No", primary: true },
      { key: "memberName", label: "Member Name" },
      { key: "mode", label: "Mode" },
      { key: "deposit", label: "Deposit", align: "right" },
      { key: "withdrawal", label: "Withdrawal", align: "right" },
      { key: "balance", label: "Balance", align: "right" },
    ]}
    data={data}
  />
);

export default TransactionRegisterTable;
