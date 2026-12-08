"use client";

import DepositReceiptsComponent from "@/src/components/depositServices/depositReceipts";
import { useDepositReceiptsHook } from "./Hooks";
import { useEffect } from "react";

const DepositReceiptsContainer = () => {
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
  } = useDepositReceiptsHook();

  useEffect(() => {
    loadDropdownData();
  }, []);

  return (
    <DepositReceiptsComponent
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

export default DepositReceiptsContainer;
