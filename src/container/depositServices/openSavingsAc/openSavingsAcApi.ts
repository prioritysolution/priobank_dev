import { doGetApiCall, doPostApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";
import { cachedGet } from "@/src/utils/cachedGet";
import {
  fetchNomRelationCached,
  fetchProdDepositCached,
} from "@/src/utils/productCache";

export const getProdDepositApi = async () => {
  return await fetchProdDepositCached();
};

export const getOperationModeApi = async () => {
  return await cachedGet(endPoints.getOperationMode);
};

export const getSavingsTransModeApi = async () => {
  return await cachedGet(endPoints.getSavingsTransMode);
};

export const getOpenSavingsMemberInfoApi = async (memno: string) => {
  return await doGetApiCall({
    url: endPoints.getMemberInfo(memno),
  });
};

export const getOpenSavingsNomRelationApi = async () => {
  return await fetchNomRelationCached();
};

export const openSavingsAccountApi = async (body: any) => {
  return await doPostApiCall({
    url: endPoints.openSavingsAccount,
    bodyData: body,
  });
};
