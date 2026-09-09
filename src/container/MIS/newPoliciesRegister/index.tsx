"use client";

import NewPoliciesRegisterComponent from "@/src/components/MIS/newPoliciesRegister";
import { NewPoliciesRegisterHooks } from "./Hooks";
import React, { useEffect, useState } from "react";
import { format } from "date-fns";

const NewPoliciesRegisterContainer = () => {
  const {
    form,
    onsubmit,
    getPolicyTypeApiCall,
    getPolicyPlanApiCall,
    getOperateBranchApiCall,
    orgBranchId,
    loading,
    resetForm,
    newPolRegisterApiCall,
  } = NewPoliciesRegisterHooks();

  const [initialLoaded, setInitialLoaded] = useState(false);

  useEffect(() => {
    getPolicyTypeApiCall();
  }, []);

  useEffect(() => {
    if (orgBranchId) {
      getOperateBranchApiCall(orgBranchId?.toString());
    }
  }, [orgBranchId]);

  const { policyType, formDate, toDate } = form.watch();

  useEffect(() => {
    if (policyType) {
      getPolicyPlanApiCall(policyType);
    }
  }, [policyType]);

  useEffect(() => {
    if (formDate && toDate && orgBranchId && !initialLoaded) {
      newPolRegisterApiCall(
        formDate ? format(new Date(formDate), "yyyy-MM-dd") : "",
        toDate ? format(new Date(toDate), "yyyy-MM-dd") : "",
        "0",
        "0",
        orgBranchId.toString(),
      );
      setInitialLoaded(true);
    }
  }, [formDate, toDate, orgBranchId, initialLoaded]);

  return (
    <NewPoliciesRegisterComponent
      form={form}
      onSubmit={onsubmit}
      loading={loading}
      resetForm={resetForm}
      orgBranchId={orgBranchId}
    />
  );
};

export default NewPoliciesRegisterContainer;
