import { doGetApiCall, doPostApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getMisPayListApi = async (
  frm_date: string,
  to_date: string,
  branch_id: string,
  page_no: string,
) => {
  let data = {
    url: endPoints.getMisPayList(frm_date, to_date, branch_id, page_no),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const getOperateBranchApi = async (branch_id: string) => {
  let data = {
    url: endPoints.getOperateBranch(branch_id),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const payoutMisApi = async (body: any) => {
  let data = {
    url: endPoints.PayoutMIS,
    bodyData: body,
  };
  const res = await doPostApiCall(data);
  return res;
};

export const getMisPayListAllApi = async (
  frm_date: string,
  to_date: string,
  branch_id: string,
  page_no: string,
) => {
  let data = {
    url: endPoints.getMisPayListAll(frm_date, to_date, branch_id, page_no),
  };
  const res = await doGetApiCall(data);
  return res;
};
