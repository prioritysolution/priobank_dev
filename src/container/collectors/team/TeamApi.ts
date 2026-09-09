import { endPoints } from "@/src/utils/endPoints";
import { doGetApiCall } from "@/src/utils/apiConfig";

export const getDownLineChainApi = async (agentCode: string) => {
  let data = {
    url: endPoints.getDownLineChain(agentCode),
  };
  const res = await doGetApiCall(data);
  return res;
};
