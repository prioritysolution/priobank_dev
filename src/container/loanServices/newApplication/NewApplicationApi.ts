import { doGetApiCall, doPostApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";
import { cachedGet } from "@/src/utils/cachedGet";
import {
  fetchNomRelationCached,
  fetchProdLoanCached,
} from "@/src/utils/productCache";

export const getProdLoanApi = async () => {
  return await fetchProdLoanCached();
};

export const getLoanPurposeApi = async () => {
  return await cachedGet(endPoints.getLoanPurpose);
};

export const getRepayModeApi = async () => {
  return await cachedGet(endPoints.getRepayMode);
};

export const getLoanReceiptModeApi = async () => {
  return await cachedGet(endPoints.getLoanTransMode);
};

export const getLoanNomRelationApi = async () => {
  return await fetchNomRelationCached();
};

export const getLoanBankDetailsApi = async (ifsc: string) => {
  return await doGetApiCall({ url: endPoints.getBankDetails(ifsc) });
};

export const getLoanMemberInfoApi = async (memno: string) => {
  return await doGetApiCall({ url: endPoints.getMemberInfo(memno) });
};

export const addLoanApplicationApi = async (body: any) => {
  return await doPostApiCall({
    url: endPoints.addLoanApplication,
    bodyData: body,
  });
};
