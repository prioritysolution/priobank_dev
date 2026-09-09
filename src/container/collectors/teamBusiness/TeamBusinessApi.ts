import { endPoints } from "@/src/utils/endPoints";
import { doGetApiCall } from "@/src/utils/apiConfig";

/* ============================================================
   TEAM TREE / HIERARCHY API
============================================================ */

export const getSelfBusinessApi = async (
  agentCode: string,
  fromDate: string,
  toDate: string,
) => {
  const url =
    endPoints.getSelfBusiness(
      agentCode,
      fromDate,
      toDate,
    );

  return await doGetApiCall({
    url,
  });
};


/* ============================================================
   TEAM BUSINESS DETAILS API
============================================================ */

export const getTeamBusinessApi = async (
  agentCode: string,
  fromDate: string,
  toDate: string,
) => {

  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_API_URL;

  if (!baseUrl) {
    throw new Error(
      "NEXT_PUBLIC_BASE_API_URL is not configured",
    );
  }

  const url =
    `${baseUrl}/api/Org/FinancialReporting/TeamBusiness` +
    `?agent_code=${encodeURIComponent(agentCode)}` +
    `&from_date=${encodeURIComponent(fromDate)}` +
    `&to_date=${encodeURIComponent(toDate)}`;

  console.log(
    "TEAM BUSINESS API:",
    url,
  );

  return await doGetApiCall({
    url,
  });
};