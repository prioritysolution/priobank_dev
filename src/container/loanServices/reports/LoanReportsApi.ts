import { doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";
import { cachedGet } from "@/src/utils/cachedGet";
import { fetchProdLoanCached } from "@/src/utils/productCache";

export const getLoanReportsProdApi = async () => {
  return await fetchProdLoanCached();
};

export const getLoanReportsBranchApi = async (branchId: string) => {
  return await doGetApiCall({ url: endPoints.getOperateBranch(branchId) });
};

export const getLoanReportTypeApi = async () => {
  return await cachedGet(endPoints.getLoanReportType);
};

export const getLoanReportApi = async (params: {
  opt_code: string;
  product_id: string;
  from_date: string;
  to_date: string;
  branch_id: string;
}) => {
  return await doGetApiCall({
    url: endPoints.getLoanReport(
      params.opt_code,
      params.product_id,
      params.from_date,
      params.to_date,
      params.branch_id,
    ),
  });
};
