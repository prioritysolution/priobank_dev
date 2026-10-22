import { doDeleteApiCall, doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getApprvMemListApi = async (
  pageno: string,
  branchid: string,
  search: string,
  fromdate: string,
  todate: string,
) => {
  let data = {
    url: endPoints.getCollectorApprovedList(
      pageno,
      branchid,
      search,
      fromdate,
      todate,
    ),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const genCollectReceiptApi = async (memid: string) => {
  let data = {
    url: endPoints.genCollectReceipt(memid),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const deleteCollectorApi = async (collId: string | number) => {
  let data = {
    url: endPoints.deleteCollector(collId),
  };
  const res = await doDeleteApiCall(data);
  return res;
};
