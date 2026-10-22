"use client";

import { useState, useMemo, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CheckCircle,
  User,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  CollectReceiptDetail,
  MemberRow,
  ReceiptChoice,
} from "@/src/container/collectors/approvedList/approvedListTypes";
import ApprovedForm from "./approvedForm";
// import MemberUpdateDialog from "../pending/MemberUpdateDialog";
import MembersTable from "./Memberstable";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { PageHeader } from "@/src/components/shared";
import MemberUpdateDialog from "./MemberUpdateDialog";
import PreviewReport from "./PreviewReport";
import ReceiptChooserDialog from "./ReceiptChooserDialog";
import ConfirmDeleteDialog from "@/src/common/ConfirmDeleteDialog";
import { useDeleteConfirm } from "@/src/hooks/use-delete-confirm";

const ApprovedListComponent = ({
  form,
  onSubmit,
  genCollectReceiptApiCall,
  previewReceiptOpen,
  setPreviewReceiptOpen,
  receiptChooserOpen,
  setReceiptChooserOpen,
  receiptChoices,
  onReceiptChoice,
  handleUpdateCollectorProfileApiCall,
  deleteCollectorApiCall,
  loading,
}: {
  form: any;
  onSubmit: any;
  genCollectReceiptApiCall: any;
  previewReceiptOpen: boolean;
  setPreviewReceiptOpen: (open: boolean) => void;
  receiptChooserOpen: boolean;
  setReceiptChooserOpen: (open: boolean) => void;
  receiptChoices: ReceiptChoice[];
  onReceiptChoice: (recIds: number[]) => void;
  handleUpdateCollectorProfileApiCall: (data: any) => Promise<void>;
  deleteCollectorApiCall: (row: MemberRow) => Promise<boolean>;
  loading: boolean;
}) => {
  const [selectedMember, setSelectedMember] = useState<MemberRow | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState("Adm_Date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const collectorDelete = useDeleteConfirm<MemberRow>(deleteCollectorApiCall);

  const raw: MemberRow[] = useSelector(
    (state: any) =>
      state?.CollectorApprovedSlice?.MembersApprovedListData || [],
  );

  const pagination = useSelector(
    (state: any) =>
      state?.CollectorApprovedSlice?.MembersApprovedListPagination,
  );

  const GenCollectReceiptData: CollectReceiptDetail[] = useSelector(
    (state: any) => state?.CollectorApprovedSlice?.GenCollectReceiptData || [],
  );

  // ── Filter + Sort (client-side for search only) ────────────────────────────────
  const filtered = useMemo(() => {
    if (!search) return raw;

    const q = search.toLowerCase().trim();
    return raw.filter(
      (r) =>
        !q ||
        r.Name?.toLowerCase().includes(q) ||
        r.Agent_Code?.toLowerCase().includes(q) ||
        r.Member_Code?.toLowerCase().includes(q) ||
        r.Mobile?.includes(q) ||
        r.Agent_Name?.toLowerCase().includes(q) ||
        r.Org_Br_Name?.toLowerCase().includes(q),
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
    const { formDate, toDate, branchId } = form.getValues();
    const formattedFormDate = formDate
      ? new Date(formDate).toISOString().split("T")[0]
      : "";
    const formattedToDate = toDate
      ? new Date(toDate).toISOString().split("T")[0]
      : "";

    onSubmit(
      {
        formDate: formattedFormDate,
        toDate: formattedToDate,
        branchId: branchId || "",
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

  const handleOpenUpdate = (row: MemberRow) => {
    setSelectedMember(row);
    setDialogOpen(true);
  };

  const handleUpdate = (data: MemberRow) => {
    // toast.success(`✓ Updated ${data.Name}`);
    console.log("Update data:", data);
    handleUpdateCollectorProfileApiCall(data);

    // TODO: Add update API call
    setDialogOpen(false);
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
            // eyebrow="Collector Management"
            title="Approved Collectors"
            action={
              <div className="flex items-center gap-2.5 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 flex-shrink-0">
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

          {/* px-2 sm:px-10 2xl:px-5 */}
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

                {/* <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-2 sm:px-6 py-4 border-b border-slate-100">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                    <input
                      className="search-input"
                      placeholder="Search name, code, mobile…"
                      value={search}
                      onChange={(e) => handleSearch(e.target.value)}
                    />
                  </div>
                  {search && (
                    <p className="text-xs text-slate-500 font-medium whitespace-nowrap">
                      {filtered.length} result{filtered.length !== 1 ? "s" : ""}
                    </p>
                  )}
                </div> */}

                <MembersTable
                  rows={rows}
                  page={currentPage}
                  PAGE_SIZE={pageSize}
                  sortKey={sortKey}
                  sortDir={sortDir}
                  onSort={toggleSort}
                  onUpdate={handleOpenUpdate}
                  // onApprove={() => {}}
                  onCollectReceipt={genCollectReceiptApiCall}
                  onDelete={collectorDelete.requestDelete}
                  search={search}
                />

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

      <MemberUpdateDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        member={selectedMember}
        onUpdate={handleUpdate}
      />
      <ConfirmDeleteDialog
        open={collectorDelete.open}
        onOpenChange={collectorDelete.onOpenChange}
        onConfirm={collectorDelete.confirmDelete}
        loading={collectorDelete.deleting}
        title="Delete approved collector?"
        description="This collector will be permanently removed."
        details={[
          { label: "Agent Code", value: collectorDelete.target?.Agent_Code },
          { label: "Name", value: collectorDelete.target?.Name },
          { label: "Mobile", value: collectorDelete.target?.Mobile },
          { label: "Branch", value: collectorDelete.target?.Org_Br_Name },
        ]}
      />
      {receiptChooserOpen && (
        <ReceiptChooserDialog
          open={receiptChooserOpen}
          onOpenChange={setReceiptChooserOpen}
          options={receiptChoices}
          onPrint={onReceiptChoice}
        />
      )}
      {previewReceiptOpen && (
        <PreviewReport
          openDialog={previewReceiptOpen}
          setOpenDialog={setPreviewReceiptOpen}
          receipts={GenCollectReceiptData}
        />
      )}
    </>
  );
};

export default ApprovedListComponent;
