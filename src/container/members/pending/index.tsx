"use client";
import MembersPendingComponent from "@/src/components/members/pending";
import { usePendingHooks } from "./Hooks";
import { useEffect, useCallback, useRef } from "react";
import { useAddNew } from "../addNew/Hooks";
import { format } from "date-fns";

const MembersPendingContainer = () => {
  const {
    form,
    onSubmit,
    getMembersPendingListApiCall,
    updateMemberProfileApiCall,
    deleteMemberApiCall,
    orgBranchId,
    approveRejectApiCall,
    showSuccessMessage,
    openSuccessMessage,
    setOpenSuccessMessage,
    loading,
    loadingUpdate,
  } = usePendingHooks();

  const { getOperateBranchApiCALL, getnomRelationApiCALL } = useAddNew();

  // const { formDate, toDate, branchId, search } = form.watch();
  const branchDataFetchedRef = useRef(false);

  console.log("orgBranchId in=", orgBranchId);

  // Create a stable callback for the API call
  const fetchPendingMembers = useCallback(() => {
    getMembersPendingListApiCall(
      "1",
      orgBranchId?.toString() || "",
      null,
      null,
      null,
    );
  }, [getMembersPendingListApiCall, orgBranchId]);

  useEffect(() => {
    getnomRelationApiCALL();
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
    <MembersPendingComponent
      form={form}
      onSubmit={onSubmit}
      updateMemberProfileApiCall={updateMemberProfileApiCall}
      deleteMemberApiCall={deleteMemberApiCall}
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

export default MembersPendingContainer;
