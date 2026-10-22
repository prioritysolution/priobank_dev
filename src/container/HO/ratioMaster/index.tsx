"use client";

import RatioMasterComponent from "@/src/components/HO/ratioMaster";
import { useRatioMasterHook } from "./Hooks";

const RatioMasterContainer = () => {
  const { form, handleAddRatio, handleUpdateRatio, deleteRatioApiCall } =
    useRatioMasterHook();

  return (
    <RatioMasterComponent
      form={form}
      onSubmitAdd={handleAddRatio}
      onSubmitUpdate={handleUpdateRatio}
      deleteRatioApiCall={deleteRatioApiCall}
    />
  );
};

export default RatioMasterContainer;
