import {
  doDeleteApiCall,
  doPostApiCall,
  doPutApiCall,
} from "@/src/utils/apiConfig";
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

const DURA_UNIT_OPT_GRP_ID = 21;
const CHARGE_TYPE_OPT_GRP_ID = 27;

export const getDuraUnitApi = async () => {
  return await cachedGet(endPoints.getApplOptions(DURA_UNIT_OPT_GRP_ID));
};

export const getChargeTypeApi = async () => {
  return await cachedGet(endPoints.getApplOptions(CHARGE_TYPE_OPT_GRP_ID));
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

export const deleteLoanSchemeApi = async (productId: string | number) => {
  let data = { url: endPoints.deleteProdLoan(productId) };
  const res = await doDeleteApiCall(data);
  if (res?.status === 200) clearProdLoanCache();
  return res;
};
