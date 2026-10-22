import {
  doDeleteApiCall,
  doGetApiCall,
  doPostApiCall,
  doPutApiCall,
} from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

/** GET /MasterSetup/GetBusinessRatio — optional ratio_id / rank_name filters */
export const getRatioMasterListApi = async (params?: {
  ratio_id?: string | number;
  rank_name?: string;
}) => {
  return await doGetApiCall({
    url: endPoints.getBusinessRatio(params),
  });
};

/** POST /MasterSetup/AddBusinessRatio */
export const addRatioMasterApi = async (body: any) => {
  return await doPostApiCall({
    url: endPoints.addBusinessRatio,
    bodyData: body,
  });
};

/** PUT /MasterSetup/UpdateBusinessRatio */
export const updateRatioMasterApi = async (body: any) => {
  return await doPutApiCall({
    url: endPoints.updateBusinessRatio,
    bodyData: body,
  });
};

export const deleteRatioMasterApi = async (ratioId: string | number) => {
  let data = { url: endPoints.deleteBusinessRatio(ratioId) };
  const res = await doDeleteApiCall(data);
  return res;
};
