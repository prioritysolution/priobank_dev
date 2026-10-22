import {
  doDeleteApiCall,
  doGetApiCall,
  doPostApiCall,
  doPutApiCall,
} from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getMembersPendingListApi = async (
  pageno: string,
  branchid: string,
  search: string,
  fromdate: string,
  todate: string,
) => {
  let data = {
    url: endPoints.getMembersPendingList(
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

export const updateMemberProfileApi = async (body: any) => {
  let data = {
    url: endPoints.updateMemberProfile,
    bodyData: body,
  };
  const res = await doPutApiCall(data);
  return res;
};

export const approveRejectApi = async (body: any) => {
  let data = {
    url: endPoints.approveReject,
    bodyData: body,
  };
  const res = await doPostApiCall(data);
  return res;
};

export const deleteMemberApi = async (memId: string | number) => {
  let data = {
    url: endPoints.deleteMember(memId),
  };
  const res = await doDeleteApiCall(data);
  return res;
};
