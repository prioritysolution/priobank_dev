import { doGetApiCall, doPostApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";
import { fetchNomRelationCached } from "@/src/utils/productCache";

export const getMemberInfoApi = async (memno: string) => {
  let data = {
    url: endPoints.getMemberInfo(memno),
  };
  const res = await doGetApiCall(data);

  return res;
};

export const getPolicyTypeApi = async () => {
  let data = {
    url: endPoints.getPolicyType,
  };
  const res = await doGetApiCall(data);

  return res;
};

export const policyPlanApi = async (poltype: string) => {
  let data = {
    url: endPoints.policyPlan(poltype),
  };
  const res = await doGetApiCall(data);

  return res;
};

export const calMaturityApi = async (
  poltype: string,
  amount: string,
  roi: string,
  duration: string,
) => {
  let data = {
    url: endPoints.calMaturity(poltype, amount, roi, duration),
  };
  const res = await doGetApiCall(data);

  return res;
};

export const getnomRelationApi = async () => {
  return await fetchNomRelationCached();
};

export const getOperateBranchApi = async (branchid: string) => {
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

export const addNewPolicyApi = async (body: any) => {
  let data = {
    url: endPoints.addNewPolicy(),
    bodyData: body,
  };
  const res = await doPostApiCall(data);

  return res;
};

export const checkAmountApi = async (plan_id: string, amount: string) => {
  let data = {
    url: endPoints.checkAmount(plan_id, amount),
  };
  const res = await doGetApiCall(data);

  return res;
};
