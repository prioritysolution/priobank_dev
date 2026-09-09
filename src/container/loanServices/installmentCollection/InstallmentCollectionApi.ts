import { doGetApiCall, doPostApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getLoanTransModeApi = async () => {
  return await doGetApiCall({ url: endPoints.getLoanTransMode });
};

export const getDisbursedLoanListApi = async (params?: {
  appl_no?: string;
  branch_id?: string | number;
}) => {
  return await doGetApiCall({
    url: endPoints.getDisbursedLoanList(params),
  });
};

export const getLoanAcDemandApi = async (account_no: string, as_on_date: string) => {
  return await doGetApiCall({
    url: endPoints.getLoanAcDemand(account_no, as_on_date),
  });
};

export const postLoanInstallmentApi = async (body: any) => {
  return await doPostApiCall({
    url: endPoints.postLoanInstallment,
    bodyData: body,
  });
};