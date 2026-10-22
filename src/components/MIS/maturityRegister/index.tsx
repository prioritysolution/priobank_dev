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

import { useState } from "react";
import { useSelector } from "react-redux";
import { Printer } from "lucide-react";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { PageHeader } from "@/src/components/shared";

import MaturityRegisterForm from "./MaturityRegisterForm";
import MaturityRegisterTable from "./MaturityRegisterTable";
import PreviewReport from "./PreviewReport";

type PrintFilters = {
  fromDate?: Date | string | null;
  toDate?: Date | string | null;
  branchName?: string;
};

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

  const [openPreview, setOpenPreview] = useState(false);
  const [printFilters, setPrintFilters] = useState<PrintFilters>({});

  const canPrint = !loading && maturityData.length > 0;

  const handleOpenPreview = () => {
    const { fromDate, toDate, branchId } = form.getValues();
    const branch = OperateBranch.find(
      (b: any) => String(b.Branch_Id) === String(branchId)
    );
    setPrintFilters({
      fromDate,
      toDate,
      branchName: branch?.Branch_Name || "",
    });
    setOpenPreview(true);
  };

  return (
    <div className="w-full h-full bg-slate-50 rounded-lg overflow-hidden">

      <div className="flex flex-col w-full h-full">

        <PageHeader
          title="Maturity Register"
          description="Review policy maturity details and maturity values"
          action={
            <button
              type="button"
              onClick={handleOpenPreview}
              disabled={!canPrint}
              title={canPrint ? "Print report" : "Search to load records before printing"}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-bold cursor-pointer shadow-sm transition-all duration-100 hover:-translate-y-px active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:bg-blue-50"
            >
              <Printer className="h-4 w-4" />
              <span>Print Report</span>
            </button>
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

      {openPreview && (
        <PreviewReport
          openDialog={openPreview}
          setOpenDialog={setOpenPreview}
          rows={maturityData}
          fromDate={printFilters.fromDate}
          toDate={printFilters.toDate}
          branchName={printFilters.branchName}
        />
      )}

    </div>
  );
};

export default MaturityRegisterComponent;