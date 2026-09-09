import { ApiResponse } from "@/src/container/ApiTypes";
import { doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getUserDashboardAPI = async (): Promise<ApiResponse> => {
  let data = {
    url: endPoints.getUserDashboard,
  };

  // Call the API
  const res = await doGetApiCall(data);

  return res;
};
