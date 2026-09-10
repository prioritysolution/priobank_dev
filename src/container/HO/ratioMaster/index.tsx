"use client";

import RatioMasterComponent from "@/src/components/HO/ratioMaster";
import { useRatioMasterHook } from "./Hooks";

const RatioMasterContainer = () => {
  const { form, handleAddRatio, handleUpdateRatio } = useRatioMasterHook();

  return (
    <RatioMasterComponent
      form={form}
      onSubmitAdd={handleAddRatio}
      onSubmitUpdate={handleUpdateRatio}
    />
  );
};

export default RatioMasterContainer;
