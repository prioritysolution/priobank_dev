import { doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getSavingsStatementApi = async (accountNo: string) => {
  const res = await doGetApiCall({
    url: endPoints.getSavingsStatement(accountNo),
  });
  return res;
};
