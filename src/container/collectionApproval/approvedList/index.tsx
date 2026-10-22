"use client";

import React, { useEffect } from "react";
import { useCollectionapprovedList } from "./Hooks";
import CollectionApprovedListComponent from "@/src/components/collectionApproval/approvedList";

const CollectionApprovedListContainer = () => {
  const {
    orgBranchId,
    form,
    getPayTypeApiCall,
    getApproveListApiCall,
    getOperateBranchApiCall,
    onSubmit,
    loading,
    getApprvReceiptApiCall,
    deleteCollectionApiCall,
    previewReceiptOpen,
    setPreviewReceiptOpen,
  } = useCollectionapprovedList();

  useEffect(() => {
    getPayTypeApiCall();
  }, []);

  useEffect(() => {
    if (orgBranchId) {
      getOperateBranchApiCall(orgBranchId.toString());
    }
  }, [orgBranchId]);

  useEffect(() => {
    if (orgBranchId) {
      getApproveListApiCall(orgBranchId.toString(), null, null, null, "1");
    }
  }, [orgBranchId]);

  return (
    <CollectionApprovedListComponent
      form={form}
      onSubmit={onSubmit}
      loading={loading}
      getApprvReceiptApiCall={getApprvReceiptApiCall}
      deleteCollectionApiCall={deleteCollectionApiCall}
      previewReceiptOpen={previewReceiptOpen}
      setPreviewReceiptOpen={setPreviewReceiptOpen}
      orgBranchId={orgBranchId}
    />
  );
};

export default CollectionApprovedListContainer;
