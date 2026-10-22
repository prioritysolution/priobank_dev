import {
  doDeleteApiCall,
  doGetApiCall,
  doPostApiCall,
  doPutApiCall,
} from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getAgentPayoutListApi = async (
  branchid: string,
  search: string,
  pageNo: string,
  forMonth?: string,
  forYear?: string,
) => {
  let data = {
    url: endPoints.getAgentPayoutList(branchid, search, pageNo, forMonth, forYear),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const getPayoutYearsApi = async () => {
  let data = {
    url: endPoints.getPayoutYears,
  };
  const res = await doGetApiCall(data);
  return res;
};

export const getPayoutDetailsApi = async (
  assoc_id: string,
  month: string,
  year: string,
) => {
  let data = {
    url: endPoints.getPayoutDetails(assoc_id, month, year),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const postAgentPayoutApi = async (userData: any) => {
  let data = {
    url: endPoints.postAgentPayout,
    bodyData: userData,
  };
  const res = await doPostApiCall(data);
  return res;
};

export const deleteAgentPayoutApi = async (payId: string | number) => {
  let data = { url: endPoints.deleteAgentPayout(payId) };
  const res = await doDeleteApiCall(data);
  return res;
};

export const getOperateBranchApi = async (branchid: string) => {
  let data = {
    url: endPoints.getOperateBranch(branchid),
  };
  const res = await doGetApiCall(data);
  return res;
};
