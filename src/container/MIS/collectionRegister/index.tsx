"use client";

import CollectionRegisterComponent from "@/src/components/MIS/collectionRegister";
import { CollectionRegisterHooks } from "./Hooks";
import React, { useEffect, useState } from "react";
import { format } from "date-fns";

const CollectionRegisterContainer = () => {
  const {
    form,
    onsubmit,
    getPolicyTypeApiCall,
    getPolicyPlanApiCall,
    getOperateBranchApiCall,
    orgBranchId,
    loading,
    resetForm,
    collectionRegisterApiCall,
  } = CollectionRegisterHooks();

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
      collectionRegisterApiCall(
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
    <CollectionRegisterComponent
      form={form}
      onSubmit={onsubmit}
      loading={loading}
      resetForm={resetForm}
      orgBranchId={orgBranchId}
    />
  );
};

export default CollectionRegisterContainer;
