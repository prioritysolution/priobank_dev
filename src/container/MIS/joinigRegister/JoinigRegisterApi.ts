import { doGetApiCall, doPostApiCall, doPutApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getAssocTypeApi = async () => {
  let data = {
    url: endPoints.getAssocType,
  };
  const res = await doGetApiCall(data);
  return res;
};

export const joinRegisterApi = async (
  frm_date: string,
  to_date: string,
  branch_id: string,
  type: string,
) => {
  let data = {
    url: endPoints.joinRegister(frm_date, to_date, branch_id, type),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const getOperateBranchApi = async (branchid: string) => {
  let data = {
    url: endPoints.getOperateBranch(branchid),
  };
  const res = await doGetApiCall(data);
  return res;
};
