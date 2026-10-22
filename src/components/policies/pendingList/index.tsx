"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { format } from "date-fns";
import {
  FileText,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  User,
} from "lucide-react";
import toast from "react-hot-toast";

// import PendingForm from "./pendingForm";
// import PoliciesTable from "./PoliciesTable";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import PendingForm from "./pendingForm";
import PoliciesTable from "./PoliciesTable";
import { Loader2 } from "lucide-react";
import { PageHeader } from "@/src/components/shared";
import ConfirmDeleteDialog from "@/src/common/ConfirmDeleteDialog";
import { useDeleteConfirm } from "@/src/hooks/use-delete-confirm";

const PendingListComponent = ({
  form,
  onSubmit,
  onApproveReject,
  onUpdate,
  deletePolicyApiCall,
  loading,
  loadingUpdate,
  orgBranchId,
}: {
  form: any;
  onSubmit: any;
  onApproveReject: (data: {
    policyId: number;
    operationMode: "Approved" | "Rejected";
    remarks?: string;
  }) => void;
  onUpdate: (data: any) => void;
  deletePolicyApiCall: (row: any) => Promise<boolean>;
  loading: boolean;
  loadingUpdate: boolean;
  orgBranchId: number | null;
}) => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState("Created_Date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const lastFetchedPageRef = useRef(page);
  const policyDelete = useDeleteConfirm<any>(deletePolicyApiCall);

  const raw: any[] = useSelector(
    (state: any) => state?.pendingListSlice?.pendingListData || [],
  );

 

  const pagination = useSelector(
    (state: any) => state?.pendingListSlice?.pendingListPagination,
  );

  // ── Filter + Sort (client-side for search only) ────────────────────────────────
  const filtered = useMemo(() => {
    if (!search) return raw;

    const q = search.toLowerCase().trim();
    return raw.filter(
      (r) =>
        !q ||
        r.Policy_No?.toLowerCase().includes(q) ||
        r.Member_Name?.toLowerCase().includes(q) ||
        r.Mobile?.includes(q) ||
        r.Policy_Type?.toLowerCase().includes(q) ||
        r.Branch_Name?.toLowerCase().includes(q),
    );
  }, [raw, search]);

  const rows = filtered;

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleSearch = (v: string) => {
    setSearch(v);
    setPage(1);
  };

  // Fetch data when page changes (skip first mount — container default load handles it)
  useEffect(() => {
    if (lastFetchedPageRef.current === page) return;
    lastFetchedPageRef.current = page;

    const { formDate, toDate, policyType, plan, branch } = form.getValues();

    const formattedFormDate = formDate
      ? format(new Date(formDate), "yyyy-MM-dd")
      : "";
    const formattedToDate = toDate
      ? format(new Date(toDate), "yyyy-MM-dd")
      : "";

    onSubmit(
      {
        formDate: formattedFormDate,
        toDate: formattedToDate,
        policyType: policyType || "",
        plan: plan || "",
        branch: branch || orgBranchId?.toString() || "",
        search: search || "",
      },
      page.toString(),
    );
  }, [page]);

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  };

  const totalPages = pagination?.total_pages || 1;
  const pageSize = pagination?.page_size || 10;
  const total = pagination?.total || 0;
  const currentPage = pagination?.page || page;

  const pageNums = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => Math.abs(n - currentPage) <= 2,
  );

  // ──────────────────────────────────────────────────────────────────────────
  return (
    <>
      <style>{`
        .search-input {
          padding: 8px 12px 8px 36px;
          border: 1.5px solid #e2e8f0;
          border-radius: 10px;
          font-size: 13px;
          color: #1e293b;
          background: #fafafa;
          outline: none;
          transition: border-color 150ms, box-shadow 150ms;
          width: 100%;
        }
        .search-input:focus {
          border-color: #f59e0b;
          box-shadow: 0 0 0 3px #f59e0b40;
          background: white;
        }
        .search-input::placeholder { color: #94a3b8; }

        .pg-btn {
          width: 32px; height: 32px;
          border-radius: 8px; border: 1.5px solid #e2e8f0;
          background: white;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; color: #64748b;
          transition: all 120ms;
          font-size: 12px; font-weight: 600;
        }
        .pg-btn:hover:not(:disabled) { background: #f8fafc; border-color: #cbd5e1; color: #1e293b; }
        .pg-btn:disabled { opacity: .35; cursor: not-allowed; }
        .pg-btn.active { background: #f59e0b; border-color: #f59e0b; color: white; font-weight: 700; }
      `}</style>

      <div className="w-full h-full flex justify-between bg-[#fefefe] rounded-lg">
        <div className="flex flex-col justify-start rounded-lg border-2 p-2 w-full gap-5 overflow-hidden">
          <PageHeader
            // eyebrow="Policy Management"
            title="Pending Policies"
            action={
              <div className="flex items-center gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 shrink-0">
                <Clock className="h-4 w-4 text-amber-500" />
                <div className="text-right">
                  <p className="text-[9px] text-amber-600 font-bold uppercase tracking-widest">
                    Pending
                  </p>
                  <p className="text-base font-bold text-amber-700 leading-none font-mono">
                    {total}
                  </p>
                </div>
              </div>
            }
          />

          <ScrollArea className="w-full ">
            {/* p-1 sm:p-5 lg:p-7 */}
            <div className="flex flex-col flex-1  gap-4">
              <div
              // className="bg-white rounded-2xl border border-slate-100 p-2 sm:p-5"
              // style={{ boxShadow: "0 2px 12px #0000000a" }}
              >
                <PendingForm form={form} onSubmit={onSubmit} />
              </div>

              <div
                className="bg-white rounded-2xl border border-slate-100 overflow-hidden flex flex-col relative min-h-100"
                style={{ boxShadow: "0 2px 16px #0000000d" }}
              >
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 text-amber-500 animate-spin mb-3" />
                    <p className="text-sm text-slate-500 font-medium">
                      Loading policies...
                    </p>
                  </div>
                ) : (
                  <PoliciesTable
                    rows={rows}
                    page={currentPage}
                    PAGE_SIZE={pageSize}
                    sortKey={sortKey}
                    sortDir={sortDir}
                    onSort={toggleSort}
                    search={search}
                    onApproveReject={onApproveReject}
                    onUpdate={onUpdate}
                    onDelete={policyDelete.requestDelete}
                    loading={loading}
                    loadingUpdate={loadingUpdate}
                  />
                )}

                {/* pagination section  */}
                {pagination && total > pageSize && (
                  <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4 border-t border-slate-100 flex-wrap">
                    <p className="text-xs text-slate-400 font-medium whitespace-nowrap">
                      Showing{" "}
                      <span className="text-slate-700 font-bold">
                        {(currentPage - 1) * pageSize + 1}–
                        {Math.min(currentPage * pageSize, total)}
                      </span>{" "}
                      of{" "}
                      <span className="text-slate-700 font-bold">{total}</span>
                    </p>

                    <div className="flex items-center gap-1.5">
                      <button
                        className="pg-btn"
                        disabled={currentPage === 1}
                        onClick={() => setPage(1)}
                      >
                        <ChevronsLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        className="pg-btn"
                        disabled={currentPage === 1}
                        onClick={() => setPage((p) => p - 1)}
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>

                      {pageNums.map((n) => (
                        <button
                          key={n}
                          className={`pg-btn ${n === currentPage ? "active" : ""}`}
                          onClick={() => setPage(n)}
                        >
                          {n}
                        </button>
                      ))}

                      <button
                        className="pg-btn"
                        disabled={currentPage === totalPages}
                        onClick={() => setPage((p) => p + 1)}
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        className="pg-btn"
                        disabled={currentPage === totalPages}
                        onClick={() => setPage(totalPages)}
                      >
                        <ChevronsRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </ScrollArea>
        </div>
      </div>

      <ConfirmDeleteDialog
        open={policyDelete.open}
        onOpenChange={policyDelete.onOpenChange}
        onConfirm={policyDelete.confirmDelete}
        loading={policyDelete.deleting}
        title="Delete pending policy?"
        description="This pending policy will be permanently removed."
        details={[
          { label: "Policy No", value: policyDelete.target?.Policy_No },
          { label: "Member", value: policyDelete.target?.Name },
          { label: "Plan", value: policyDelete.target?.Plan_Name },
          { label: "Branch", value: policyDelete.target?.Branch_Name },
        ]}
      />
    </>
  );
};

export default PendingListComponent;
