"use client";

import { useDepositeSchemeHook } from "./Hooks";
import DepositeSchemeComponent from "@/src/components/HO/depositeScheme";

const DepositeSchemeContainer = () => {
  const { form, handleAddScheme, handleUpdateScheme, deleteSchemeApiCall } =
    useDepositeSchemeHook();

  return (
    <DepositeSchemeComponent
      form={form}
      onSubmitAdd={handleAddScheme}
      onSubmitUpdate={handleUpdateScheme}
      deleteSchemeApiCall={deleteSchemeApiCall}
    />
  );
};

export default DepositeSchemeContainer;
