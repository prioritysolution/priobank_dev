import { doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const searchMemberApi = async (keyword: string, page_no: string) => {
  let data = {
    url: endPoints.searchMember(keyword, page_no),
  };

  const res = doGetApiCall(data);
  return res;
};
