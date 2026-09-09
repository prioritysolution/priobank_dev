"use client";

import AddNewCollectorComponents from "@/src/components/collectors/addNew";
import { useAddNewCollector } from "./Hooks";
import { useEffect } from "react";

const AddNewCollector = () => {
  const {
    form,
    orgBranchId,
    getOperateBranchApiCALL,
    getAgentNameApiCALL,
    getStateListApiCALL,
    getDistListApiCALL,
    getBankDetailsApiCALL,
    getChargeDetailsApiCALL,
    getRankApiCALL,
    getnomRelationApiCALL,
    onSubmit,
    resetForm,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
    showEyes,
    loading,
  } = useAddNewCollector();

  const stateId = form.watch("stateId");
  const introducerCode = form.watch("introducer_code");
  const introducerId = form.watch("introducer_Id");

  useEffect(() => {
    if (orgBranchId) {
      getOperateBranchApiCALL(String(orgBranchId));
    }
    getStateListApiCALL();
    getChargeDetailsApiCALL();
    // getRankApiCALL();
    getnomRelationApiCALL();
  }, [orgBranchId]);

  useEffect(() => {
    if (introducerId) {
      getRankApiCALL(introducerId);
    }
  }, [introducerId]);

  useEffect(() => {
    if (introducerCode && orgBranchId) {
      getAgentNameApiCALL(introducerCode, orgBranchId.toString());
    }
  }, [introducerCode, orgBranchId]);

  useEffect(() => {
    if (stateId) {
      getDistListApiCALL();
    }
  }, [stateId]);

  return (
    <AddNewCollectorComponents
      form={form}
      onSubmit={onSubmit}
      resetForm={resetForm}
      openSuccessMessage={openSuccessMessage}
      setOpenSuccessMessage={setOpenSuccessMessage}
      successMessage={successMessage}
      showEyes={showEyes}
      loading={loading}
    />
  );
};

export default AddNewCollector;
