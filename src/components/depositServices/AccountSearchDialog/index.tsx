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
import toast from "react-hot-toast";
import { getAccountLookupApi } from "./accountLookupApi";

export type DepositAccountRow = {
  Account_Id?: number | string;
  Account_No: string;
  Open_Date?: string;
  Product_Id?: number | string;
  Prod_Name?: string;
  Member_Code?: string;
  Member_Name?: string;
  Member_Code_Name?: string;
  Cur_Balance?: string | number;
  Branch_Id?: number | string;
  Ac_Status?: number | string;
};

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  onSelect: (row: DepositAccountRow) => void;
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

const formatMoney = (value?: string | number | null) => {
  if (value === null || value === undefined || value === "") return "—";
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);
  return `₹ ${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const normalizeRows = (details: any): DepositAccountRow[] => {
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
          row.Account_No),
    )
    .map((row: any) => ({
      Account_Id: row.Account_Id,
      Account_No: String(row.Account_No ?? "").trim(),
      Open_Date: row.Open_Date,
      Product_Id: row.Product_Id,
      Prod_Name: row.Prod_Name || "",
      Member_Code: row.Member_Code || "",
      Member_Name: row.Member_Name || "",
      Member_Code_Name:
        row.Member_Code_Name ||
        [row.Member_Code, row.Member_Name].filter(Boolean).join(" - "),
      Cur_Balance: row.Cur_Balance,
      Branch_Id: row.Branch_Id,
      Ac_Status: row.Ac_Status,
    }))
    .filter((row) => row.Account_No);
};

const AccountSearchDialog = ({ open, setOpen, onSelect }: Props) => {
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [rows, setRows] = useState<DepositAccountRow[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (open) {
      setKeyword("");
      setRows([]);
      setHasSearched(false);
      setLoading(false);
    }
  }, [open]);

  const handleSearch = async () => {
    const q = keyword.trim();
    setLoading(true);
    setHasSearched(true);

    try {
      const res = await getAccountLookupApi(q || undefined);
      const message = res?.data?.message;
      const details = res?.data?.details;

      if (
        res?.status === 200 &&
        (message === "Data Found" || message === "Success")
      ) {
        let list = normalizeRows(details);

        if (q && !/^\d+$/.test(q)) {
          const lower = q.toLowerCase();
          list = list.filter(
            (r) =>
              r.Account_No?.toLowerCase().includes(lower) ||
              r.Member_Name?.toLowerCase().includes(lower) ||
              r.Member_Code?.toLowerCase().includes(lower) ||
              r.Member_Code_Name?.toLowerCase().includes(lower) ||
              r.Prod_Name?.toLowerCase().includes(lower),
          );
        }

        setRows(list);
        if (list.length === 0) {
          toast.error(
            typeof details === "string" ? details : "No accounts found",
          );
        }
      } else {
        setRows([]);
        toast.error(
          typeof details === "string"
            ? details
            : message || "Failed to load accounts",
        );
      }
    } catch (error: any) {
      setRows([]);
      toast.error(
        error?.response?.data?.details || "Failed to load accounts",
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
        r.Account_No?.toLowerCase().includes(q) ||
        r.Member_Name?.toLowerCase().includes(q) ||
        r.Member_Code?.toLowerCase().includes(q) ||
        r.Member_Code_Name?.toLowerCase().includes(q) ||
        r.Prod_Name?.toLowerCase().includes(q),
    );
  }, [rows, keyword]);

  const handlePick = (row: DepositAccountRow) => {
    onSelect(row);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="flex w-[calc(100vw-24px)] max-h-[92vh] max-w-[96vw] flex-col gap-0 overflow-hidden rounded-xl p-4 sm:max-w-2xl sm:p-5 lg:max-w-4xl lg:p-6">
        <DialogHeader className="shrink-0">
          <DialogTitle className="text-center text-lg font-medium sm:text-xl">
            Account Search
          </DialogTitle>
        </DialogHeader>

        <Divider className="my-2 shrink-0" />

        <div className="flex min-h-0 min-w-0 flex-col gap-4 py-2">
          <div className="grid min-w-0 shrink-0 grid-cols-[minmax(0,1fr)_auto] items-end gap-2.5">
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
                placeholder="Account No / Member / Product"
                className="h-10"
              />
            </div>
            <Button type="button" onClick={handleSearch} className="h-10 px-5">
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <IoSearch className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">Search</span>
            </Button>
          </div>

          <Divider className="shrink-0" />

          <div className="min-w-0 overflow-hidden rounded-xl border border-slate-200">
            <div className="max-h-[50vh] overflow-x-auto overflow-y-auto overscroll-contain">
              <table className="w-full min-w-[720px] table-fixed text-left text-sm">
                <colgroup>
                  <col className="w-[120px]" />
                  <col className="w-[110px]" />
                  <col className="w-[140px]" />
                  <col />
                  <col className="w-[120px]" />
                  <col className="w-[90px]" />
                </colgroup>
                <thead className="sticky top-0 z-10 bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5">Account No</th>
                    <th className="px-3 py-2.5">Open Date</th>
                    <th className="px-3 py-2.5">Product</th>
                    <th className="px-3 py-2.5">Member</th>
                    <th className="px-3 py-2.5 text-right">Balance</th>
                    <th className="px-3 py-2.5 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-3 py-10 text-center">
                        <div className="flex items-center justify-center gap-2 text-slate-400">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Loading accounts...
                        </div>
                      </td>
                    </tr>
                  ) : !hasSearched ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-3 py-10 text-center text-slate-400"
                      >
                        Search to load accounts
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-3 py-10 text-center text-slate-400"
                      >
                        No accounts found
                      </td>
                    </tr>
                  ) : (
                    filtered.map((row) => (
                      <tr
                        key={`${row.Account_Id ?? row.Account_No}`}
                        className="border-t border-slate-100 text-slate-700 hover:bg-slate-50"
                      >
                        <td className="truncate px-3 py-2.5 font-semibold">
                          {row.Account_No}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          {formatDate(row.Open_Date)}
                        </td>
                        <td className="truncate px-3 py-2.5">
                          {row.Prod_Name || "—"}
                        </td>
                        <td className="truncate px-3 py-2.5">
                          {row.Member_Code_Name || row.Member_Name || "—"}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-right font-medium">
                          {formatMoney(row.Cur_Balance)}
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

export default AccountSearchDialog;
