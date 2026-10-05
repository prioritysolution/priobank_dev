import { doGetApiCall, doPostApiCall } from "@/src/utils/apiConfig";
import { cachedGet } from "@/src/utils/cachedGet";
import { endPoints } from "@/src/utils/endPoints";

const CHARGE_TYPE_OPT_GRP_ID = 27;

export const getDisbursePaymentModeApi = async () => {
  return await doGetApiCall({ url: endPoints.getDisbursePaymentMode });
};

export const getDisburseChargeTypeApi = async () => {
  return await cachedGet(endPoints.getApplOptions(CHARGE_TYPE_OPT_GRP_ID));
};

export const getLoanApplDetailsApi = async (appl_no: string) => {
  return await doGetApiCall({
    url: endPoints.getLoanApplDetails(appl_no),
  });
};

export const postLoanDisbursementApi = async (body: any) => {
  return await doPostApiCall({
    url: endPoints.postLoanDisbursement,
    bodyData: body,
  });
};
