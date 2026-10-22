"use client";
// import MembersPendingComponent from "@/components/members/pending";
import { useApprovedListHooks } from "./Hooks";
import { useEffect, useCallback, useRef } from "react";
import { useAddNew } from "../addNew/Hooks";
import { format } from "date-fns";
import ApprovedListComponent from "@/src/components/members/approvedList";

const ApprovedListContainer = () => {
  const {
    form,
    onSubmit,
    getMembersApprovedListApiCall,
    orgBranchId,
    genCollectReceiptApiCall,
    previewReceiptOpen,
    setPreviewReceiptOpen,
    updateMemberProfileApiCall,
    deleteMemberApiCall,
    loading,
  } = useApprovedListHooks();

  const { getOperateBranchApiCALL, getnomRelationApiCALL } = useAddNew();

  // Use ref to track if branch data has been fetched
  const branchDataFetchedRef = useRef(false);

  useEffect(() => {
    getnomRelationApiCALL();
  }, []);

  // const { formDate, toDate, branchId, search } = form.watch();

  // Create a stable callback for the API call
  const fetchApprovedMembers = useCallback(() => {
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
      fetchApprovedMembers();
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
      handleUpdateMemberProfileApiCall={updateMemberProfileApiCall}
      deleteMemberApiCall={deleteMemberApiCall}
      loading={loading}
      orgBranchId={orgBranchId}
    />
  );
};

export default ApprovedListContainer;
