import { doPostApiCall, doPutApiCall } from "@/src/utils/apiConfig";
import { cachedGet } from "@/src/utils/cachedGet";
import { endPoints } from "@/src/utils/endPoints";
import {
  clearProdLoanCache,
  fetchProdLoanCached,
} from "@/src/utils/productCache";

export const getLoanSchemeListApi = async () => {
  return await fetchProdLoanCached();
};

export const getLoanTypeApi = async () => {
  return await cachedGet(endPoints.getLoanType);
};

export const addLoanSchemeApi = async (body: any) => {
  const res = await doPostApiCall({
    url: endPoints.addProdLoan,
    bodyData: body,
  });
  if (res?.status === 200) clearProdLoanCache();
  return res;
};

export const updateLoanSchemeApi = async (body: any) => {
  const res = await doPutApiCall({
    url: endPoints.updateProdLoan,
    bodyData: body,
  });
  if (res?.status === 200) clearProdLoanCache();
  return res;
};
