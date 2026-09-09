// import React from "react";
// import { format } from "date-fns";

// interface MaturityRegisterTableProps {
//   maturityData: any[];
//   loading: boolean;
// }

// const MaturityRegisterTable = ({ maturityData, loading }: MaturityRegisterTableProps) => {
//   const formatCurrency = (amount: number | string) => {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//       minimumFractionDigits: 2,
//     }).format(Number(amount) || 0);
//   };

//   const formatDate = (dateString: string) => {
//     if (!dateString) return "N/A";
//     try {
//       return format(new Date(dateString), "dd-MM-yyyy");
//     } catch {
//       return dateString;
//     }
//   };

//   return (
//     <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
//       <div className="overflow-x-auto">
//         <table className="w-full border-collapse text-sm text-left">
//           <thead className="bg-slate-50 border-b border-slate-200">
//             <tr>
//               <th className="py-3 px-4 font-semibold text-slate-600 whitespace-nowrap">Sl No.</th>
//               <th className="py-3 px-4 font-semibold text-slate-600 whitespace-nowrap">Policy No</th>
//               <th className="py-3 px-4 font-semibold text-slate-600 whitespace-nowrap">Member Name</th>
//               <th className="py-3 px-4 font-semibold text-slate-600 whitespace-nowrap text-center">Opening Date</th>
//               <th className="py-3 px-4 font-semibold text-slate-600 whitespace-nowrap text-center">ROI (%)</th>
//               <th className="py-3 px-4 font-semibold text-slate-600 whitespace-nowrap text-right">Amount</th>
//               <th className="py-3 px-4 font-semibold text-slate-600 whitespace-nowrap text-center">Maturity Date</th>
//               <th className="py-3 px-4 font-semibold text-slate-600 whitespace-nowrap text-right">Maturity Value</th>
//             </tr>
//           </thead>
//           <tbody className="divide-y divide-slate-100">
//             {maturityData.length === 0 ? (
//               <tr>
//                 <td colSpan={8} className="py-10 text-center text-slate-500">
//                   {loading ? "Loading maturity data..." : "No data available. Apply filters and search."}
//                 </td>
//               </tr>
//             ) : (
//               maturityData.map((row: any, index: number) => (
//                 <tr key={index} className="hover:bg-slate-50 transition-colors">
//                   <td className="py-3 px-4 text-slate-600">{index + 1}</td>
//                   <td className="py-3 px-4 font-medium text-slate-800 whitespace-nowrap">{row.Policy_No || "N/A"}</td>
//                   <td className="py-3 px-4 text-slate-800 whitespace-nowrap">{row.Name || row.Member_Name || "N/A"}</td>
//                   <td className="py-3 px-4 text-center text-slate-600 whitespace-nowrap">{formatDate(row.Policy_Date || row.Opening_Date)}</td>
//                   <td className="py-3 px-4 text-center text-slate-600 font-mono">{row.ROI || row.Interest_Rate || "0"}%</td>
//                   <td className="py-3 px-4 text-right text-slate-800 font-medium">{formatCurrency(row.Policy_Amount || row.Amount || 0)}</td>
//                   <td className="py-3 px-4 text-center text-amber-600 font-medium whitespace-nowrap">{formatDate(row.Maturity_Date)}</td>
//                   <td className="py-3 px-4 text-right text-emerald-600 font-bold">{formatCurrency(row.Maturity_Amount || row.Maturity_Value || 0)}</td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// };

// export default MaturityRegisterTable;

"use client";

import React from "react";
import { format } from "date-fns";
import {
  FileText,
  IndianRupee,
} from "lucide-react";

interface MaturityRegisterTableProps {
  maturityData: any[];
  loading: boolean;
}

