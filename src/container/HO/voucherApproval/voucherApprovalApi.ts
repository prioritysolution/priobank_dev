import { doGetApiCall, doPostApiCall, doPutApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getHoOtherPendingListApi = async (
  frm_date: string,
  to_date: string,
  branch_id: string,
  page_no: string,
) => {
  let data = {
    url: endPoints.getHoOtherPendingList(frm_date, to_date, branch_id, page_no),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const apprvRejectOtherVouchApi = async (body: any) => {
  let data = {
    url: endPoints.apprvRejectOtherVouch,
    bodyData: body,
  };
  const res = await doPutApiCall(data);
  return res;
};

export const getOperateBranchApi = async (branchid: string) => {
  let data = {
    url: endPoints.getOperateBranch(branchid),
  };
  const res = await doGetApiCall(data);
  return res;
};
