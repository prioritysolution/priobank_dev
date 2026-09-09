import { doGetApiCall, doPostApiCall, doPutApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getVouchTypeApi = async () => {
  let data = {
    url: endPoints.getVouchType,
  };
  const res = await doGetApiCall(data);
  return res;
};

export const getPurposeApi = async () => {
  let data = {
    url: endPoints.getPurpose,
  };
  const res = await doGetApiCall(data);
  return res;
};

export const postOtherVoucherApi = async (body: any) => {
  let data = {
    url: endPoints.postOtherVoucher,
    bodyData: body,
  };
  const res = await doPostApiCall(data);
  return res;
};
