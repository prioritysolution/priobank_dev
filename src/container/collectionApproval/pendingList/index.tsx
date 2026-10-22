"use client";
import React, { useEffect } from "react";
import { useCollectionpendingList } from "./Hooks";
import CollectionpendingListComponent from "@/src/components/collectionApproval/pendingList";
// import CollectionApprovedListComponent from "@/components/collection/pendingList";
// import CollectionApprovedListComponent from "@/components/collection/approvedList";

const CollectionpendingListContainer = () => {
  const {
    orgBranchId,
    previewReceiptOpen,
    setPreviewReceiptOpen,
    form,
    getPayTypeApiCall,
    GetPendingListApiCall,
    getOperateBranchApiCall,
    onSubmit,
    apprvPaymentApiCall,
    deleteCollectionApiCall,
    showSuccessMessage,
    openSuccessMessage,
    setOpenSuccessMessage,
    loading,
  } = useCollectionpendingList();

  useEffect(() => {
    getPayTypeApiCall();
  }, []);

  useEffect(() => {
    if (orgBranchId) {
      getOperateBranchApiCall(orgBranchId.toString());
    }
  }, [orgBranchId]);

  // useEffect(() => {
  //   if (orgBranchId) {
  //     GetPendingListApiCall(orgBranchId.toString(), null, null, null, "1");
  //   }
  // }, [orgBranchId]);

  // Initial load effect - ensures API is called when component mounts or orgBranchId changes
  useEffect(() => {
    if (orgBranchId) {
      GetPendingListApiCall(orgBranchId.toString(), null, null, null, "1");
    }
  }, [orgBranchId]);

  return (
    <CollectionpendingListComponent
      form={form}
      onSubmit={onSubmit}
      apprvPaymentApiCall={apprvPaymentApiCall}
      deleteCollectionApiCall={deleteCollectionApiCall}
      showSuccessMessage={showSuccessMessage}
      openSuccessMessage={openSuccessMessage}
      setOpenSuccessMessage={setOpenSuccessMessage}
      loading={loading}
    />
  );
};

export default CollectionpendingListContainer;
