import { cachedGet } from "@/src/utils/cachedGet";
import { endPoints } from "@/src/utils/endPoints";

/** Shared in-flight/cached GET — avoids duplicate network calls (e.g. Strict Mode remount). */
export const getSavingsAcListApi = async () => {
  return await cachedGet(endPoints.getAccountLookup());
};
