import { doGetApiCall, doPutApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getProfileApi = async () => {
  const res = await doGetApiCall({
    url: endPoints.getProfile(),
  });
  return res;
};

export const updatePasswdApi = async (user_pass: string) => {
  const res = await doPutApiCall({
    url: endPoints.updatePasswd(user_pass),
  });
  return res;
};
