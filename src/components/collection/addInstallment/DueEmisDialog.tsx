"use client";

import { useState, useEffect } from "react";
import { Eye } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Button } from "@/src/components/ui/button";
import { useSelector } from "react-redux";

interface EMIItem {
  id: number;
  installmentNo: number;
  dueDate: string;
  amount: number;
  status: boolean;
}

interface DueEmisDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  paidEmisCount?: number;
}

const DueEmisDialog = ({
  open,
  onOpenChange,
  paidEmisCount = 0,
}: DueEmisDialogProps) => {
  const [emis, setEmis] = useState<EMIItem[]>([]);

  const dueInstList = useSelector(
    (state: any) => state.addInstallmentSlice.dueInstList,
  );

  useEffect(() => {
    if (dueInstList && dueInstList.length > 0) {
      const formattedEmis = dueInstList.map((item: any, index: number) => ({
        id: item.Schl_Id,
        installmentNo: item.EMI_No,
        dueDate: item.Due_Date,
        amount: parseFloat(item.Policy_Amount),
        status: index < paidEmisCount, // Mark EMIs based on array index position
      }));
      setEmis(formattedEmis);
    } else {
      setEmis([]);
    }
  }, [dueInstList, paidEmisCount]);

  // Manual toggle disabled - switches are read-only
  // const handleStatusToggle = (id: number) => {
  //   setEmis((prevEmis) =>
  //     prevEmis.map((emi) =>
  //       emi.id === id ? { ...emi, status: !emi.status } : emi,
  //     ),
  //   );
  // };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-24px)] max-w-[96vw] sm:max-w-4xl max-h-[85vh] overflow-hidden p-0">
        <DialogHeader className="px-4 sm:px-6 pt-6 pb-4 border-b">
          <DialogTitle className="text-lg sm:text-xl font-semibold text-slate-800">
            Due EMIs Details
          </DialogTitle>
        </DialogHeader>

        <div className="px-4 sm:px-6 py-4 overflow-y-auto max-h-[calc(85vh-120px)]">
          {/* Mobile Cards */}
          <div className="block sm:hidden space-y-3">
            {emis.length > 0 ? (
              emis.map((emi, index) => (
                <div
                  key={emi.id}
                  className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        Installment #{emi.installmentNo}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Due: {formatDate(emi.dueDate)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-emerald-600">
                        {formatCurrency(emi.amount)}
                      </p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-500">Status</span>
                    <div
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        emi.status ? "bg-emerald-500" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          emi.status ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-sm text-slate-500">
                No due installments found
              </div>
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden sm:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Sl
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Installment No
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Due Date
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {emis.length > 0 ? (
                    emis.map((emi, index) => (
                      <tr
                        key={emi.id}
                        className="hover:bg-slate-50 transition-colors"
                      >
                        <td className="px-4 py-3 text-sm text-slate-600">
                          {index + 1}
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-slate-800">
                          {emi.installmentNo}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600">
                          {formatDate(emi.dueDate)}
                        </td>
                        <td className="px-4 py-3 text-sm font-semibold text-emerald-600">
                          {formatCurrency(emi.amount)}
                        </td>
                        <td className="px-4 py-3">
                          <div
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              emi.status ? "bg-emerald-500" : "bg-slate-300"
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                emi.status ? "translate-x-6" : "translate-x-1"
                              }`}
                            />
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-8 text-center text-sm text-slate-500"
                      >
                        No due installments found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DueEmisDialog;
