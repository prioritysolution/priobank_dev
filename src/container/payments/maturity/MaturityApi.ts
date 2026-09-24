import { doGetApiCall, doPostApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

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

export const getMaturityPolDetailsApi = async (pol_no: string) => {
  const data = {
    url: endPoints.getMaturityPolDetails(pol_no),
  };
  return doGetApiCall(data);
};

export const getOperateBranchApi = async (branch_id: string) => {
  const data = {
    url: endPoints.getOperateBranch(branch_id),
  };
  return doGetApiCall(data);
};

/** Fetch member bank details when Payment Mode = Bank */
export const getMemberBankDetailsApi = async (mem_id: string) => {
  const data = {
    url: endPoints.getMemberBankDetails(mem_id),
  };
  return doGetApiCall(data);
};

/** Recalc amounts when Closing Date / ROI changes */
export const calMaturityPaymentApi = async (
  pol_id: string,
  closing_date: string,
  roi: string = "",
) => {
  const data = {
    url: endPoints.calMaturityPayment(pol_id, closing_date, roi),
  };
  return doGetApiCall(data);
};

export const postMaturityApi = async (body: any) => {
  const data = {
    url: endPoints.postMaturity,
    bodyData: body,
  };
  return doPostApiCall(data);
};
