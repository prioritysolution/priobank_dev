import {
  doGetApiCall,
  doGetBlobApiCall,
  doPostApiCall,
} from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";
import { cachedGet } from "@/src/utils/cachedGet";

export const getSavingsAcDetailsApi = async (accountNo?: string) => {
  const res = await doGetApiCall({
    url: endPoints.getSavingsAcDetails(accountNo),
  });
  return res;
};

export const getSavingsSpecimenApi = async (accountNo: string) => {
  return await doGetBlobApiCall({
    url: endPoints.getSavingsSpecimen(accountNo),
  });
};

export const getDepositReceiptsTransModeApi = async () => {
  return await cachedGet(endPoints.getSavingsTransMode);
};

export const postSavingsReceiptApi = async (body: any) => {
  const res = await doPostApiCall({
    url: endPoints.postSavingsReceipt,
    bodyData: body,
  });
  return res;
};
