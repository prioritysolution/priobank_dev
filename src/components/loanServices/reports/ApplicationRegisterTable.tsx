"use client";

import ReportTableBase from "./ReportTableBase";
import type { ApplicationRegisterRow } from "./reportTypes";

type Props = {
  data: ApplicationRegisterRow[];
  loading?: boolean;
};

const ApplicationRegisterTable = ({ data, loading = false }: Props) => (
  <ReportTableBase
    title="Application Register"
    subtitle="Loan application details"
    loading={loading}
    minWidthClass="min-w-[1200px]"
    columns={[
      { key: "branchName", label: "Branch Name" },
      { key: "applicationDate", label: "Application Date", secondary: true },
      { key: "applicationNo", label: "Application No.", primary: true },
      { key: "primaryMember", label: "Primary Member Code & Name" },
      { key: "jointMember", label: "Joint Member Code & Name" },
      { key: "agentName", label: "Agent Name" },
      { key: "guarantor", label: "Guarantor Code & Name" },
      { key: "mortgageDetails", label: "Mortgage Details" },
      { key: "loanPurpose", label: "Loan Purpose" },
      {
        key: "applicationAmount",
        label: "Application Amount",
        align: "right",
      },
      { key: "chargesFees", label: "Charges Fees", align: "right" },
    ]}
    data={data}
  />
);

export default ApplicationRegisterTable;
