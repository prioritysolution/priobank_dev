// import { doGetApiCall } from "@/src/utils/apiConfig";
// import { endPoints } from "@/src/utils/endPoints";

// export const getReceiptPaymentSummeryApi = async (
//   branch_id: string,
//   from_date: string,
//   to_date: string
// ) => {
//   const safeBranchId = branch_id || "0";

//   const data = {
//     url: endPoints.receiptPaymentSummary(
//       from_date,
//       to_date,
//       safeBranchId
//     ),
//   };

//   console.log("Receipt Payment Summary URL:", data.url);

//   return await doGetApiCall(data);
// };

// export const getOperateBranchApi = async (branch_id: string) => {
//   const data = {
//     url: endPoints.getOperateBranch(branch_id),
//   };

//   return await doGetApiCall(data);
// };

import { doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getReceiptPaymentSummeryApi = async (
  branchId: string,
  fromDate: string,
  toDate: string
) => {
  const safeBranchId =
    branchId || "0";

  const data = {
    url: endPoints.receiptPaymentSummary(
      fromDate,
      toDate,
      safeBranchId
    ),
  };

  return await doGetApiCall(data);
};

export const getOperateBranchApi = async (
  branchId: string
) => {
  const data = {
    url: endPoints.getOperateBranch(
      branchId
    ),
  };

  return await doGetApiCall(data);
};