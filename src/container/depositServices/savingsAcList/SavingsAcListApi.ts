import { doDeleteApiCall } from "@/src/utils/apiConfig";
import { cachedGet, clearCachedGet } from "@/src/utils/cachedGet";
import { endPoints } from "@/src/utils/endPoints";

/** Shared in-flight/cached GET — avoids duplicate network calls (e.g. Strict Mode remount). */
export const getSavingsAcListApi = async () => {
  return await cachedGet(endPoints.getAccountLookup());
};

export const deleteSavingsAccountApi = async (account_id: string | number) => {
  let data = { url: endPoints.deleteSavingsAccount(account_id) };
  const res = await doDeleteApiCall(data);
  clearCachedGet(endPoints.getAccountLookup());
  return res;
};
