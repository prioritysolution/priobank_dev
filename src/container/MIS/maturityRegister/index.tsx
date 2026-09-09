// "use client";

// import { useEffect, useRef } from "react";
// import { useMaturityRegisterHooks } from "./Hooks";
// import MaturityRegisterComponent from "@/src/components/MIS/maturityRegister";

// const MaturityRegisterContainer = () => {
//   const {
//     form,
//     onSubmit,
//     getOperateBranchApiCall,
//     orgBranchId,
//     loading,
//     resetForm,
//   } = useMaturityRegisterHooks();

//   const isInitialLoad = useRef(true);

//   useEffect(() => {
//     if (orgBranchId !== null) {
//       // 1. Fetch branch list
//       getOperateBranchApiCall(
//         orgBranchId.toString()
//       );

//       // 2. Set user's branch as default
//       form.setValue(
//         "branchId",
//         orgBranchId.toString()
//       );

//       // 3. Automatically load report on first page load
//       if (isInitialLoad.current) {
//         const initialFormValues = {
//           ...form.getValues(),
//           branchId: orgBranchId.toString(),
//         };

//         onSubmit(initialFormValues);

//         isInitialLoad.current = false;
//       }
//     }
//   }, [orgBranchId]);

//   return (
//     <MaturityRegisterComponent
//       form={form}
//       onSubmit={onSubmit}
//       loading={loading}
//       resetForm={resetForm}
//     />
//   );
// };

// export default MaturityRegisterContainer;

"use client";

import { useEffect, useRef } from "react";
import { useMaturityRegisterHooks } from "./Hooks";
import MaturityRegisterComponent from "@/src/components/MIS/maturityRegister";

const MaturityRegisterContainer = () => {
  const {
    form,
    onSubmit,
    getOperateBranchApiCall,
    orgBranchId,
    loading,
    resetForm,
  } = useMaturityRegisterHooks();

  const isInitialLoad = useRef(true);

  useEffect(() => {
    if (orgBranchId === null) {
      return;
    }

    const branchId =
      orgBranchId.toString();

    // Load branches
    getOperateBranchApiCall(branchId);

    // Set logged-in user's branch
    form.setValue(
      "branchId",
      branchId,
      {
        shouldValidate: true,
      }
    );

    // Initial report load
    if (isInitialLoad.current) {
      const values = form.getValues();

      onSubmit({
        ...values,
        branchId,
      });

      isInitialLoad.current = false;
    }
  }, [orgBranchId]);

  return (
    <MaturityRegisterComponent
      form={form}
      onSubmit={onSubmit}
      loading={loading}
      resetForm={resetForm}
    />
  );
};

export default MaturityRegisterContainer;