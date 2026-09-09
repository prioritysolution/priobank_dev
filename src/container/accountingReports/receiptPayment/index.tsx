"use client";

import { useEffect, useRef } from "react";
import { useReceiptPayment } from "./Hooks";
import AccountingReportsComponent from "@/src/components/accountingReports/receiptPayment";
import { setReceiptPayment } from "./ReceiptPaymentReducer";

const AccountingReportsContainer = () => {
  const {
    form,
    onSubmit,
    receiptPaymentApiCall,
    getOperateBranchApiCall,
    orgBranchId,
    dispatch,
  } = useReceiptPayment();

  const isInitialLoad = useRef(true);

  useEffect(() => {
    // Clear receipt payment data only on initial page load
    if (isInitialLoad.current) {
      dispatch(setReceiptPayment([]));
      isInitialLoad.current = false;
    }

    if (orgBranchId) {
      getOperateBranchApiCall(orgBranchId.toString());
    }
  }, [orgBranchId, dispatch, getOperateBranchApiCall]);

  return <AccountingReportsComponent form={form} onSubmit={onSubmit} />;
};

export default AccountingReportsContainer;
