"use client";

import { useEffect, useMemo, useState } from "react";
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
import { getLoanApplDetailsApi } from "@/src/container/loanServices/groupFormation/GroupFormationApi";
import { getDisbursedLoanListApi } from "@/src/container/loanServices/installmentCollection/InstallmentCollectionApi";
import toast from "react-hot-toast";

export type LoanApplRow = {
  Appl_No: string;
  Appl_Date?: string;
  Loan_Product?: string;
  Member_Name?: string;
  Sanc_Amt?: string | number;
  Account_No?: string | number;
};

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  onSelect: (row: LoanApplRow) => void;
  excludeApplNos?: string[];
  /** Use fully-disbursed list API (installment collection). Default: GetLoanApplDetails */
  listSource?: "applDetails" | "disbursed";
  branchId?: string | number | null;
};

const formatDate = (value?: string) => {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return value;
  }
};

const normalizeRows = (details: any): LoanApplRow[] => {
  const list = Array.isArray(details)
    ? details
    : details && typeof details === "object"
      ? [details]
      : [];

  return list
    .filter(
      (row: any) =>
        row &&
        typeof row === "object" &&
        (row.Error_No === 0 ||
          row.Error_No === "0" ||
          row.Message === "Success" ||
          row.Appl_No),
    )
    .map((row: any) => ({
      Appl_No: String(row.Appl_No ?? "").trim(),
      Appl_Date: row.Appl_Date,
      Loan_Product: row.Loan_Product || row.Product_Name || "",
      Member_Name: row.Member_Name || row.Member_Code_Name || "",
      Sanc_Amt: row.Sanc_Amt ?? row.Sanc_Amount ?? row.Appl_Amount ?? 0,
      Account_No: row.Account_No ?? row.account_no ?? undefined,
    }))
    .filter((row) => row.Appl_No);
};

