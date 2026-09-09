import { doGetApiCall, doPostApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getLoginFinYearAPI = async () => {
  let data = {
    url: endPoints.getLoginFinYear,
  };
  const res = await doGetApiCall(data);
  return res;
};

export const getActiveBranchAPI = async () => {
  let data = {
    url: endPoints.activeBranch,
  };
  const res = await doGetApiCall(data);
  return res;
};

export const loginAPI = async (body: any) => {
  let data = {
    url: endPoints.login,
    bodyData: body,
  };
  const res = await doPostApiCall(data);
  return res;
};
