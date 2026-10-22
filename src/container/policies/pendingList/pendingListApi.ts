import {
  doDeleteApiCall,
  doGetApiCall,
  doPostApiCall,
  doPutApiCall,
} from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getOperateBranchApi = async (branchid: string) => {
  let data = {
    url: endPoints.getOperateBranch(branchid),
  };
  const res = await doGetApiCall(data);

  return res;
};

export const getPolicyTypeApi = async () => {
  let data = {
    url: endPoints.getPolicyType,
  };
  const res = await doGetApiCall(data);

  return res;
};

export const policyPlanApi = async (poltype: string) => {
  let data = {
    url: endPoints.policyPlan(poltype),
  };
  const res = await doGetApiCall(data);

  return res;
};

export const getPendingListApi = async (
  branchid: string,
  search: string,
  fromdate: string,
  todate: string,
  type: string,
  plan: string,
  pageno: string,
) => {
  let data = {
    url: endPoints.getPendingList(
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

export const approveRejectPolicyApi = async (data: {
  policyId: number;
  operationMode: "Approved" | "Rejected";
  remarks?: string;
}) => {
  let requestData = {
    url: endPoints.approveRejectPolicy(
      data.policyId.toString(),
      data.operationMode,
      data.remarks,
    ),
    method: "POST",
    data: {
      policy_id: data.policyId,
      operation_mode: data.operationMode,
      remarks: data.remarks,
    },
  };
  // Note: You'll need to add the doPostApiCall function or use the appropriate API method
  // For now, assuming there's a doPostApiCall or similar function
  const res = await doPostApiCall(requestData);
  return res;
};

export const updatePolicyApi = async (data: any) => {
  let requestData = {
    url: endPoints.updatePolicy,
    bodyData: data,
  };
  const res = await doPutApiCall(requestData);
  return res;
};

export const deletePolicyApi = async (polId: string | number) => {
  let data = {
    url: endPoints.deletePolicy(polId),
  };
  const res = await doDeleteApiCall(data);
  return res;
};
