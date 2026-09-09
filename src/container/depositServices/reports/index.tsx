"use client";

import ReportsComponent from "@/src/components/depositServices/reports";
import { useSelector } from "react-redux";
import { useDepositReportsHook } from "./Hooks";

const ReportsContainer = () => {
  const { form, onSubmit, resetForm, orgBranchId } = useDepositReportsHook();
  const loading = useSelector(
    (state: any) => state.depositReportsSlice?.loading,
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

export default ReportsContainer;
