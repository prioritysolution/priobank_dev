import {
  doDeleteApiCall,
  doGetApiCall,
  doPostApiCall,
  doPutApiCall,
} from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

/** GET /MasterSetup/GetPerformanceBonus */
export const getPerformanceBonusListApi = async (params?: {
  id?: string | number;
  rank_id?: string | number;
  plan_id?: string | number;
  page_no?: string | number;
  page_size?: string | number;
}) => {
  return await doGetApiCall({
    url: endPoints.getPerformanceBonus(params),
  });
};

/** POST /MasterSetup/AddPerformanceBonus */
export const addPerformanceBonusApi = async (body: any) => {
  return await doPostApiCall({
    url: endPoints.addPerformanceBonus,
    bodyData: body,
  });
};

/** PUT /MasterSetup/UpdatePerformanceBonus */
export const updatePerformanceBonusApi = async (body: any) => {
  return await doPutApiCall({
    url: endPoints.updatePerformanceBonus,
    bodyData: body,
  });
};

export const deletePerformanceBonusApi = async (id: string | number) => {
  let data = { url: endPoints.deletePerformanceBonus(id) };
  const res = await doDeleteApiCall(data);
  return res;
};

/** GET /MasterSetup/GetRank — Rank dropdown */
export const getRankListApi = async () => {
  return await doGetApiCall({
    url: endPoints.getRank,
  });
};

/** GET /MasterSetup/GetPlan — Plan dropdown */
export const getPlanListApi = async () => {
  return await doGetApiCall({
    url: endPoints.getPlan,
  });
};
