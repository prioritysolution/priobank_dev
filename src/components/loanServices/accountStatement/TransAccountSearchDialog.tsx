"use client";

import { useEffect, useState } from "react";
import { Divider } from "@heroui/react";
import { IoSearch } from "react-icons/io5";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import type { TransAccountRow } from "@/src/container/loanServices/accountStatement/AccountStatementReducer";

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  rows: TransAccountRow[];
  loading: boolean;
  onSearch: (keyword: string) => void;
  onSelect: (row: TransAccountRow) => void;
};

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatAmount = (value?: string | number) => {
  const amount = Number(String(value ?? "").replace(/,/g, ""));
  if (Number.isNaN(amount)) return "—";
  return amount.toLocaleString("en-IN");
};

const TransAccountSearchDialog = ({
  open,
  setOpen,
  rows,
  loading,
  onSearch,
  onSelect,
}: Props) => {
  const [keyword, setKeyword] = useState("");

  useEffect(() => {
    if (!open) return;
    setKeyword("");
    onSearch("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handlePick = (row: TransAccountRow) => {
    onSelect(row);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="w-[calc(100vw-24px)] max-h-[92vh] max-w-[96vw] overflow-y-auto rounded-xl p-4 sm:max-w-2xl sm:p-5 lg:max-w-4xl lg:p-6">
        <DialogHeader>
          <DialogTitle className="text-center text-lg font-medium sm:text-xl">
            Repayment Accounts
          </DialogTitle>
        </DialogHeader>

        <Divider className="my-2" />

        <div className="flex flex-col gap-4 py-2">
          <div className="grid grid-cols-[1fr_auto] items-end gap-2.5">
            <div className="min-w-0 space-y-1.5">
              <label className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#00264D]">
                Search
              </label>
              <Input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    onSearch(keyword);
                  }
                }}
                placeholder="Account No / Appl No / Member / Product"
                className="h-10"
              />
            </div>
            <Button
              type="button"
              onClick={() => onSearch(keyword)}
              disabled={loading}
              className="h-10 px-5"
            >
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <IoSearch className="h-3.5 w-3.5" />
              )}
              <span>Search</span>
            </Button>
          </div>

          <Divider />

          <div className="overflow-hidden rounded-xl border border-slate-200">
            <div className="max-h-[50vh] overflow-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="sticky top-0 bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5">Account No</th>
                    <th className="px-3 py-2.5">Member Name</th>
                    <th className="px-3 py-2.5">Loan Product</th>
                    <th className="px-3 py-2.5">Last Txn</th>
                    <th className="px-3 py-2.5 text-right">Txns</th>
                    <th className="px-3 py-2.5 text-right">Outstanding</th>
                    <th className="px-3 py-2.5 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="px-3 py-10 text-center">
                        <div className="flex items-center justify-center gap-2 text-slate-400">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Loading accounts...
                        </div>
                      </td>
                    </tr>
                  ) : rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-3 py-10 text-center text-slate-400"
                      >
                        No accounts with repayment transactions found
                      </td>
                    </tr>
                  ) : (
                    rows.map((row) => (
                      <tr
                        key={row.Account_No}
                        className="border-t border-slate-100 text-slate-700 hover:bg-slate-50"
                      >
                        <td className="px-3 py-2.5 font-semibold">
                          {row.Account_No}
                          {row.Appl_No && (
                            <span className="block text-[11px] font-normal text-slate-400">
                              Appl {row.Appl_No}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2.5">{row.Member_Name || "—"}</td>
                        <td className="px-3 py-2.5">
                          {row.Loan_Product || "—"}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          {formatDate(row.Last_Trans_Date)}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          {row.Trans_Count || "—"}
                        </td>
                        <td className="px-3 py-2.5 text-right font-medium">
                          ₹ {formatAmount(row.Amount_Outs)}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => handlePick(row)}
                            className="h-8 px-3 text-xs"
                          >
                            Select
                          </Button>
                        </td>
                      </tr>
                    ))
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

export default TransAccountSearchDialog;
