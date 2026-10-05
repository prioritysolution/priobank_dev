"use client";

import DisbursementComponent from "@/src/components/loanServices/loanDisbursement";
import { useDisbursementHook } from "./Hooks";

const DisbursementContainer = () => {
  const {
    form,
    onSubmit,
    resetForm,
    loading,
    searchLoading,
    applicationDetails,
    paymentModeLocked,
    chargeSummary,
    isGroup,
    groupMembers,
    handleSearchApplication,
    handleSelectApplication,
    handleSelectGroup,
    handleSelectGroupMember,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
  } = useDisbursementHook();

  return (
    <DisbursementComponent
      form={form}
      onSubmit={onSubmit}
      resetForm={resetForm}
      loading={loading}
      searchLoading={searchLoading}
      applicationDetails={applicationDetails}
      paymentModeLocked={paymentModeLocked}
      chargeSummary={chargeSummary}
      isGroup={isGroup}
      groupMembers={groupMembers}
      onSearch={handleSearchApplication}
      onSelectApplication={handleSelectApplication}
      onSelectGroup={handleSelectGroup}
      onSelectGroupMember={handleSelectGroupMember}
      openSuccessMessage={openSuccessMessage}
      setOpenSuccessMessage={setOpenSuccessMessage}
      successMessage={successMessage}
    />
  );
};

export default DisbursementContainer;
