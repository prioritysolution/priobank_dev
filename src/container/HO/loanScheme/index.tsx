"use client";

import LoanSchemeComponent from "@/src/components/HO/loanScheme";
import { useLoanSchemeHook } from "./Hooks";

const LoanSchemeContainer = () => {
  const { form, handleAddScheme, handleUpdateScheme } = useLoanSchemeHook();

  return (
    <LoanSchemeComponent
      form={form}
      onSubmitAdd={handleAddScheme}
      onSubmitUpdate={handleUpdateScheme}
    />
  );
};

export default LoanSchemeContainer;
