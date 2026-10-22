"use client";

import { useAddNew } from "@/src/container/members/addNew/Hooks";
import { useCollectorHook } from "./Hooks";
import { useEffect, useRef } from "react";
import CollectorPendingComponent from "@/src/components/collectors/pending";

const CollectorPendingContainer = () => {
  const {
    form,
    updateCollectorProfileApiCall,
    deleteCollectorApiCall,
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
  const branchDataFetchedRef = useRef(false);

  useEffect(() => {
    getRankApiCALL();
  }, []);

  // Default list: load once branch is known (empty dates = all pending)
  useEffect(() => {
    if (!orgBranchId || branchDataFetchedRef.current) return;

    form.setValue("branchId", String(orgBranchId));
    getCollectorPendingListApiCall(
      "1",
      String(orgBranchId),
      "",
      "",
      "",
    );
    getOperateBranchApiCALL(orgBranchId.toString());
    branchDataFetchedRef.current = true;
  }, [orgBranchId, form, getCollectorPendingListApiCall, getOperateBranchApiCALL]);

  return (
    <CollectorPendingComponent
      form={form}
      onSubmit={onSubmit}
      updateCollectorProfileApiCall={updateCollectorProfileApiCall}
      deleteCollectorApiCall={deleteCollectorApiCall}
      approveRejectApiCall={approveRejectApiCall}
      showSuccessMessage={showSuccessMessage}
      openSuccessMessage={openSuccessMessage}
      setOpenSuccessMessage={setOpenSuccessMessage}
      loading={loading}
      loadingUpdate={loadingUpdate}
      orgBranchId={orgBranchId}
    />
  );
};

export default CollectorPendingContainer;
