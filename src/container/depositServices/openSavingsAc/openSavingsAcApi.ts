import {
  doGetApiCall,
  doGetBlobApiCall,
  doPostApiCall,
  doPutApiCall,
} from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";
import { cachedGet, clearCachedGet } from "@/src/utils/cachedGet";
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
  const res = await doPostApiCall({
    url: endPoints.openSavingsAccount,
    bodyData: body,
  });
  clearCachedGet(endPoints.getAccountLookup());
  return res;
};

export const uploadSavingsSpecimenApi = async (body: FormData) => {
  return await doPostApiCall(
    { url: endPoints.uploadSavingsSpecimen, bodyData: body },
    "multipart/form-data",
  );
};

export const getOpenSavingsSpecimenApi = async (accountNo: string) => {
  return await doGetBlobApiCall({
    url: endPoints.getSavingsSpecimen(accountNo),
  });
};

export const getSavingsAccountByIdApi = async (account_id: string | number) => {
  return await doGetApiCall({
    url: endPoints.getSavingsAccountById(account_id),
  });
};

/** Same cached list the Savings A/c List screen uses — fallback source for edit prefill. */
export const getSavingsAccountListApi = async () => {
  return await cachedGet(endPoints.getAccountLookup());
};

export const updateSavingsAccountApi = async (body: any) => {
  const res = await doPutApiCall({
    url: endPoints.updateSavingsAccount,
    bodyData: body,
  });
  clearCachedGet(endPoints.getAccountLookup());
  return res;
};
