import { doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getAccountLookupApi = async (keyword?: string) => {
  const q = String(keyword || "").trim();

  const res = await doGetApiCall({
    url: endPoints.getAccountLookup(q ? { search: q } : undefined),
  });

  return res;
};
