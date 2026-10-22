"use client";

import SavingsAcListComponent from "@/src/components/depositServices/savingsAcList";
import { useSavingsAcListHook } from "./Hooks";

const SavingsAcListContainer = () => {
  const { deleteSavingsAccountApiCall } = useSavingsAcListHook();

  return (
    <SavingsAcListComponent
      deleteSavingsAccountApiCall={deleteSavingsAccountApiCall}
    />
  );
};

export default SavingsAcListContainer;
