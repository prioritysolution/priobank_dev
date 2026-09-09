"use client";

import InstallmentDueComponent from "@/src/components/MIS/installmentDue";
import React, { useEffect } from "react";
import { useInstallmentDue } from "./Hooks";
import { useWatch } from "react-hook-form";

const InstallmentDueContainer = () => {
  const {
    form,
    eyeOpen,
    seteyeOpen,
    handleViewChange,
    clearInstallmentData,
  } = useInstallmentDue();

  const viewType = useWatch({
    control: form.control,
    name: "viewType",
  });
  const polId = useWatch({
    control: form.control,
    name: "polId",
  });

  // Reset eyeOpen to false when viewType or polId changes
  useEffect(() => {
    seteyeOpen(false);
  }, [viewType, polId, seteyeOpen]);

  useEffect(() => {
    if (!polId || !viewType) {
      clearInstallmentData();
      return;
    }
    if (eyeOpen) {
      handleViewChange(polId, viewType);
    } else {
      clearInstallmentData();
    }
  }, [eyeOpen]);

  return (
    <InstallmentDueComponent
      form={form}
      eyeOpen={eyeOpen}
      seteyeOpen={seteyeOpen}
    />
  );
};

export default InstallmentDueContainer;
