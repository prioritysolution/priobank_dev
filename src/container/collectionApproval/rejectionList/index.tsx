"use client";

import React, { useEffect } from "react";
import { useCollectionrejectionList } from "./Hooks";
import CollectionRejectionListComponent from "@/src/components/collectionApproval/rejectionList";

const CollectionRejectionListContainer = () => {
  const {
    orgBranchId,
    form,
    getPayTypeApiCall,
    getRejectListApiCall,
    getOperateBranchApiCall,
    onSubmit,
    loading,
    getApprvReceiptApiCall,
    deleteCollectionApiCall,
    previewReceiptOpen,
    setPreviewReceiptOpen,
  } = useCollectionrejectionList();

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
      getRejectListApiCall(orgBranchId.toString(), null, null, null, "1");
    }
  }, [orgBranchId]);

  return (
    <CollectionRejectionListComponent
      form={form}
      onSubmit={onSubmit}
      loading={loading}
      getApprvReceiptApiCall={getApprvReceiptApiCall}
      deleteCollectionApiCall={deleteCollectionApiCall}
      previewReceiptOpen={previewReceiptOpen}
      setPreviewReceiptOpen={setPreviewReceiptOpen}
    />
  );
};

export default CollectionRejectionListContainer;
