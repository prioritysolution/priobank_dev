import {
  doDeleteApiCall,
  doGetApiCall,
  doPostApiCall,
} from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getApprvMemListApi = async (
  pageno: string,
  branchid: string,
  search: string,
  fromdate: string,
  todate: string,
) => {
  let data = {
    url: endPoints.getApprvMemList(pageno, branchid, search, fromdate, todate),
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

export const memberToCollectorApi = async (body: {
  mem_id: number;
  rank_id: number;
  ref_id?: number;
  mem_fees: number;
  join_fees: number;
  paid_mode: number;
  adm_date: string;
  branch_id: number;
  ref_no?: string;
  remarks?: string;
}) => {
  const res = await doPostApiCall({
    url: endPoints.memberToCollector,
    bodyData: body,
  });
  return res;
};

export const deleteMemberApi = async (memId: string | number) => {
  let data = {
    url: endPoints.deleteMember(memId),
  };
  const res = await doDeleteApiCall(data);
  return res;
};
