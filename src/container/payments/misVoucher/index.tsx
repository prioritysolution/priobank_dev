"use client";

import { useEffect } from "react";
import { useMisVoucherHook } from "./Hooks";
import MisVoucherComponent from "@/src/components/payments/misVoucher";

const MisVoucherContainer = () => {
  const {
    form,
    onSubmit,
    orgBranchId,
    getMisPayListApiCall,
    getOperateBranchApiCall,
    handlePayoutMIS,
  } = useMisVoucherHook();

  useEffect(() => {
    if (orgBranchId) {
      getOperateBranchApiCall(orgBranchId.toString());
    }
  }, [orgBranchId]);

  return (
    <MisVoucherComponent
      form={form}
      onSubmit={onSubmit}
      handlePayoutMIS={handlePayoutMIS}
    />
  );
};

export default MisVoucherContainer;
