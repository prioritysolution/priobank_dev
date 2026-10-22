import {
  doDeleteApiCall,
  doGetApiCall,
  doPostApiCall,
} from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getLoanApplDetailsApi = async (appl_no?: string) => {
  return await doGetApiCall({
    url: endPoints.getLoanApplDetails(appl_no),
  });
};

export const getMemberInfoApi = async (memno: string) => {
  return await doGetApiCall({
    url: endPoints.getMemberInfo(memno),
  });
};

export const getLoanGroupApi = async (group_id?: string | number) => {
  return await doGetApiCall({
    url: endPoints.getLoanGroup(group_id),
  });
};

export const formLoanGroupApi = async (body: any) => {
  return await doPostApiCall({
    url: endPoints.formLoanGroup,
    bodyData: body,
  });
};

export const deleteLoanGroupApi = async (group_id: string | number) => {
  let data = { url: endPoints.deleteLoanGroup(group_id) };
  const res = await doDeleteApiCall(data);
  return res;
};
