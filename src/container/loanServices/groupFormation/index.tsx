"use client";

import GroupFormationComponent from "@/src/components/loanServices/groupFormation";
import { useGroupFormationHook } from "./Hooks";

const GroupFormationContainer = () => {
  const {
    form,
    onSubmit,
    resetForm,
    loading,
    gridLoading,
    groupMembers,
    groupList,
    listLoading,
    handleAddApplicationToGrid,
    handleRemoveFromGrid,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
    viewOpen,
    viewGroup,
    viewMembers,
    viewLoading,
    openGroupView,
    closeGroupView,
    deleteLoanGroupApiCall,
  } = useGroupFormationHook();

  return (
    <GroupFormationComponent
      form={form}
      onSubmit={onSubmit}
      resetForm={resetForm}
      loading={loading}
      gridLoading={gridLoading}
      groupMembers={groupMembers}
      groupList={groupList}
      listLoading={listLoading}
      onAddMember={handleAddApplicationToGrid}
      onRemoveMember={handleRemoveFromGrid}
      openSuccessMessage={openSuccessMessage}
      setOpenSuccessMessage={setOpenSuccessMessage}
      successMessage={successMessage}
      viewOpen={viewOpen}
      viewGroup={viewGroup}
      viewMembers={viewMembers}
      viewLoading={viewLoading}
      onViewGroup={openGroupView}
      onCloseView={closeGroupView}
      deleteLoanGroupApiCall={deleteLoanGroupApiCall}
    />
  );
};

export default GroupFormationContainer;
