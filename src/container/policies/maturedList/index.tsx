"use client";

import MaturedListComponent from "@/src/components/policies/maturedList";
import { useMaturedList } from "./Hooks";
import { useEffect } from "react";
import { useAddNew } from "@/src/container/members/addNew/Hooks";
import { useSearchParams } from "next/navigation";

function MaturedListContainer() {
  const searchParams = useSearchParams();
  const defaultTypeId = searchParams.get("typeId") || "";

  const {
    form,
    onSubmit,
    getActivepolTypeApiCall,
    getnomRelationApiCall,
    getMaturedPolListApiCall,
    orgBranchId,
    genPolicyReceiptApiCall,
    loading,
    policyPlanApiCall,
  } = useMaturedList();

  const { getOperateBranchApiCALL } = useAddNew();

  const { typeId } = form.watch();

  useEffect(() => {
    if (orgBranchId) {
      getOperateBranchApiCALL(String(orgBranchId));
    }
  }, [orgBranchId]);

  useEffect(() => {
    getActivepolTypeApiCall();
    getnomRelationApiCall();
  }, []);

  useEffect(() => {
    if (orgBranchId) {
      getMaturedPolListApiCall(
        orgBranchId.toString(),
        null,
        null,
        null,
        defaultTypeId,
        "0",
        "1",
      );
    }
  }, [orgBranchId, getMaturedPolListApiCall, defaultTypeId]);

  useEffect(() => {
    if (typeId) {
      policyPlanApiCall(typeId);
    }
  }, [policyPlanApiCall, typeId]);

  return (
    <MaturedListComponent
      form={form}
      onSubmit={onSubmit}
      handelgenPolicyReceiptApiCall={genPolicyReceiptApiCall}
      loading={loading}
    />
  );
}

export default MaturedListContainer;
