import { doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getActivepolTypeApi = async () => {
  const data = {
    url: endPoints.getActivepolType,
  };
  return doGetApiCall(data);
};

export const getMaturedPolListApi = async (
  branchid: string,
  search: string,
  fromdate: string,
  todate: string,
  type: string,
  plan: string,
  pageno: string,
) => {
  const data = {
    url: endPoints.getMaturedPolList(
      branchid,
      search,
      fromdate,
      todate,
      type,
      plan,
      pageno,
    ),
  };
  return doGetApiCall(data);
};

export const genPolicyReceiptApi = async (recid: string) => {
  const data = {
    url: endPoints.genPolicyReceipt(recid),
  };
  return doGetApiCall(data);
};
