import { doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getDashboardItemApi = async (branchid: string, date: string) => {
  let data = {
    url: endPoints.getDashboardItem(branchid, date),
  };
  const res = await doGetApiCall(data);
  return res;
};
