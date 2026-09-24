import { doGetApiCall, doPostApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";
import type { SecurityPolicyPayload } from "./loginSettingsTypes";

/** GET /Org/MasterSetup/GetSecurityPolicy */
export const getSecurityPolicyApi = async () => {
  return await doGetApiCall({
    url: endPoints.getSecurityPolicy,
  });
};

/** POST /Org/MasterSetup/UpdateSecurityPolicy */
export const updateSecurityPolicyApi = async (body: SecurityPolicyPayload) => {
  return await doPostApiCall({
    url: endPoints.updateSecurityPolicy,
    bodyData: body,
  });
};
