import {
  doDeleteApiCall,
  doGetApiCall,
  doPostApiCall,
  doPutApiCall,
} from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";
import {
  clearProdDepositCache,
  fetchProdDepositCached,
} from "@/src/utils/productCache";

export const getDepositeSchemeListApi = async () => {
  return await fetchProdDepositCached();
};

export const addDepositeSchemeApi = async (body: any) => {
  const res = await doPostApiCall({
    url: endPoints.addProdDeposit,
    bodyData: body,
  });
  if (res?.status === 200) clearProdDepositCache();
  return res;
};

export const updateDepositeSchemeApi = async (body: any) => {
  const res = await doPutApiCall({
    url: endPoints.updateProdDeposit,
    bodyData: body,
  });
  if (res?.status === 200) clearProdDepositCache();
  return res;
};

export const deleteDepositeSchemeApi = async (productId: string | number) => {
  let data = { url: endPoints.deleteProdDeposit(productId) };
  const res = await doDeleteApiCall(data);
  if (res?.status === 200) clearProdDepositCache();
  return res;
};
