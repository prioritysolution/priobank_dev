
// import React from "react";
// import { Form } from "@/src/components/ui/form";
// import { Button } from "@/src/components/ui/button";
// import { DatePicker } from "@/src/common/formFields/DatePicker";
// import DropdownField from "@/src/common/formFields/DropdownField";
// import { Search, Loader2, RotateCcw } from "lucide-react";

// interface MaturityRegisterFormProps {
//   form: any;
//   onSubmit: (data: any) => void;
//   loading: boolean;
//   resetForm: () => void;
//   OperateBranch: any[];
// }

// const MaturityRegisterForm = ({
//   form,
//   onSubmit,
//   loading,
//   resetForm,
//   OperateBranch,
// }: MaturityRegisterFormProps) => {
//   return (
//     <Form {...form}>
//       <form onSubmit={form.handleSubmit(onSubmit)} className="w-full mb-6">
//         <div className="w-full bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
//             {/* Automatically pre-filled with 1 month ago */}
//             <DatePicker control={form.control} name="formDate" label="From Date" />
            
//             {/* Automatically pre-filled with today's date */}
//             <DatePicker control={form.control} name="toDate" label="To Date" />

//             <div className="lg:col-span-2">
//               <DropdownField
//                 control={form.control}
//                 name="branchId"
//                 label="Branch"
//                 options={OperateBranch}
//                 optionLabelKey="Branch_Name"
//                 sortValue="Branch_Id"
//                 isSearch={true}
//               />
//             </div>

//             <div className="flex gap-2">
//               <Button
//                 type="button"
//                 variant="outline"
//                 onClick={resetForm}
//                 className="h-9 px-3 cursor-pointer"
//                 title="Reset to 1-month default"
//               >
//                 <RotateCcw className="h-4 w-4" />
//               </Button>
//               <Button
//                 type="submit"
//                 className="h-9 px-5 w-full bg-blue-600 hover:bg-blue-700 cursor-pointer"
//                 disabled={loading}
//               >
//                 {loading ? (
//                   <Loader2 className="h-4 w-4 animate-spin mr-2" />
//                 ) : (
//                   <Search className="h-4 w-4 mr-2" />
//                 )}
//                 {loading ? "Searching..." : "Search"}
//               </Button>
//             </div>
//           </div>
//         </div>
//       </form>
//     </Form>
//   );
// };

// export default MaturityRegisterForm;

"use client";

import React from "react";
import { Form } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import DropdownField from "@/src/common/formFields/DropdownField";
import {
  Search,
  Loader2,
  RotateCcw,
  Filter,
} from "lucide-react";

interface MaturityRegisterFormProps {
  form: any;
  onSubmit: (data: any) => void;
  loading: boolean;
  resetForm: () => void;
  OperateBranch: any[];
}

const MaturityRegisterForm = ({
  form,
  onSubmit,
  loading,
  resetForm,
  OperateBranch,
}: MaturityRegisterFormProps) => {
  return (
    <Form {...form}>

      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="w-full"
      >

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm">

          {/* FILTER HEADER */}
          <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100">

            <div className="flex items-center justify-center h-8 w-8 rounded-md bg-slate-100 text-slate-600">
              <Filter className="h-4 w-4" />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-800">
                Report Filters
              </h2>

              <p className="text-xs text-slate-500">
                Select date range and branch
              </p>
            </div>

          </div>

          {/* FILTER BODY */}
          <div className="p-4">

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">

              {/* FROM DATE */}
              <DatePicker
                control={form.control}
                name="fromDate"
                label="From Date"
              />

              {/* TO DATE */}
              <DatePicker
                control={form.control}
                name="toDate"
                label="To Date"
              />

              {/* BRANCH */}
              <DropdownField
                control={form.control}
                name="branchId"
                label="Branch"
                options={OperateBranch}
                optionLabelKey="Branch_Name"
                sortValue="Branch_Id"
                isSearch={true}
              />

              {/* ACTIONS */}
              <div className="flex items-end gap-2 h-full">

                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                  disabled={loading}
                  className="h-9 px-3 border-slate-300 hover:bg-slate-50"
                  title="Reset filters"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span className="sr-only">
                    Reset
                  </span>
                </Button>

                <Button
                  type="submit"
                  disabled={loading}
                  className="h-9 flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4 mr-2" />
                  )}

                  {loading
                    ? "Loading..."
                    : "Search"}
                </Button>

              </div>

            </div>

            {/* VALIDATION SUMMARY */}
            {Object.keys(
              form.formState.errors || {}
            ).length > 0 && (
              <p className="mt-3 text-xs text-red-600">
                Please correct the highlighted fields before searching.
              </p>
            )}

          </div>

        </div>

      </form>

    </Form>
  );
};

export default MaturityRegisterForm;