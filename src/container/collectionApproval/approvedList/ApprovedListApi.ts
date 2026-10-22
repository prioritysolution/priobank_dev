import { doDeleteApiCall, doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getApproveListApi = async (
  branch_id: string,
  type: string,
  from_date: string,
  to_date: string,
  page_no: string,
) => {
  let data = {
    url: endPoints.getApproveList(branch_id, type, from_date, to_date, page_no),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const getPayTypeApi = async () => {
  let data = {
    url: endPoints.getPayType,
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

export const getApprvReceiptApi = async (
  type: string,
  type_id: string,
  rec_id: string,
) => {
  let data = {
    url: endPoints.getApprvReceipt(type, type_id, rec_id),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const deleteCollectionApi = async (
  type: string,
  type_id: string,
  rec_id: string,
) => {
  let data = {
    url: endPoints.deleteCollection(type, type_id, rec_id),
  };
  const res = await doDeleteApiCall(data);
  return res;
};
