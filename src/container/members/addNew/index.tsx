"use client";
import AddNewComponents from "@/src/components/members/addNew";
import { useAddNew } from "./Hooks";
import { useEffect } from "react";

const AddNewComponent = () => {
  const {
    formMethods,
    onSubmit,
    resetForm,
    getAgentNameApiCALL,
    getBankDetailsApiCALL,
    getChargeDetailsApiCALL,
    getDistListApiCALL,
    getOperateBranchApiCALL,
    getStateListApiCALL,
    getnomRelationApiCALL,
    orgBranchId,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
    loading,
  } = useAddNew();

  const stateId = formMethods.watch("stateId");
  const ifscCode = formMethods.watch("bank_ifsc");
  const introducerCode = formMethods.watch("introducer_code");

  console.log("introducerCode", introducerCode);

  useEffect(() => {
    if (orgBranchId) {
      getOperateBranchApiCALL(String(orgBranchId));
    }
    getStateListApiCALL();
    getChargeDetailsApiCALL();
    getnomRelationApiCALL();
  }, [orgBranchId]);

  useEffect(() => {
    if (ifscCode) {
      getBankDetailsApiCALL(ifscCode);
    }
  }, [ifscCode]);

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
    <AddNewComponents
      form={formMethods}
      onSubmit={onSubmit}
      resetForm={resetForm}
      // getBankDetailsApiCALL={getBankDetailsApiCALL}
      openSuccessMessage={openSuccessMessage}
      setOpenSuccessMessage={setOpenSuccessMessage}
      successMessage={successMessage}
      loading={loading}
    />
  );
};

export default AddNewComponent;
