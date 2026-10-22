"use client";

import { useState, useMemo, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CheckCircle,
} from "lucide-react";

import CollectorPayoutForm from "./CollectorPayoutForm";
import PayoutTable from "./PayoutTable";
import PostVoucherDialog from "./PostVoucherDialog";
import PreviewReport from "./PreviewReport";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { PageHeader } from "@/src/components/shared";
import ConfirmDeleteDialog from "@/src/common/ConfirmDeleteDialog";
import { useDeleteConfirm } from "@/src/hooks/use-delete-confirm";

const CollectorPayoutComponent = ({
  form,
  onSubmit,
  getAgentPayoutListApiCall,
  handelpostAgentPayoutApiCall,
  deleteAgentPayoutApiCall,
  getPayoutDetailsApiCall,
  loading,
}: {
  form: any;
  onSubmit: any;
  getAgentPayoutListApiCall: any;
  handelpostAgentPayoutApiCall?: (data: any) => void;
  deleteAgentPayoutApiCall: (row: any) => Promise<boolean>;
  getPayoutDetailsApiCall?: (agent_id: string, month: string, year: string) => void;
  loading?: boolean;
}) => {
  const [postVoucherOpen, setPostVoucherOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewMonth, setPreviewMonth] = useState<any>(null);
  const [previewYear, setPreviewYear] = useState<any>(null);
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState("Name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const payoutDelete = useDeleteConfirm<any>(deleteAgentPayoutApiCall);

  const raw: any[] = useSelector(
    (state: any) => state?.collectorPayoutSlice?.agentPayoutList || [],
  );

  const pagination = useSelector(
    (state: any) => state?.collectorPayoutSlice?.agentPayoutListPagination,
  );

  const payoutDetails = useSelector(
    (state: any) => state?.collectorPayoutSlice?.payoutDetails || [],
  );

  // ── Filter (client-side for search only) ────────────────────────────────
  const filtered = useMemo(() => {
    if (!search) return raw;

    const q = search.toLowerCase().trim();
    return raw.filter(
      (r) =>
        !q ||
        r.Name?.toLowerCase().includes(q) ||
        r.Agent_Code?.toLowerCase().includes(q) ||
        r.Agent_Rank?.toLowerCase?.().includes(q),
    );
  }, [raw, search]);

  const rows = filtered;

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleSearch = (v: string) => {
    setSearch(v);
    setPage(1);
  };

  // Fetch data when page changes
  useEffect(() => {
    const { branchId, search: searchVal, forMonth, forYear } = form.getValues();

    onSubmit(
      {
        branchId: branchId || "",
        search: searchVal || "",
        forMonth: forMonth || "",
        forYear: forYear || "",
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

  const handleViewVoucher = async (row: any) => {
    console.log("View Voucher:", row);
    if (getPayoutDetailsApiCall && row?.Agent_Id && row?.For_Month && row?.For_Year) {
      setPreviewMonth(row.For_Month);
      setPreviewYear(row.For_Year);
      await getPayoutDetailsApiCall(
        row.Agent_Id.toString(),
        row.For_Month.toString(),
        row.For_Year.toString()
      );
      setPreviewOpen(true);
    }
  };

  const handleOpenPostVoucher = (row: any) => {
    setSelectedRow(row);
    setPostVoucherOpen(true);
  };

  const handlePostVoucher = (data: any) => {
    console.log("Post Voucher data:", data);
    if (handelpostAgentPayoutApiCall) {
      handelpostAgentPayoutApiCall(data);
    }
    setPostVoucherOpen(false);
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
          border-color: #10b981;
          box-shadow: 0 0 0 3px #10b98140;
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
        .pg-btn.active { background: #10b981; border-color: #10b981; color: white; font-weight: 700; }
      `}</style>

      <div className="w-full h-full flex justify-between bg-[#fefefe] rounded-lg">
        <div className="flex flex-col justify-start rounded-lg border-2 p-2 w-full gap-5 overflow-hidden">
          <PageHeader
            eyebrow="Collector Management"
            title="Collector Payout"
            action={
              <div className="flex items-center gap-2.5 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 flex-shrink-0">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <div className="text-right">
                  <p className="text-[9px] text-emerald-600 font-bold uppercase tracking-widest">
                    Total Records
                  </p>
                  <p className="text-base font-bold text-emerald-700 leading-none font-mono">
                    {total}
                  </p>
                </div>
              </div>
            }
          />

          <ScrollArea className="w-full ">
            <div className="flex flex-col flex-1  gap-4">
              <div>
                <CollectorPayoutForm form={form} onSubmit={onSubmit} />
              </div>

              <div
                className="bg-white rounded-2xl border border-slate-100 overflow-hidden flex flex-col relative"
                style={{ boxShadow: "0 2px 16px #0000000d" }}
              >
                {/* Loader Overlay */}
                {loading && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-300 border-t-slate-600"></div>
                      <p className="text-sm text-slate-600 font-medium">
                        Loading...
                      </p>
                    </div>
                  </div>
                )}

                <PayoutTable
                  rows={rows}
                  page={currentPage}
                  PAGE_SIZE={pageSize}
                  sortKey={sortKey}
                  sortDir={sortDir}
                  onSort={toggleSort}
                  onViewVoucher={handleViewVoucher}
                  onPostVoucher={handleOpenPostVoucher}
                  onDelete={payoutDelete.requestDelete}
                  search={search}
                />

                {/* pagination section */}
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

      <PostVoucherDialog
        open={postVoucherOpen}
        onClose={() => setPostVoucherOpen(false)}
        row={selectedRow}
        onSubmit={handlePostVoucher}
      />

      <PreviewReport
        openDialog={previewOpen}
        setOpenDialog={setPreviewOpen}
        data={payoutDetails}
        forMonth={previewMonth}
        forYear={previewYear}
      />

      <ConfirmDeleteDialog
        open={payoutDelete.open}
        onOpenChange={payoutDelete.onOpenChange}
        onConfirm={payoutDelete.confirmDelete}
        loading={payoutDelete.deleting}
        title="Delete collector payout?"
        description="This payout record will be permanently removed."
        details={[
          { label: "Collector", value: payoutDelete.target?.Name },
          { label: "Code", value: payoutDelete.target?.Agent_Code },
          { label: "Payout For", value: payoutDelete.target?.Payout_Desc },
          { label: "Amount", value: payoutDelete.target?.Tot_Comm },
        ]}
      />
    </>
  );
};

export default CollectorPayoutComponent;
