import { doGetApiCall, doPostApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getEligiblePayoutListApi = async (
  branchId: string,
  forMonth: string,
  forYear: string,
  search: string,
) => {
  return doGetApiCall({
    url: endPoints.getEligiblePayoutList(branchId, forMonth, forYear, search),
  });
};

export const generateAchievementCommissionApi = async (bodyData: any) => {
  return doPostApiCall({
    url: endPoints.generateAchievementCommission,
    bodyData,
  });
};
