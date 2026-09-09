import { doGetApiCall, doPostApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getMemberRefInfoApi = async (memno: string, branchid: string) => {
  let data = {
    url: endPoints.getMemberRefInfo(memno, branchid),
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

export const changeReferanceApi = async (body: any) => {
  let data = {
    url: endPoints.changeReferance,
    bodyData: body,
  };
  const res = await doPostApiCall(data);
  return res;
};