const MaturityRegisterTable = ({
  maturityData,
  loading,
}: MaturityRegisterTableProps) => {

  const formatCurrency = (
    amount: number | string
  ) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  };

  const formatDate = (
    dateString: string
  ) => {
    if (!dateString) return "—";

    try {
      return format(
        new Date(dateString),
        "dd-MM-yyyy"
      );
    } catch {
      return dateString;
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

      {/* TABLE HEADER */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">

        <div className="flex items-center gap-2">

          <div className="flex items-center justify-center h-8 w-8 rounded-md bg-emerald-50 text-emerald-600">
            <FileText className="h-4 w-4" />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-800">
              Maturity Records
            </h2>

            <p className="text-xs text-slate-500">
              Policy-wise maturity details
            </p>
          </div>

        </div>

        {maturityData.length > 0 && (
          <span className="text-xs font-medium text-slate-500">
            {maturityData.length} record
            {maturityData.length !== 1
              ? "s"
              : ""}
          </span>
        )}

      </div>

      <div className="overflow-x-auto">

        <table className="w-full border-collapse text-sm">

          <thead className="bg-slate-50 border-b border-slate-200">

            <tr>

              <th className="py-3 px-4 text-left font-semibold text-slate-600 whitespace-nowrap">
                Sl No.
              </th>

              <th className="py-3 px-4 text-left font-semibold text-slate-600 whitespace-nowrap">
                Policy No.
              </th>

              <th className="py-3 px-4 text-left font-semibold text-slate-600 whitespace-nowrap">
                Member Name
              </th>

              <th className="py-3 px-4 text-center font-semibold text-slate-600 whitespace-nowrap">
                Opening Date
              </th>

              <th className="py-3 px-4 text-right font-semibold text-slate-600 whitespace-nowrap">
                ROI
              </th>

              <th className="py-3 px-4 text-right font-semibold text-slate-600 whitespace-nowrap">
                Amount
              </th>

              <th className="py-3 px-4 text-center font-semibold text-slate-600 whitespace-nowrap">
                Maturity Date
              </th>

              <th className="py-3 px-4 text-right font-semibold text-slate-600 whitespace-nowrap">
                Maturity Value
              </th>

            </tr>

          </thead>

          <tbody className="divide-y divide-slate-100">

            {loading ? (

              <tr>
                <td
                  colSpan={8}
                  className="py-12 text-center"
                >
                  <div className="flex flex-col items-center gap-2">

                    <div className="h-7 w-7 rounded-full border-2 border-slate-300 border-t-blue-600 animate-spin" />

                    <span className="text-sm text-slate-500">
                      Loading maturity records...
                    </span>

                  </div>
                </td>
              </tr>

            ) : maturityData.length === 0 ? (

              <tr>
                <td
                  colSpan={8}
                  className="py-12 text-center"
                >
                  <div className="flex flex-col items-center gap-2">

                    <FileText className="h-8 w-8 text-slate-300" />

                    <p className="text-sm font-medium text-slate-600">
                      No maturity records found
                    </p>

                    <p className="text-xs text-slate-400">
                      Try changing the date range or branch.
                    </p>

                  </div>
                </td>
              </tr>

            ) : (

              maturityData.map(
                (row: any, index: number) => (

                  <tr
                    key={`${row.Policy_No}-${index}`}
                    className="hover:bg-slate-50 transition-colors"
                  >

                    <td className="py-3 px-4 text-slate-500">
                      {index + 1}
                    </td>

                    <td className="py-3 px-4 font-semibold text-slate-800 whitespace-nowrap">
                      {row.Policy_No || "—"}
                    </td>

                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                      {row.Member_Name || "—"}
                    </td>

                    <td className="py-3 px-4 text-center text-slate-600 whitespace-nowrap">
                      {formatDate(
                        row.Opening_Date
                      )}
                    </td>

                    <td className="py-3 px-4 text-right text-slate-700 font-medium whitespace-nowrap">
                      {row.ROI
                        ? `${row.ROI}%`
                        : "—"}
                    </td>

                    <td className="py-3 px-4 text-right text-slate-800 font-medium whitespace-nowrap">
                      {formatCurrency(
                        row.Amount
                      )}
                    </td>

                    <td className="py-3 px-4 text-center text-amber-700 font-medium whitespace-nowrap">
                      {formatDate(
                        row.Maturity_Date
                      )}
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">

                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                        <IndianRupee className="h-3.5 w-3.5" />
                        {formatCurrency(
                          row.Maturity_Value
                        ).replace("₹", "")}
                      </span>

                    </td>

                  </tr>

                )
              )

            )}

          </tbody>

        </table>

      </div>

    </div>
  );
};

export default MaturityRegisterTable;