import { doGetApiCall, doPostApiCall, doPutApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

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

export const getOperateBranchApi = async (branchid: string) => {
  let data = {
    url: endPoints.getOperateBranch(branchid),
  };
  const res = await doGetApiCall(data);
  return res;
};

export const collectionRegisterApi = async (
  frm_date: string,
  to_date: string,
  pol_type: string,
  pol_plan: string,
  branch_id: string,
) => {
  let data = {
    url: endPoints.collectionRegister(
      frm_date,
      to_date,
      pol_type,
      pol_plan,
      branch_id,
    ),
  };
  const res = await doGetApiCall(data);
  return res;
};
