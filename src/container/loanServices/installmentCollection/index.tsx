"use client";

import InstallmentCollectionComponent from "@/src/components/loanServices/installmentCollection";
import { useInstallmentCollectionHook } from "./Hooks";

const InstallmentCollectionContainer = () => {
  const {
    form,
    onSubmit,
    resetForm,
    loading,
    searchLoading,
    demandDetails,
    isGroup,
    groupMembers,
    handleSearchAccount,
    handleSelectAccount,
    handleSelectGroup,
    handleSelectGroupMember,
    orgBranchId,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
    showTransNo,
    showSbAccount,
    sbAccount,
    sbLoading,
    memberSbAccounts,
    memberSbLoading,
  } = useInstallmentCollectionHook();

  return (
    <InstallmentCollectionComponent
      form={form}
      onSubmit={onSubmit}
      resetForm={resetForm}
      loading={loading}
      searchLoading={searchLoading}
      demandDetails={demandDetails}
      isGroup={isGroup}
      groupMembers={groupMembers}
      onSearch={handleSearchAccount}
      onSelectAccount={handleSelectAccount}
      onSelectGroup={handleSelectGroup}
      onSelectGroupMember={handleSelectGroupMember}
      branchId={orgBranchId}
      openSuccessMessage={openSuccessMessage}
      setOpenSuccessMessage={setOpenSuccessMessage}
      successMessage={successMessage}
      showTransNo={showTransNo}
      showSbAccount={showSbAccount}
      sbAccount={sbAccount}
      sbLoading={sbLoading}
      memberSbAccounts={memberSbAccounts}
      memberSbLoading={memberSbLoading}
    />
  );
};

export default InstallmentCollectionContainer;
