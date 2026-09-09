import { endPoints } from "@/src/utils/endPoints";
import { doGetApiCall, doPostApiCall } from "@/src/utils/apiConfig";

export const getCollectorDataApi = async (collno: string, branchid: string) => {
  let data = {
    url: endPoints.getCollectorData(collno, branchid),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const getRankApi = async () => {
  let data = {
    url: endPoints.getRank,
  };
  const res = await doGetApiCall(data);
  return res;
};

export const changeCollRankApi = async (body: any) => {
  let data = {
    url: endPoints.changeCollRank,
    bodyData: body,
  };
  const res = await doPostApiCall(data);
  return res;
};
