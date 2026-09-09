"use client";

import OpenSavingsAcComponent from "@/src/components/depositServices/openSavingsAc";
import { useOpenSavingsAcHook } from "./Hooks";
import { useEffect } from "react";

const OpenSavingsAcContainer = () => {
  const {
    form,
    onSubmit,
    resetForm,
    loadDropdownData,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
  } = useOpenSavingsAcHook();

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
    />
  );
};

export default OpenSavingsAcContainer;
