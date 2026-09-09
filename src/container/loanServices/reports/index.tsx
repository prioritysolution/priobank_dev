"use client";

import ReportsComponent from "@/src/components/loanServices/reports";
import { useSelector } from "react-redux";
import { useLoanReportsHook } from "./Hooks";

const LoanReportsContainer = () => {
  const { form, onSubmit, resetForm, orgBranchId } = useLoanReportsHook();
  const loading = useSelector(
    (state: any) => state.loanReportsSlice?.loading,
  );

  return (
    <ReportsComponent
      form={form}
      onSubmit={onSubmit}
      resetForm={resetForm}
      orgBranchId={orgBranchId}
      loading={loading}
    />
  );
};

export default LoanReportsContainer;
