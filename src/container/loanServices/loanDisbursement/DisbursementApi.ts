import { doGetApiCall, doPostApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getDisbursePaymentModeApi = async () => {
  return await doGetApiCall({ url: endPoints.getDisbursePaymentMode });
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
