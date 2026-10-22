import {
  doDeleteApiCall,
  doGetApiCall,
  doPostApiCall,
} from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getPayTypeApi = async () => {
  let data = {
    url: endPoints.getPayType,
  };
  const res = await doGetApiCall(data);
  return res;
};

export const GetPendingListApi = async (
  branchid: string,
  type: string,
  fromdate: string,
  todate: string,
  pageno: string,
) => {
  let data = {
    url: endPoints.GetPendingList(branchid, type, fromdate, todate, pageno),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const apprvPaymentApi = async (body: any) => {
  let data = {
    url: endPoints.apprvPayment,
    bodyData: body,
  };
  const res = await doPostApiCall(data);
  return res;
};

export const getOperateBranchApi = async (branchid: string) => {
  let data = {
    url: endPoints.getOperateBranch(branchid),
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
