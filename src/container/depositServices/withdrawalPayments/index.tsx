"use client";

import WithdrawalPaymentsComponent from "@/src/components/depositServices/withdrawalPayments";
import { useWithdrawalPaymentsHook } from "./Hooks";
import { useEffect } from "react";

const WithdrawalPaymentsContainer = () => {
  const {
    form,
    onSubmit,
    resetForm,
    showAccountDetails,
    handleSelectAccount,
    loadDropdownData,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
    specimen,
    reloadSpecimen,
  } = useWithdrawalPaymentsHook();

  useEffect(() => {
    loadDropdownData();
  }, []);

  return (
    <WithdrawalPaymentsComponent
      form={form}
      onSubmit={onSubmit}
      resetForm={resetForm}
      showAccountDetails={showAccountDetails}
      onSelectAccount={handleSelectAccount}
      openSuccessMessage={openSuccessMessage}
      setOpenSuccessMessage={setOpenSuccessMessage}
      successMessage={successMessage}
      specimen={specimen}
      onRetrySpecimen={reloadSpecimen}
    />
  );
};

export default WithdrawalPaymentsContainer;
