// "use client";

// import React from "react";
// import { useSelector } from "react-redux";
// import { ScrollArea } from "@/src/components/ui/scroll-area";
// import MaturityRegisterForm from "./MaturityRegisterForm";
// import MaturityRegisterTable from "./MaturityRegisterTable";

// const MaturityRegisterComponent = ({ form, onSubmit, loading, resetForm }: any) => {
//   const OperateBranch = useSelector((state: any) => state.maturityRegisterSlice?.OperateBranchData || []);
//   const maturityData = useSelector((state: any) => state.maturityRegisterSlice?.MaturityRegisterData || []);

//   return (
//     <div className="w-full h-full flex justify-between bg-[#fefefe] rounded-lg">
//       <div className="flex flex-col justify-start rounded-lg border-2 p-4 w-full gap-5">
//         <div className="flex items-center justify-between">
//           <h1 className="text-xl sm:text-2xl font-bold text-slate-800 leading-tight">
//             Maturity Register
//           </h1>
//         </div>

//         <ScrollArea className="w-full h-[calc(100vh-180px)]">
//           <MaturityRegisterForm 
//             form={form} 
//             onSubmit={onSubmit} 
//             loading={loading} 
//             resetForm={resetForm} 
//             OperateBranch={OperateBranch} 
//           />
          
//           <MaturityRegisterTable 
//             maturityData={maturityData} 
//             loading={loading} 
//           />
//         </ScrollArea>
//       </div>
//     </div>
//   );
// };

// export default MaturityRegisterComponent;

"use client";

import { useSelector } from "react-redux";
import { CalendarDays } from "lucide-react";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { PageHeader } from "@/src/components/shared";

import MaturityRegisterForm from "./MaturityRegisterForm";
import MaturityRegisterTable from "./MaturityRegisterTable";

const MaturityRegisterComponent = ({
  form,
  onSubmit,
  loading,
  resetForm,
}: any) => {
  const OperateBranch = useSelector(
    (state: any) =>
      state.maturityRegisterSlice
        ?.OperateBranchData || []
  );

  const maturityData = useSelector(
    (state: any) =>
      state.maturityRegisterSlice
        ?.MaturityRegisterData || []
  );

  return (
    <div className="w-full h-full bg-slate-50 rounded-lg overflow-hidden">

      <div className="flex flex-col w-full h-full">

        <PageHeader
          title="Maturity Register"
          description="Review policy maturity details and maturity values"
          action={
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
              <CalendarDays className="h-4 w-4" />
              Financial Report
            </div>
          }
        />

        <ScrollArea className="flex-1">

          <div className="p-4 sm:p-5 space-y-4">

            <MaturityRegisterForm
              form={form}
              onSubmit={onSubmit}
              loading={loading}
              resetForm={resetForm}
              OperateBranch={OperateBranch}
            />

            <MaturityRegisterTable
              maturityData={maturityData}
              loading={loading}
            />

          </div>

        </ScrollArea>

      </div>

    </div>
  );
};

export default MaturityRegisterComponent;