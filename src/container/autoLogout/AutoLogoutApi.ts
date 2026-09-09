import { doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getPasswordApi = async (password: string) => {
  let requestData = {
    url: endPoints.getPassword(password),
  };
  const res = await doGetApiCall(requestData);
  return res;
};
