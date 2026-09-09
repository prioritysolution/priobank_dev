import { doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getLoanStatementApi = async (account_no: string) => {
  return await doGetApiCall({
    url: endPoints.getLoanStatement(account_no),
  });
};