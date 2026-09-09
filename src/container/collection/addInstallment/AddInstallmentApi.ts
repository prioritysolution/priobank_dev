import { doGetApiCall, doPostApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getActivePolListApi = async (
  branch_id: string,
  search: string,
  from_date: string,
  to_date: string,
  type: string,
  plan: string,
  page_no: string,
) => {
  let data = {
    url: endPoints.getActivePolList(
      branch_id,
      search,
      from_date,
      to_date,
      type,
      plan,
      page_no,
    ),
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

export const getOperateBranchApi = async (branch_id: string) => {
  let data = {
    url: endPoints.getOperateBranch(branch_id),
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

export const getInstallmentDataApi = async (pol_no: string) => {
  let data = {
    url: endPoints.getInstallmentData(pol_no),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const postPolicyRenewalApi = async (data: any) => {
  let postData = {
    url: endPoints.postPolicyRenewal,
    bodyData: data,
  };
  const res = await doPostApiCall(postData);
  return res;
};

export const getDueInstListApi = async (pol_id: string) => {
  let data = {
    url: endPoints.getDueInstList(pol_id),
  };
  const res = await doGetApiCall(data);
  return res;
};
