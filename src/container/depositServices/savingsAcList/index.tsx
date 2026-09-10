"use client";

import SavingsAcListComponent from "@/src/components/depositServices/savingsAcList";
import { useSavingsAcListHook } from "./Hooks";

const SavingsAcListContainer = () => {
  useSavingsAcListHook();

  return <SavingsAcListComponent />;
};

export default SavingsAcListContainer;
