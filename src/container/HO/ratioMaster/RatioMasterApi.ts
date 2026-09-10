import { endPoints } from "@/src/utils/endPoints";
import { cachedGet } from "@/src/utils/cachedGet";

/** List API — wire later */
export const getRatioMasterListApi = async () => {
  // TODO: replace with real endpoint when available
  return { status: 200, data: { message: "Data Found", details: [] } } as any;
};

/** Rank dropdown — uses existing GetRank master */
export const getRankOptionsApi = async () => {
  return await cachedGet(endPoints.getRank);
};

/** Add API — wire later */
export const addRatioMasterApi = async (_body: any) => {
  // TODO: replace with real endpoint when available
  return {
    status: 200,
    data: { message: "Success", details: "Ratio saved successfully" },
  } as any;
};

/** Update API — wire later */
export const updateRatioMasterApi = async (_body: any) => {
  // TODO: replace with real endpoint when available
  return {
    status: 200,
    data: { message: "Success", details: "Ratio updated successfully" },
  } as any;
};
