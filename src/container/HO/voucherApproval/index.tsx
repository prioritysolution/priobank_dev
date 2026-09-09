"use client";

import { useCallback, useEffect } from "react";
import { useVoucherApproval } from "./Hooks";
import VoucherApprovalComponent from "@/src/components/HO/voucherApproval";

const VoucherApprovalContainer = () => {
  const {
    orgBranchId,
    form,
    onSubmit,
    handelapprvRejectOtherVouchApi,
    getHoOtherPendingListApiCall,
    getOperateBranchApiCall,
    openSuccessMessage,
    setOpenSuccessMessage,
    showSuccessMessage,
  } = useVoucherApproval();

  const fetchPendingMembers = useCallback(() => {
    getHoOtherPendingListApiCall(
      null,
      null,
      orgBranchId?.toString() || "",
      "1",
    );
  }, [getHoOtherPendingListApiCall]);

  useEffect(() => {
    fetchPendingMembers();
  }, []);

  useEffect(() => {
    if (orgBranchId) {
      getOperateBranchApiCall(orgBranchId.toString());
    }
  }, [orgBranchId]);

  return (
    <VoucherApprovalComponent
      form={form}
      onSubmit={onSubmit}
      handelapprvRejectOtherVouchApi={handelapprvRejectOtherVouchApi}
      openSuccessMessage={openSuccessMessage}
      setOpenSuccessMessage={setOpenSuccessMessage}
      showSuccessMessage={showSuccessMessage}
    />
  );
};

export default VoucherApprovalContainer;
