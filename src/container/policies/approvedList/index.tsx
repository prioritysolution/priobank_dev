// "use client";
// import ApprovedListComponent from "@/src/components/policies/approvedList";
// import { useApprovedList } from "./Hooks";
// import { useEffect } from "react";
// import { useAddNew } from "@/src/container/members/addNew/Hooks";
// import { useSearchParams } from "next/navigation";
// import { de } from "date-fns/locale";

// function ApprovedListContainer() {

//   // to get type id
//   const searchParams = useSearchParams();
//   const defaultTypeId = searchParams.get("typeId") || "0";
//   console.log(defaultTypeId)

//   const {
//     form,
//     onSubmit,
//     getActivepolTypeApiCall,
//     getActivePolListApiCall,
//     orgBranchId,
//     genPolicyReceiptApiCall,
//     loading,
//     policyPlanApiCall,
//   } = useApprovedList();

//   const { getOperateBranchApiCALL } = useAddNew();

//   const { typeId } = form.watch();

//   useEffect(() => {
//     if (orgBranchId) {
//       getOperateBranchApiCALL(String(orgBranchId));
//     }
//   }, [orgBranchId]);

//   useEffect(() => {
//     getActivepolTypeApiCall();
//   }, []);

//   useEffect(() => {
//     if (orgBranchId) {
//       getActivePolListApiCall(
//         orgBranchId.toString(),
//         null,
//         null,
//         null,
//         defaultTypeId,
//         "0",
//         "1",
//       );
//     }
//   }, [orgBranchId, getActivePolListApiCall, defaultTypeId]);

//   useEffect(() => {
//     if (typeId) {
//       policyPlanApiCall(typeId);
//     }
//   }, [policyPlanApiCall, typeId]);

//   return (
//     <ApprovedListComponent
//       form={form}
//       onSubmit={onSubmit}
//       handelgenPolicyReceiptApiCall={genPolicyReceiptApiCall}
//       loading={loading}
//     />
//   );
// }

// export default ApprovedListContainer;




"use client";

import ApprovedListComponent from "@/src/components/policies/approvedList";
import { useApprovedList } from "./Hooks";
import { useEffect } from "react";
import { useAddNew } from "@/src/container/members/addNew/Hooks";
import { useSearchParams } from "next/navigation";

function ApprovedListContainer() {

  // 1. Unified fallback to ""
  const searchParams = useSearchParams();
  const defaultTypeId = searchParams.get("typeId") || "";

  const {
    form,
    onSubmit,
    getActivepolTypeApiCall,
    getnomRelationApiCall,
    getActivePolListApiCall,
    orgBranchId,
    genPolicyReceiptApiCall,
    updatePolicyApiCall,
    deletePolicyApiCall,
    loading,
    loadingUpdate,
    policyPlanApiCall,
  } = useApprovedList();

  const { getOperateBranchApiCALL } = useAddNew();

  const { typeId } = form.watch();

  useEffect(() => {
    if (orgBranchId) {
      getOperateBranchApiCALL(String(orgBranchId));
    }
  }, [orgBranchId]);

  useEffect(() => {
    getActivepolTypeApiCall();
    getnomRelationApiCall();
  }, []);

  useEffect(() => {
    if (orgBranchId) {
      getActivePolListApiCall(
        orgBranchId.toString(),
        null,
        null,
        null,
        defaultTypeId,
        "0",
        "1",
      );
    }
  }, [orgBranchId, getActivePolListApiCall, defaultTypeId]);

  useEffect(() => {
    if (typeId) {
      policyPlanApiCall(typeId);
    }
  }, [policyPlanApiCall, typeId]);

  return (
    <ApprovedListComponent
      form={form}
      onSubmit={onSubmit}
      handelgenPolicyReceiptApiCall={genPolicyReceiptApiCall}
      onUpdate={updatePolicyApiCall}
      deletePolicyApiCall={deletePolicyApiCall}
      loading={loading}
      loadingUpdate={loadingUpdate}
    />
  );
}

export default ApprovedListContainer;