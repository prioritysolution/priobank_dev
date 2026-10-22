"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { format } from "date-fns";
import { usePendingList } from "./Hooks";
import PendingListComponent from "@/src/components/policies/pendingList";
import { useNewPolicy } from "../newPolicy/Hooks";

const PendingListContainer = () => {
  const {
    form,
    onSubmit,
    orgBranchId,
    getPendingListApiCall,
    getPolicyTypeApiCall,
    policyPlanApiCall,
    getOperateBranchApiCall,
    approveRejectPolicyApiCall,
    updatePolicyApiCall,
    deletePolicyApiCall,
    loading,
    loadingUpdate
  } = usePendingList();

  const { getnomRelationApiCall } = useNewPolicy();

  // Use ref to track if branch data has been fetched
  const branchDataFetchedRef = useRef(false);
  const mastersFetchedRef = useRef(false);

  console.log("orgBranchId=", orgBranchId);

  const fetchPendingList = useCallback(() => {
    if (orgBranchId) {
      getPendingListApiCall(
        orgBranchId.toString(),
        null,
        null,
        null,
        "0",
        "0",
        "1",
      );
    }
  }, [getPendingListApiCall, orgBranchId]);

  useEffect(() => {
    if (mastersFetchedRef.current) return;
    mastersFetchedRef.current = true;
    getPolicyTypeApiCall();
    getnomRelationApiCall();
  }, []);

  const policyType = form.watch("policyType");

  useEffect(() => {
    if (policyType) {
      policyPlanApiCall(policyType.toString());
    }
  }, [policyType, policyPlanApiCall]);

  useEffect(() => {
    // Only fetch data if orgBranchId exists and we haven't fetched it yet
    if (orgBranchId && !branchDataFetchedRef.current) {
      fetchPendingList();
      getOperateBranchApiCall(orgBranchId.toString());
      branchDataFetchedRef.current = true; // Mark as fetched
    }
  }, [orgBranchId]);

  return (
    <PendingListComponent
      form={form}
      onSubmit={onSubmit}
      onApproveReject={approveRejectPolicyApiCall}
      onUpdate={updatePolicyApiCall}
      deletePolicyApiCall={deletePolicyApiCall}
      loading={loading}
      loadingUpdate={loadingUpdate}
      orgBranchId={orgBranchId}
    />
  );
};

export default PendingListContainer;
