"use client";

import React, { useEffect } from "react";
import { useMaturity } from "./Hooks";
import MaturityComponent from "@/src/components/payments/maturity";

const MaturityContainer = () => {
  const {
    form,
    orgBranchId,
    getOperateBranchApiCall,
    onSubmit,
    resetForm,
    loading,
    fetching,
    roiEditable,
  } = useMaturity();

  useEffect(() => {
    if (orgBranchId) {
      getOperateBranchApiCall(orgBranchId.toString());
      form.setValue("branchId", orgBranchId.toString());
    }
  }, [orgBranchId]);

  return (
    <MaturityComponent
      form={form}
      onSubmit={onSubmit}
      resetForm={resetForm}
      loading={loading}
      fetching={fetching}
      roiEditable={roiEditable}
    />
  );
};

export default MaturityContainer;
