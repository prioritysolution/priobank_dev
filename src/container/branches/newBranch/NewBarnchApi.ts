import {
  doDeleteApiCall,
  doGetApiCall,
  doPostApiCall,
  doPutApiCall,
} from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getBranchListApi = async (branchid: string) => {
  let data = {
    url: endPoints.getBranchList(branchid),
  };
  const res = await doGetApiCall(data);
  return res;
};
export const getStateListApi = async () => {
  let data = {
    url: endPoints.getStateList,
  };
  const res = await doGetApiCall(data);
  return res;
};

export const getDistListApi = async (stateid: string) => {
  let data = {
    url: endPoints.getDistList(stateid),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const addBranchApi = async (data: any) => {
  let requestData = {
    url: endPoints.addBranch,
    bodyData: data,
  };
  const res = await doPostApiCall(requestData);
  return res;
};

export const updateBranchApi = async (data: any) => {
  let requestData = {
    url: endPoints.updateBranch,
    bodyData: data,
  };
  const res = await doPutApiCall(requestData);
  return res;
};

export const deleteBranchApi = async (branchId: string | number) => {
  let data = {
    url: endPoints.deleteBranch(branchId),
  };
  const res = await doDeleteApiCall(data);
  return res;
};
