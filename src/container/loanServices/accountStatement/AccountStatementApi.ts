import { doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getLoanStatementApi = async (account_no: string) => {
  return await doGetApiCall({
    url: endPoints.getLoanStatement(account_no),
  });
};

export const getLoanTransAccountListApi = async (params?: {
  keyword?: string;
  branch_id?: string | number | null;
}) => {
  return await doGetApiCall({
    url: endPoints.getLoanTransAccountList(params),
  });
};
