"use client";

import { useEffect } from "react";
import { useNewUserHooks } from "./Hooks";
import NewUserComponent from "@/src/components/HO/newUser";

const NewUserContainer = () => {
  const {
    onSubmit,
    form,
    getOperateBranchApiCall,
    orgBranchId,
    addForm,
    onSubmitAdd,
    onSubmitUpdate,
    deleteUserApiCall,
    getBranchEmployeeApiCall,
    getUserGroupApiCall,
  } = useNewUserHooks();

  useEffect(() => {
    if (orgBranchId) {
      getOperateBranchApiCall(orgBranchId.toString());
    }
  }, [orgBranchId]);
  useEffect(() => {
    getUserGroupApiCall();
  }, []);

  const addBranchId = addForm.watch("addBranchId");

  useEffect(() => {
    if (addBranchId) {
      getBranchEmployeeApiCall(addBranchId.toString());
    }
  }, [addBranchId]);

  return (
    <NewUserComponent
      onSubmit={onSubmit}
      form={form}
      addForm={addForm}
      onSubmitAdd={onSubmitAdd}
      onSubmitUpdate={onSubmitUpdate}
      deleteUserApiCall={deleteUserApiCall}
    />
  );
};

export default NewUserContainer;
