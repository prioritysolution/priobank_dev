import { doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getOperateBranchApi = async (
  branchId: string
) => {
  const data = {
    url: endPoints.getOperateBranch(branchId),
  };

  const res = await doGetApiCall(data);

  return res;
};

export const maturityRegisterApi = async (
  fromDate: string,
  toDate: string,
  branchId: string
) => {
  const safeBranchId = branchId || "0";

  const data = {
    url: endPoints.maturityRegister(
      fromDate,
      toDate,
      safeBranchId
    ),
  };

  console.log(
    "Maturity Register API URL:",
    data.url
  );

  const res = await doGetApiCall(data);

  return res;
};