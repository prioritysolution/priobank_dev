import { doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const receiptPaymentApi = async (branch_id: string, date: string) => {
  let data = {
    url: endPoints.receiptPayment(branch_id, date),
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
