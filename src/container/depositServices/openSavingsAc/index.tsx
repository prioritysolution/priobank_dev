"use client";

import OpenSavingsAcComponent from "@/src/components/depositServices/openSavingsAc";
import { useOpenSavingsAcHook } from "./Hooks";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

const OpenSavingsAcContainer = () => {
  const searchParams = useSearchParams();
  const editAccountId = searchParams.get("accountId");

  const {
    form,
    onSubmit,
    resetForm,
    loadDropdownData,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
    isEdit,
    editAccount,
    editLoading,
    editLoadError,
    partialPrefill,
    currentSpecimen,
    reloadSpecimen,
  } = useOpenSavingsAcHook(editAccountId);

  useEffect(() => {
    loadDropdownData();
  }, []);

  return (
    <OpenSavingsAcComponent
      form={form}
      onSubmit={onSubmit}
      resetForm={resetForm}
      openSuccessMessage={openSuccessMessage}
      setOpenSuccessMessage={setOpenSuccessMessage}
      successMessage={successMessage}
      isEdit={isEdit}
      editAccountNo={editAccount?.Account_No}
      editLoading={editLoading}
      editLoadError={editLoadError}
      partialPrefill={partialPrefill}
      currentSpecimen={currentSpecimen}
      onRetrySpecimen={reloadSpecimen}
    />
  );
};

export default OpenSavingsAcContainer;
