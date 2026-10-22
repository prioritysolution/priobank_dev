"use client";

import ReportTableBase from "./ReportTableBase";
import type { RepaymentRegisterRow } from "./reportTypes";

type Props = {
  data: RepaymentRegisterRow[];
  loading?: boolean;
};

const RepaymentRegisterTable = ({ data, loading = false }: Props) => (
  <ReportTableBase
    title="Repayment Register"
    subtitle="Installment collection details"
    loading={loading}
    minWidthClass="min-w-[1300px]"
    columns={[
      { key: "branchName", label: "Branch Name" },
      { key: "collectionDate", label: "Collection Date", secondary: true },
      { key: "accountNo", label: "Account No.", primary: true },
      { key: "memberName", label: "Member Code & Name" },
      { key: "noOfInstallment", label: "No. Of Installment" },
      { key: "principalAmount", label: "Principal", align: "right" },
      { key: "interestAmount", label: "Interest", align: "right" },
      {
        key: "collectionAmount",
        label: "Total Collection",
        align: "right",
      },
      { key: "collectionMode", label: "Collection Mode" },
      {
        key: "outstandingAmount",
        label: "Outstanding Amount",
        align: "right",
      },
    ]}
    data={data}
  />
);

export default RepaymentRegisterTable;
