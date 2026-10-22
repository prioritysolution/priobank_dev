"use client";

import { useState, useMemo, useEffect } from "react";
import { useSelector } from "react-redux";
import { format } from "date-fns";
import {
  FileText,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CheckCircle,
  User,
  Loader2,
} from "lucide-react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/src/components/ui/pagination";
import toast from "react-hot-toast";

import { ScrollArea } from "@/src/components/ui/scroll-area";
import ApprovedForm from "./approvedForm";
import PoliciesTable from "./PoliciesTable";
import PreviewReport from "./PreviewReport";
import getCookieData from "@/src/utils/getCookieData";
import { useApprovedList } from "@/src/container/policies/approvedList/Hooks";
import { PageHeader } from "@/src/components/shared";
import ConfirmDeleteDialog from "@/src/common/ConfirmDeleteDialog";
import { useDeleteConfirm } from "@/src/hooks/use-delete-confirm";

const ApprovedListComponent = ({
  form,
  onSubmit,
  handelgenPolicyReceiptApiCall,
  onUpdate,
  deletePolicyApiCall,
  loading,
  loadingUpdate,
}: {
  form: any;
  onSubmit: any;
  handelgenPolicyReceiptApiCall: (recid: string | number) => void;
  onUpdate: (data: any) => void;
  deletePolicyApiCall: (row: any) => Promise<boolean>;
  loading: boolean;
  loadingUpdate: boolean;
}) => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState("Created_Date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [previewReceiptOpen, setPreviewReceiptOpen] = useState(false);
  const [showLoader, setShowLoader] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const policyDelete = useDeleteConfirm<any>(deletePolicyApiCall);

  // Show loader after 200ms delay to avoid flickering for fast loads
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    console.log("ApprovedList loading state:", loading);

    if (loading) {
      timeoutId = setTimeout(() => {
        console.log("Showing loader after 200ms delay");
        setShowLoader(true);
      }, 200);
    } else {
      console.log("Hiding loader immediately");
      setShowLoader(false);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [loading]);

  const raw: any[] = useSelector(
    (state: any) => state?.PoliciesApprovedListSlice?.activePolListData || [],
  );

  // console.log("raw=", raw);

  const pagination = useSelector(
    (state: any) => state?.PoliciesApprovedListSlice?.pendingListPagination,
  );

  console.log("pagination=", pagination);

  const policyReceiptData = useSelector(
    (state: any) => state?.PoliciesApprovedListSlice?.PolicyReceipt,
  );

  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window !== undefined) {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");

      // Convert to string and provide fallback
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  // Handle initial loading state - show loader for 1 second on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  // const { getActivePolListApiCALL } = useApprovedList();

  // useEffect(() => {
  //   if (orgBranchId) {
  //     getActivePolListApiCALL(
  //       orgBranchId.toString(),
  //       null,
  //       null,
  //       null,
  //       "0",
  //       "0",
  //       "1",
  //     );
  //   }
  // }, [orgBranchId]);

  const handleGenerateReceiptAndOpenDialog = async (recid: string | number) => {
    await handelgenPolicyReceiptApiCall(recid);
    setPreviewReceiptOpen(true);
  };

  // ── Filter + Sort (client-side for search only) ────────────────────────────────
  const filtered = useMemo(() => {
    if (!search) return raw;

    const q = search.toLowerCase().trim();
    return raw.filter(
      (r) =>
        !q ||
        r.Policy_No?.toLowerCase().includes(q) ||
        r.Name?.toLowerCase().includes(q) ||
        r.Mobile?.includes(q) ||
        r.Type_Name?.toLowerCase().includes(q) ||
        r.Branch_Name?.toLowerCase().includes(q),
    );
  }, [raw, search]);

  const rows = filtered;

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleSearch = (v: string) => {
    setSearch(v);
    setPage(1);
  };

  // Fetch data when page, search, or sort changes (but not on initial load)
  useEffect(() => {
    // Don't call API on initial load - container handles that
    if (
      page === 1 &&
      !search &&
      sortKey === "Created_Date" &&
      sortDir === "desc"
    ) {
      return;
    }

    const { formDate, toDate, typeId, branchId } = form.getValues();

    console.log("useEffect form values (subsequent calls):", {
      formDate,
      toDate,
      typeId,
      branchId,
      page,
      orgBranchId,
    });

    const formattedFormDate = formDate
      ? format(new Date(formDate), "yyyy-MM-dd")
      : "";
    const formattedToDate = toDate
      ? format(new Date(toDate), "yyyy-MM-dd")
      : "";

    console.log("Formatted dates:", { formattedFormDate, formattedToDate });

    onSubmit(
      {
        formDate: formattedFormDate,
        toDate: formattedToDate,
        typeId: typeId || "",
        branchId: branchId || "",
        search: search || "",
      },
      page.toString(),
    );
  }, [page, search, sortKey, sortDir, onSubmit]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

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
  const currentPage = page; // Use local page state instead of pagination data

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
          border-color: #10b981;
          box-shadow: 0 0 0 3px #10b98140;
          background: white;
        }
        .search-input::placeholder { color: #94a3b8; }

        /* Hide scrollbar for pagination overflowing on mobile */
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none; /* IE and Edge */
          scrollbar-width: none; /* Firefox */
        }
      `}</style>

      <div className="w-full h-full flex justify-between bg-[#fefefe] rounded-lg">
        <div className="flex flex-col justify-start  rounded-lg border-2 p-2 w-full gap-5 overflow-hidden">
          <PageHeader
            // eyebrow="Policy Management"
            title="Approved Policies"
            action={
              <div className="flex items-center gap-2.5 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 shrink-0">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <div className="text-right">
                  <p className="text-[9px] text-emerald-600 font-bold uppercase tracking-widest">
                    Approved
                  </p>
                  <p className="text-base font-bold text-emerald-700 leading-none font-mono">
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
                <ApprovedForm form={form} onSubmit={onSubmit} />
              </div>

              <div
                className="bg-white rounded-2xl border border-slate-100 overflow-hidden flex flex-col relative min-h-100"
                style={{ boxShadow: "0 2px 16px #0000000d" }}
              >
                {showLoader ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 text-green-500 animate-spin mb-3" />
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
                    onGenerateReceipt={handleGenerateReceiptAndOpenDialog}
                    onUpdate={onUpdate}
                    onDelete={policyDelete.requestDelete}
                    loading={showLoader || isInitialLoading}
                    loadingUpdate={loadingUpdate}
                  />
                )}

                {/* pagination section  */}
                {pagination && total > pageSize && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-3 sm:px-6 bg-white border-t border-slate-100 w-full">
                    <div className="text-sm text-slate-500 text-center sm:text-left shrink-0">
                      Showing{" "}
                      <span className="font-semibold text-slate-800">
                        {(currentPage - 1) * pageSize + 1}
                      </span>{" "}
                      to{" "}
                      <span className="font-semibold text-slate-800">
                        {Math.min(currentPage * pageSize, total)}
                      </span>{" "}
                      of{" "}
                      <span className="font-semibold text-slate-800">
                        {total}
                      </span>
                    </div>

                    <div className="w-full sm:w-auto overflow-x-auto no-scrollbar">
                      <Pagination className="justify-center sm:justify-end">
                        <PaginationContent className="flex-nowrap gap-1">
                          <PaginationItem>
                            <PaginationPrevious
                              onClick={() =>
                                currentPage > 1 &&
                                handlePageChange(currentPage - 1)
                              }
                              className={
                                currentPage === 1
                                  ? "opacity-50 cursor-not-allowed pointer-events-none text-slate-400"
                                  : "cursor-pointer text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                              }
                            />
                          </PaginationItem>

                          {currentPage > 2 && (
                            <PaginationItem>
                              <PaginationLink
                                onClick={() => handlePageChange(1)}
                                className="cursor-pointer text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700 border-transparent"
                              >
                                1
                              </PaginationLink>
                            </PaginationItem>
                          )}

                          {currentPage > 3 && (
                            <PaginationItem>
                              <PaginationEllipsis className="text-slate-400" />
                            </PaginationItem>
                          )}

                          {Array.from({ length: totalPages }, (_, i) => i + 1)
                            .filter((n) => Math.abs(n - currentPage) <= 1)
                            .map((n) => (
                              <PaginationItem key={n}>
                                <PaginationLink
                                  onClick={() => handlePageChange(n)}
                                  isActive={n === currentPage}
                                  className={
                                    n === currentPage
                                      ? "bg-emerald-500 text-white hover:bg-emerald-600 hover:text-white border-emerald-500 shadow-sm"
                                      : "cursor-pointer text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700 border-transparent"
                                  }
                                >
                                  {n}
                                </PaginationLink>
                              </PaginationItem>
                            ))}

                          {currentPage < totalPages - 2 && (
                            <PaginationItem>
                              <PaginationEllipsis className="text-slate-400" />
                            </PaginationItem>
                          )}

                          {currentPage < totalPages - 1 && (
                            <PaginationItem>
                              <PaginationLink
                                onClick={() => handlePageChange(totalPages)}
                                className="cursor-pointer text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700 border-transparent"
                              >
                                {totalPages}
                              </PaginationLink>
                            </PaginationItem>
                          )}

                          <PaginationItem>
                            <PaginationNext
                              onClick={() =>
                                currentPage < totalPages &&
                                handlePageChange(currentPage + 1)
                              }
                              className={
                                currentPage === totalPages
                                  ? "opacity-50 cursor-not-allowed pointer-events-none text-slate-400"
                                  : "cursor-pointer text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                              }
                            />
                          </PaginationItem>
                        </PaginationContent>
                      </Pagination>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </ScrollArea>
        </div>
      </div>
      {previewReceiptOpen && (
        <PreviewReport
          openDialog={previewReceiptOpen}
          setOpenDialog={setPreviewReceiptOpen}
          receiptType="policy"
          data={policyReceiptData}
        />
      )}

      <ConfirmDeleteDialog
        open={policyDelete.open}
        onOpenChange={policyDelete.onOpenChange}
        onConfirm={policyDelete.confirmDelete}
        loading={policyDelete.deleting}
        title="Delete approved policy?"
        description="This approved policy will be permanently removed."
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

export default ApprovedListComponent;
