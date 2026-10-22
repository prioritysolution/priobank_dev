"use client";

import { useEffect } from "react";
import { useAddEmployee } from "./Hooks";
import AddEmployeeComponent from "@/src/components/branches/addEmployee";
import { useDesignation } from "../designation/Hooks";

const AddEmployeeContainer = () => {
  const {
    form,
    handleaddEmployeeApiCall,
    handleupdateEmployeeApiCall,
    deleteEmployeeApiCall,
    employeeListApiCall,
    getOperateBranchApiCall,
    orgBranchId,
  } = useAddEmployee();

  const { getDegListApiCall } = useDesignation();

  useEffect(() => {
    if (orgBranchId) {
      employeeListApiCall(orgBranchId.toString());
      getOperateBranchApiCall(orgBranchId.toString());
    }
  }, [orgBranchId]);

  useEffect(() => {
    getDegListApiCall();
  }, []);

  return (
    <AddEmployeeComponent
      form={form}
      handleaddEmployeeApiCall={handleaddEmployeeApiCall}
      handleupdateEmployeeApiCall={handleupdateEmployeeApiCall}
      deleteEmployeeApiCall={deleteEmployeeApiCall}
    />
  );
};

export default AddEmployeeContainer;
