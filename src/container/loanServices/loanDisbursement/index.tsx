"use client";

import { useWatch } from "react-hook-form";
import DisbursementComponent from "@/src/components/loanServices/loanDisbursement";
import { useDisbursementHook } from "./Hooks";
import { useBulkDisbursementHook } from "./BulkHooks";

const DisbursementContainer = () => {
  const {
    form,
    onSubmit,
    resetForm,
    loading,
    searchLoading,
    applicationDetails,
    paymentModes,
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
    setSuccessMessage,
    orgBranchId,
    disburseMode,
    handleDisburseModeChange,
    reloadGroupMembers,
  } = useDisbursementHook();

  const groupId = String(
    useWatch({ control: form.control, name: "group_id" }) || "",
  );

  const bulk = useBulkDisbursementHook({
    isGroup,
    groupId,
    groupMembers,
    paymentModes,
    orgBranchId,
    disburseMode,
    onCompleted: reloadGroupMembers,
    setSuccessMessage,
    setOpenSuccessMessage,
  });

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
      disburseMode={disburseMode}
      onDisburseModeChange={handleDisburseModeChange}
      bulk={bulk}
    />
  );
};

export default DisbursementContainer;