const ApplSearchDialog = ({
  open,
  setOpen,
  onSelect,
  excludeApplNos = [],
  listSource = "applDetails",
  branchId = null,
}: Props) => {
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [rows, setRows] = useState<LoanApplRow[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const excludedSet = useMemo(
    () => new Set(excludeApplNos.map((n) => String(n).trim())),
    [excludeApplNos],
  );

  useEffect(() => {
    if (open) {
      setKeyword("");
      setRows([]);
      setHasSearched(false);
      setLoading(false);
    }
  }, [open]);

  const matchesKeyword = (row: LoanApplRow, q: string) => {
    const lower = q.toLowerCase();
    return (
      row.Appl_No?.toLowerCase().includes(lower) ||
      String(row.Account_No ?? "")
        .toLowerCase()
        .includes(lower) ||
      row.Member_Name?.toLowerCase().includes(lower) ||
      row.Loan_Product?.toLowerCase().includes(lower)
    );
  };

  const handleSearch = async () => {
    const q = keyword.trim();
    setLoading(true);
    setHasSearched(true);

    try {
      const isNumeric = /^\d+$/.test(q);
      let res =
        listSource === "disbursed"
          ? await getDisbursedLoanListApi({
              appl_no: isNumeric ? q : undefined,
              branch_id: branchId ?? undefined,
            })
          : await getLoanApplDetailsApi(isNumeric ? q : undefined);
      let message = res?.data?.message;
      let details = res?.data?.details;
      let list: LoanApplRow[] = [];

      if (
        res?.status === 200 &&
        (message === "Data Found" || message === "Success")
      ) {
        list = normalizeRows(details);
      }

      // Disbursed: numeric query may be Account No — retry branch list if appl_no miss
      if (
        listSource === "disbursed" &&
        isNumeric &&
        list.length === 0
      ) {
        res = await getDisbursedLoanListApi({
          branch_id: branchId ?? undefined,
        });
        message = res?.data?.message;
        details = res?.data?.details;
        if (
          res?.status === 200 &&
          (message === "Data Found" || message === "Success")
        ) {
          list = normalizeRows(details).filter((r) => matchesKeyword(r, q));
        }
      } else if (q && !isNumeric) {
        list = list.filter((r) => matchesKeyword(r, q));
      }

      if (
        res?.status === 200 &&
        (message === "Data Found" || message === "Success" || list.length > 0)
      ) {
        setRows(list);
        if (list.length === 0) {
          toast.error(
            typeof details === "string"
              ? details
              : listSource === "disbursed"
                ? "No fully disbursed loans found"
                : "No applications found",
          );
        }
      } else {
        setRows([]);
        toast.error(
          typeof details === "string"
            ? details
            : message ||
                (listSource === "disbursed"
                  ? "Failed to load disbursed loans"
                  : "Failed to load applications"),
        );
      }
    } catch (error: any) {
      setRows([]);
      toast.error(
        error?.response?.data?.details ||
          (listSource === "disbursed"
            ? "Failed to load disbursed loans"
            : "Failed to load applications"),
      );
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q || /^\d+$/.test(q)) return rows;
    return rows.filter(
      (r) =>
        r.Appl_No?.toLowerCase().includes(q) ||
        String(r.Account_No ?? "")
          .toLowerCase()
          .includes(q) ||
        r.Member_Name?.toLowerCase().includes(q) ||
        r.Loan_Product?.toLowerCase().includes(q),
    );
  }, [rows, keyword]);

  const handlePick = (row: LoanApplRow) => {
    const applNo = String(row.Appl_No).trim();
    if (excludedSet.has(applNo)) {
      toast.error("Application already added to the group");
      return;
    }
    onSelect(row);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="w-[calc(100vw-24px)] max-h-[92vh] max-w-[96vw] overflow-y-auto rounded-xl p-4 sm:max-w-2xl sm:p-5 lg:max-w-4xl lg:p-6">
        <DialogHeader>
          <DialogTitle className="text-center text-lg font-medium sm:text-xl">
            Member Search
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
                    handleSearch();
                  }
                }}
                placeholder={
                  listSource === "disbursed"
                    ? "Appl No / Account / Member / Product"
                    : "Appl No / Member / Product"
                }
                className="h-10"
              />
            </div>
            <Button type="button" onClick={handleSearch} className="h-10 px-5">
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
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="sticky top-0 bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5">Appl No</th>
                    <th className="px-3 py-2.5">Date</th>
                    <th className="px-3 py-2.5">Loan Product</th>
                    <th className="px-3 py-2.5">Member Name</th>
                    <th className="px-3 py-2.5 text-right">Sanc Amt</th>
                    <th className="px-3 py-2.5 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-3 py-10 text-center">
                        <div className="flex items-center justify-center gap-2 text-slate-400">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Loading applications...
                        </div>
                      </td>
                    </tr>
                  ) : !hasSearched ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-3 py-10 text-center text-slate-400"
                      >
                        Search to load{" "}
                        {listSource === "disbursed"
                          ? "fully disbursed loans"
                          : "applications"}
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-3 py-10 text-center text-slate-400"
                      >
                        {listSource === "disbursed"
                          ? "No fully disbursed loans found"
                          : "No applications found"}
                      </td>
                    </tr>
                  ) : (
                    filtered.map((row) => {
                      const alreadyAdded = excludedSet.has(
                        String(row.Appl_No).trim(),
                      );

                      return (
                        <tr
                          key={`${row.Appl_No}-${row.Account_No ?? ""}`}
                          className={`border-t border-slate-100 text-slate-700 ${
                            alreadyAdded
                              ? "bg-slate-50 opacity-70"
                              : "hover:bg-slate-50"
                          }`}
                        >
                          <td className="px-3 py-2.5 font-semibold">
                            {row.Appl_No}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5">
                            {formatDate(row.Appl_Date)}
                          </td>
                          <td className="px-3 py-2.5">
                            {row.Loan_Product || "—"}
                          </td>
                          <td className="px-3 py-2.5">
                            {row.Member_Name || "—"}
                          </td>
                          <td className="px-3 py-2.5 text-right font-medium">
                            ₹{" "}
                            {Number(row.Sanc_Amt || 0).toLocaleString("en-IN")}
                          </td>
                          <td className="px-3 py-2.5 text-center">
                            <Button
                              type="button"
                              size="sm"
                              variant={alreadyAdded ? "outline" : "default"}
                              disabled={alreadyAdded}
                              onClick={() => handlePick(row)}
                              className="h-8 px-3 text-xs"
                            >
                              {alreadyAdded ? "Added" : "Select"}
                            </Button>
                          </td>
                        </tr>
                      );
                    })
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

export default ApplSearchDialog;
