"use client";

import ReportTableBase from "./ReportTableBase";
import type { AcOpeningRegisterRow } from "./reportTypes";

type Props = {
  data: AcOpeningRegisterRow[];
  loading?: boolean;
};

const AcOpeningRegisterTable = ({ data, loading = false }: Props) => (
  <ReportTableBase
    title="A/c Opening Register"
    subtitle="Account opening details"
    loading={loading}
    minWidthClass="min-w-[1100px]"
    columns={[
      { key: "openingDate", label: "Opening Date", secondary: true },
      { key: "primaryMember", label: "Primary Member Code & Name" },
      { key: "secondaryMember", label: "Secondary Member Code & Name" },
      { key: "accountNo", label: "Account No", primary: true },
      { key: "operationMode", label: "Operation Mode" },
      { key: "nomineeName", label: "Nominee Name" },
      { key: "relation", label: "Relation" },
    ]}
    data={data}
  />
);

export default AcOpeningRegisterTable;
