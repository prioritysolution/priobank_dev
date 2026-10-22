"use client";

import NewApplicationComponent from "@/src/components/loanServices/newApplication";
import { useNewApplicationHook } from "./Hooks";

const NewApplicationContainer = () => {
  const {
    form,
    onSubmit,
    resetForm,
    loading,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
    groupMembers,
    memberAmountErrors,
    handleMemberAmountChange,
    handleSelectGroup,
    chargeSummary,
  } = useNewApplicationHook();

  return (
    <NewApplicationComponent
      form={form}
      onSubmit={onSubmit}
      resetForm={resetForm}
      loading={loading}
      openSuccessMessage={openSuccessMessage}
      setOpenSuccessMessage={setOpenSuccessMessage}
      successMessage={successMessage}
      groupMembers={groupMembers}
      memberAmountErrors={memberAmountErrors}
      onMemberAmountChange={handleMemberAmountChange}
      onSelectGroup={handleSelectGroup}
      chargeSummary={chargeSummary}
    />
  );
};

export default NewApplicationContainer;
