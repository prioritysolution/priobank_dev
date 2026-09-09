import { fetchProdDepositCached } from "@/src/utils/productCache";
import { doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";
import { cachedGet } from "@/src/utils/cachedGet";

export const getDepositReportsProdApi = async () => {
  return await fetchProdDepositCached();
};

export const getDepositReportsBranchApi = async (branchId: string) => {
  return await doGetApiCall({
    url: endPoints.getOperateBranch(branchId),
  });
};

export const getSavingsReportTypeApi = async () => {
  return await cachedGet(endPoints.getSavingsReportType);
};

export const getSavingsReportApi = async (params: {
  opt_code: string;
  product_id: string;
  from_date: string;
  to_date: string;
  branch_id: string;
}) => {
  return await doGetApiCall({
    url: endPoints.getSavingsReport(
      params.opt_code,
      params.product_id,
      params.from_date,
      params.to_date,
      params.branch_id,
    ),
  });
};
