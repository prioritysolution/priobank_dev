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
  exclude_matured: boolean = false,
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
      exclude_matured,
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

export const searchMaturityPolApi = async (
  branch_id: string,
  type: string,
  plan: string,
  search: string,
  page_no: string,
  page_size: string = "50",
) => {
  const data = {
    url: endPoints.searchMaturityPol(
      branch_id || "0",
      type || "0",
      plan || "0",
      search || "",
      page_no || "1",
      page_size,
    ),
  };
  return doGetApiCall(data);
};
