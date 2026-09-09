"use client";

import AccountStatementComponent from "@/src/components/depositServices/accountStatement";
import { useAccountStatementHook } from "./Hooks";

const AccountStatementContainer = () => {
  const { form, resetForm, fetchStatement, handleSelectAccount } =
    useAccountStatementHook();

  return (
    <AccountStatementComponent
      form={form}
      resetForm={resetForm}
      fetchStatement={fetchStatement}
      onSelectAccount={handleSelectAccount}
    />
  );
};

export default AccountStatementContainer;
