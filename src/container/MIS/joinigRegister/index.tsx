"use client";

import React, { useEffect, useState } from "react";
import { useJoiningRegisterHooks } from "./Hooks";
import JoiningRegisterComponent from "@/src/components/MIS/joinigRegister";
import { format } from "date-fns";

const JoiningRegisterContainer = () => {
  const {
    form,
    onsubmit,
    getAssocTypeApiCall,
    getOperateBranchApiCall,
    orgBranchId,
    loading,
    resetForm,
    joinRegisterApiCall,
  } = useJoiningRegisterHooks();

  const [initialLoaded, setInitialLoaded] = useState(false);

  useEffect(() => {
    getAssocTypeApiCall();
  }, []);

  useEffect(() => {
    if (orgBranchId) {
      getOperateBranchApiCall(orgBranchId.toString());
    }
  }, [orgBranchId]);

  const { formDate, toDate } = form.watch();

  useEffect(() => {
    if (formDate && toDate && orgBranchId && !initialLoaded) {
      joinRegisterApiCall(
        formDate ? format(new Date(formDate), "yyyy-MM-dd") : "",
        toDate ? format(new Date(toDate), "yyyy-MM-dd") : "",
        orgBranchId.toString(),
        "0",
      );
      setInitialLoaded(true);
    }
  }, [formDate, toDate, orgBranchId, initialLoaded]);
  return (
    <JoiningRegisterComponent
      form={form}
      onSubmit={onsubmit}
      loading={loading}
      resetForm={resetForm}
      orgBranchId={orgBranchId}
    />
  );
};

export default JoiningRegisterContainer;
