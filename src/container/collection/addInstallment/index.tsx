"use client";
import React, { useEffect } from "react";
import { useAddInstallment } from "./Hooks";
import AddInstallmentComponent from "@/src/components/collection/addInstallment";

const AddInstallmentContainer = () => {
  const {
    form,
    orgBranchId,
    getPolicyTypeApiCall,
    getOperateBranchApiCall,
    policyPlanApiCall,
    onSubmit,
    resetForm,
    showDueEmis,
    loading,
  } = useAddInstallment();

  useEffect(() => {
    getPolicyTypeApiCall();
  }, []);

  useEffect(() => {
    if (orgBranchId) {
      getOperateBranchApiCall(orgBranchId.toString());
    }
  }, [orgBranchId]);

  const [dipoliType] = form.watch(["dipoliType"]);

  useEffect(() => {
    if (dipoliType) {
      policyPlanApiCall(dipoliType);
    }
  }, [dipoliType, policyPlanApiCall]);

  return (
    <AddInstallmentComponent
      form={form}
      onSubmit={onSubmit}
      resetForm={resetForm}
      showDueEmis={showDueEmis}
      loading={loading}
    />
  );
};

export default AddInstallmentContainer;
