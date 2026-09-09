import { doGetApiCall } from "@/src/utils/apiConfig";

const cache = new Map<string, ReturnType<typeof doGetApiCall>>();

/** Concurrent callers for the same URL share one in-flight/cached GET. */
export const cachedGet = (url: string) => {
  const existing = cache.get(url);
  if (existing) return existing;

  const request = doGetApiCall({ url }).catch((error) => {
    cache.delete(url);
    throw error;
  });

  cache.set(url, request);
  return request;
};

export const clearCachedGet = (url?: string) => {
  if (url) {
    cache.delete(url);
    return;
  }
  cache.clear();
};
