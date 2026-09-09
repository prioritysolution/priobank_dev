"use client";

import NewPolicyComponent from "@/src/components/policies/newPolicy";
import React, { useEffect } from "react";
import { useNewPolicy } from "./Hooks";

const NewPolicyContainer = () => {
  const {
    form,
    orgBranchId,
    dispatch,
    setPolicyPlan,

    getPolicyTypeApiCall,
    policyPlanApiCall,
    getOperateBranchApiCall,
    calMaturityApiCall,
    getnomRelationApiCall,

    addNewPolicyApiCall,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
    isEnableSave,
    handleRefresh,
    loading,
  } = useNewPolicy();

  useEffect(() => {
    if (orgBranchId) {
      getOperateBranchApiCall(orgBranchId.toString());
    }
    getPolicyTypeApiCall();
    getnomRelationApiCall();
  }, [orgBranchId]);

  const { memberNo, policyType, collId, amount, rol, duration, plan } =
    form.watch();

  useEffect(() => {
    if (policyType) {
      policyPlanApiCall(policyType.toString());
    } else {
      dispatch(setPolicyPlan([]));
    }

    // Clear dependent fields when policyType changes
    const currentValues = form.getValues();
    if (
      currentValues.plan ||
      currentValues.term ||
      currentValues.rol ||
      currentValues.amount ||
      currentValues.duration ||
      currentValues.maturityAmount
    ) {
      form.setValue("plan", "");
      form.setValue("term", "");
      form.setValue("rol", "");
      form.setValue("amount", "");
      form.setValue("duration", "");
      form.setValue("maturityAmount", "");
    }
  }, [policyType]);

  useEffect(() => {
    if (amount && rol && duration && plan) {
      calMaturityApiCall(
        policyType.toString(),
        amount.toString(),
        rol.toString(),
        duration.toString(),
        plan.toString(),
      );
    }
  }, [amount, rol, duration, plan]);

  return (
    <NewPolicyComponent
      form={form}
      onSubmit={addNewPolicyApiCall}
      resetForm={handleRefresh}
      openSuccessMessage={openSuccessMessage}
      setOpenSuccessMessage={setOpenSuccessMessage}
      successMessage={successMessage}
      isEnableSave={isEnableSave}
      loading={loading}
    />
  );
};

export default NewPolicyContainer;
