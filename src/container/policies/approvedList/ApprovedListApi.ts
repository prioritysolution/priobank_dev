import { doDeleteApiCall, doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getActivepolTypeApi = async () => {
  let data = {
    url: endPoints.getActivepolType,
  };
  const res = await doGetApiCall(data);
  return res;
};

export const getActivePolListApi = async (
  branchid: string,
  search: string,
  fromdate: string,
  todate: string,
  type: string,
  plan: string,
  pageno: string,
) => {
  let data = {
    url: endPoints.getActivePolList(
      branchid,
      search,
      fromdate,
      todate,
      type,
      plan,
      pageno,
    ),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const genPolicyReceiptApi = async (recid: string) => {
  let data = {
    url: endPoints.genPolicyReceipt(recid),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const deletePolicyApi = async (polId: string | number) => {
  let data = {
    url: endPoints.deletePolicy(polId),
  };
  const res = await doDeleteApiCall(data);
  return res;
};
