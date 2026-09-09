import { doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const ProcessLogOutApi = async () => {
  let data = {
    url: endPoints.ProcessLogOut,
  };

  const res = await doGetApiCall(data);
  return res;
};
