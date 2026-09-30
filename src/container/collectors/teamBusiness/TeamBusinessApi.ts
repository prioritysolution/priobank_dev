import { endPoints } from "@/src/utils/endPoints";
import { doGetApiCall } from "@/src/utils/apiConfig";

/* ============================================================
   TEAM BUSINESS (SINGLE API)

   GET /api/Org/MemberShip/GetSelfBusiness
   Returns both the report (summaries, own policies, totals)
   and the team tree for the given agent.
============================================================ */

export interface SelfBusinessParams {
  assocId?: number | string | null;
  agentCode?: string;
  fromDate: string;
  toDate: string;
}

export const getSelfBusinessApi = async (
  params: SelfBusinessParams,
) => {
  const url =
    endPoints.getSelfBusiness(params);

  return await doGetApiCall({
    url,
  });
};
