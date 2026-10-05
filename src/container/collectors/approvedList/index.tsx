"use client";
// import MembersPendingComponent from "@/components/members/pending";
import { useApprovedListHooks } from "./Hooks";
import { useEffect, useCallback, useRef } from "react";
// import { useAddNew } from "../addNew/Hooks";
import { format } from "date-fns";
// import ApprovedListComponent from "@/components/members/approvedList";
import { useAddNew } from "@/src/container/members/addNew/Hooks";
import ApprovedListComponent from "@/src/components/collectors/approvedList";

const ApprovedListContainer = () => {
  const {
    form,
    onSubmit,
    getMembersApprovedListApiCall,
    orgBranchId,
    genCollectReceiptApiCall,
    previewReceiptOpen,
    setPreviewReceiptOpen,
    updateCollectorProfileApiCall,
    loading,
    getRankApiCALL,
  } = useApprovedListHooks();

  const { getOperateBranchApiCALL } = useAddNew();

  // Use ref to track if branch data has been fetched
  const branchDataFetchedRef = useRef(false);

  useEffect(() => {
    getRankApiCALL();
  }, []);

  // const { formDate, toDate, branchId, search } = form.watch();

  // Create a stable callback for the API call
  const fetchPendingMembers = useCallback(() => {
    getMembersApprovedListApiCall(
      "1",
      orgBranchId?.toString() || "",
      null,
      null,
      null,
    );
  }, [getMembersApprovedListApiCall, orgBranchId]);

  useEffect(() => {
    // Only fetch data if orgBranchId exists and we haven't fetched it yet
    if (orgBranchId && !branchDataFetchedRef.current) {
      fetchPendingMembers();
      getOperateBranchApiCALL(orgBranchId.toString());
      branchDataFetchedRef.current = true; // Mark as fetched
    }
  }, [orgBranchId]);

  const handleCollectReceipt = (row: any) => {
    console.log("Collect receipt for member:", row);
    genCollectReceiptApiCall(row.Assoc_Id);
  };

  return (
    <ApprovedListComponent
      form={form}
      onSubmit={onSubmit}
      genCollectReceiptApiCall={handleCollectReceipt}
      previewReceiptOpen={previewReceiptOpen}
      setPreviewReceiptOpen={setPreviewReceiptOpen}
      handleUpdateCollectorProfileApiCall={updateCollectorProfileApiCall}
      loading={loading}
    />
  );
};

export default ApprovedListContainer;
