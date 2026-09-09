import { doGetApiCall, doPostApiCall, doPutApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getInstdueMemberApi = async (pol_no: string) => {
  let data = {
    url: endPoints.getInstdueMember(pol_no),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const getInstDueListApi = async (pol_id: string) => {
  let data = {
    url: endPoints.getInstDueList(pol_id),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const getInstPaidListApi = async (pol_id: string) => {
  let data = {
    url: endPoints.getInstPaidList(pol_id),
  };
  const res = await doGetApiCall(data);
  return res;
};
