import {
  doDeleteApiCall,
  doGetApiCall,
  doPostApiCall,
  doPutApiCall,
} from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getAllUserListApi = async (
  branchid: string,
  pageNo: string,
  name: string,
) => {
  let data = {
    url: endPoints.getAllUserList(branchid, pageNo, name),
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

export const getBranchEmployeeApi = async (branchid: string) => {
  let data = {
    url: endPoints.getBranchEmployee(branchid),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const getUserGroupApi = async () => {
  let data = {
    url: endPoints.getUserGroup(),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const addUserApi = async (userData: any) => {
  let data = {
    url: endPoints.addUser,
    bodyData: userData,
  };
  const res = await doPostApiCall(data);
  return res;
};

export const updateUserApi = async (userData: any) => {
  let data = {
    url: endPoints.updateUser,
    bodyData: userData,
  };
  const res = await doPutApiCall(data);
  return res;
};

export const deleteUserApi = async (userId: string | number) => {
  let data = {
    url: endPoints.deleteUser(userId),
  };
  const res = await doDeleteApiCall(data);
  return res;
};