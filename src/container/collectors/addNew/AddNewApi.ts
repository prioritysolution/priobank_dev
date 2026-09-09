import { doGetApiCall, doPostApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";
import { ApiResponse } from "@/src/container/ApiTypes";
import { fetchNomRelationCached } from "@/src/utils/productCache";

export const addCollector = async (body: any) => {
  let data = {
    url: endPoints.addCollector,
    bodyData: body,
  };
  const res = await doPostApiCall(data);
  return res;
};

export const getOperateBranchApi = async (
  branchid: string,
): Promise<ApiResponse> => {
  let data = {
    url: endPoints.getOperateBranch(branchid),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const getAgentNameApi = async (agentcode: string, branchid: string) => {
  let data = {
    url: endPoints.getAgentName(agentcode, branchid),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const getStateListApi = async () => {
  let data = {
    url: endPoints.getStateList,
  };
  console.log("getStateListApi URL:", data.url);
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

export const getBankDetailsApi = async (ifsc: string) => {
  let data = {
    url: endPoints.getBankDetails(ifsc),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const getChargeDetailsApi = async (typeid: string) => {
  let data = {
    url: endPoints.getChargeDetails(typeid),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const getRankApi = async (agent_id: string) => {
  let data = {
    url: endPoints.getCollwiseRank(agent_id),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const getnomRelationApi = async () => {
  return await fetchNomRelationCached();
};

export const getCollectorChainApi = async (agent_code: string) => {
  let data = {
    url: endPoints.getCollectorChain(agent_code),
  };
  const res = await doGetApiCall(data);
  return res;
};
