"use client";

import AccountStatementComponent from "@/src/components/loanServices/accountStatement";
import { useAccountStatementHook } from "./Hooks";

const AccountStatementContainer = () => {
  const {
    form,
    resetForm,
    fetchStatement,
    handleSelectAccount,
    searchTransAccounts,
    accountListLoading,
    loading,
  } = useAccountStatementHook();

  return (
    <AccountStatementComponent
      form={form}
      resetForm={resetForm}
      fetchStatement={fetchStatement}
      onSelectAccount={handleSelectAccount}
      onSearchAccounts={searchTransAccounts}
      accountListLoading={accountListLoading}
      loading={loading}
    />
  );
};

export default AccountStatementContainer;
