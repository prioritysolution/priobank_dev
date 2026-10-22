import {
  doDeleteApiCall,
  doGetApiCall,
  doPutApiCall,
} from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getCollectorPendingListApi = async (
  pageno: string,
  branchid: string,
  search: string,
  fromdate: string,
  todate: string,
) => {
  let data = {
    url: endPoints.getCollectorPendingList(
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

export const updateCollectorProfileApi = async (body: any) => {
  let data = {
    url: endPoints.updateCollectorProfile,
    bodyData: body,
  };
  const res = await doPutApiCall(data);
  return res;
};

export const getRankApi = async () => {
  let data = {
    url: endPoints.getRank,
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
