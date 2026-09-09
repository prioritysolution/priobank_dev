"use client";

import { useAddNew } from "@/src/container/members/addNew/Hooks";
import { useCollectorHook } from "./Hooks";
import { useCallback, useEffect, useRef } from "react";
import CollectorPendingComponent from "@/src/components/collectors/pending";
import { useAddNewCollector } from "../addNew/Hooks";

const CollectorPendingContainer = () => {
  const {
    form,
    updateCollectorProfileApiCall,
    onSubmit,
    getCollectorPendingListApiCall,
    orgBranchId,
    approveRejectApiCall,
    showSuccessMessage,
    openSuccessMessage,
    setOpenSuccessMessage,
    loading,
    getRankApiCALL,
    loadingUpdate,
  } = useCollectorHook();

  const { getOperateBranchApiCALL } = useAddNew();

  // const { getRankApiCALL } = useAddNewCollector();

  // Use ref to track if branch data has been fetched
  const branchDataFetchedRef = useRef(false);

  const fetchPendingMembers = useCallback(() => {
    getCollectorPendingListApiCall(
      "1",
      orgBranchId?.toString() || "",
      null,
      null,
      null,
    );
  }, [getCollectorPendingListApiCall, orgBranchId]);

  useEffect(() => {
    getRankApiCALL();
  }, []);

  useEffect(() => {
    // Only fetch data if orgBranchId exists and we haven't fetched it yet
    if (orgBranchId && !branchDataFetchedRef.current) {
      fetchPendingMembers();
      getOperateBranchApiCALL(orgBranchId.toString());
      branchDataFetchedRef.current = true; // Mark as fetched
    }
  }, [orgBranchId]);

  return (
    <CollectorPendingComponent
      form={form}
      onSubmit={onSubmit}
      updateCollectorProfileApiCall={updateCollectorProfileApiCall}
      approveRejectApiCall={approveRejectApiCall}
      showSuccessMessage={showSuccessMessage}
      openSuccessMessage={openSuccessMessage}
      setOpenSuccessMessage={setOpenSuccessMessage}
      loading={loading}
      loadingUpdate={loadingUpdate}
    />
  );
};

export default CollectorPendingContainer;
