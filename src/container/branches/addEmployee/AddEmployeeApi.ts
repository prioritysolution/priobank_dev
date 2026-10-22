import {
  doDeleteApiCall,
  doGetApiCall,
  doPostApiCall,
  doPutApiCall,
} from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const addEmployeeApi = async (data: any) => {
  let requestData = {
    url: endPoints.addEmployee,
    bodyData: data,
  };
  const res = await doPostApiCall(requestData);
  return res;
};

export const updateEmployeeApi = async (data: any) => {
  let requestData = {
    url: endPoints.updateEmployee,
    bodyData: data,
  };
  const res = await doPutApiCall(requestData);
  return res;
};

export const deleteEmployeeApi = async (empId: string | number) => {
  let data = {
    url: endPoints.deleteEmployee(empId),
  };
  const res = await doDeleteApiCall(data);
  return res;
};

export const employeeListApi = async (branchid: string) => {
  let data = {
    url: endPoints.employeeList(branchid),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const getOperateBranchApi = async (branchid: string) => {
  let data = {
    url: endPoints.getOperateBranch(branchid),
  };
  const res = await doGetApiCall(data);
  return res;
};
