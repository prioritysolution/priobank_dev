import { doGetApiCall, doPostApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";
import { cachedGet } from "@/src/utils/cachedGet";

export const getLoanTransModeApi = async () => {
  return await cachedGet(endPoints.getLoanTransMode);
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

export const getMemberDepositAccountsApi = async (member_code: string) => {
  return await doGetApiCall({
    url: endPoints.getAccountLookup({ search: member_code }),
  });
};

export const getInstallmentSbAcDetailsApi = async (account_no: string) => {
  return await doGetApiCall({
    url: endPoints.getSavingsAcDetails(account_no),
  });
};

export const postLoanInstallmentApi = async (body: any) => {
  return await doPostApiCall({
    url: endPoints.postLoanInstallment,
    bodyData: body,
  });
};