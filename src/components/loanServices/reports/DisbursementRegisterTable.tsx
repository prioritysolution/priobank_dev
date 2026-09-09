"use client";

import ReportTableBase from "./ReportTableBase";
import type { DisbursementRegisterRow } from "./reportTypes";

type Props = {
  data: DisbursementRegisterRow[];
  loading?: boolean;
};

const DisbursementRegisterTable = ({ data, loading = false }: Props) => (
  <ReportTableBase
    title="Disbursement Register"
    subtitle="Loan disbursement details"
    loading={loading}
    minWidthClass="min-w-[1300px]"
    columns={[
      { key: "branchName", label: "Branch Name" },
      { key: "groupCodeName", label: "Group Code & Name" },
      { key: "applicationDate", label: "Application Date" },
      { key: "applicationNo", label: "Application No.", primary: true },
      {
        key: "applicationAmount",
        label: "Application Amount",
        align: "right",
      },
      { key: "primaryMember", label: "Primary Member Code & Name" },
      { key: "jointMember", label: "Joint Member Code & Name" },
      { key: "accountNo", label: "Account No.", secondary: true },
      { key: "disbursementDate", label: "Disbursement Date" },
      {
        key: "disbursementAmount",
        label: "Disbursement Amount",
        align: "right",
      },
      { key: "paymentMode", label: "Payment Mode" },
      { key: "remarks", label: "Remarks" },
    ]}
    data={data}
  />
);

export default DisbursementRegisterTable;
