import { doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const searchAgentApi = async (keyword: string, page_no: string) => {
  let data = {
    url: endPoints.searchAgent(keyword, page_no),
  };

  const res = doGetApiCall(data);
  return res;
};
