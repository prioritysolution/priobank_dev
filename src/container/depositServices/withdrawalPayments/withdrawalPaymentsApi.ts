import {
  doGetApiCall,
  doGetBlobApiCall,
  doPostApiCall,
} from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";
import { cachedGet } from "@/src/utils/cachedGet";

export const getWithdrawalSavingsAcDetailsApi = async (accountNo: string) => {
  const res = await doGetApiCall({
    url: endPoints.getSavingsAcDetails(accountNo),
  });
  return res;
};

export const getWithdrawalSpecimenApi = async (accountNo: string) => {
  return await doGetBlobApiCall({
    url: endPoints.getSavingsSpecimen(accountNo),
  });
};

export const getWithdrawalTransModeApi = async () => {
  return await cachedGet(endPoints.getSavingsTransMode);
};

export const postSavingsWithdrawalApi = async (body: any) => {
  const res = await doPostApiCall({
    url: endPoints.postSavingsWithdrawal,
    bodyData: body,
  });
  return res;
};
