import { useState, useMemo, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import {
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  MemberRow,
  membersPendingComponentProps,
} from "@/src/container/members/pending/PendingTypes";
import PendingForm from "./pendingForm";
import MemberUpdateDialog from "./MemberUpdateDialog";
import MembersTable from "./Memberstable";
import CollectorApproveRejectDialog from "./CollectorApproveRejectDialog";
import SuccessMessage from "@/src/common/SuccessMessage";
import MembershipReceipt from "./PreviewReport";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { PageHeader } from "@/src/components/shared";
import ConfirmDeleteDialog from "@/src/common/ConfirmDeleteDialog";
import { useDeleteConfirm } from "@/src/hooks/use-delete-confirm";

const MembersPendingComponent = ({
  form,
  onSubmit,
  updateMemberProfileApiCall,
  deleteMemberApiCall,
  approveRejectApiCall,
  showSuccessMessage,
  openSuccessMessage,
  setOpenSuccessMessage,
  loading,
  loadingUpdate,
  orgBranchId,
}: membersPendingComponentProps) => {
  const [selectedMember, setSelectedMember] = useState<MemberRow | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [selectedApproveMember, setSelectedApproveMember] =
    useState<MemberRow | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState<number>(1);
  const [sortKey, setSortKey] = useState("Adm_Date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [openPdf, setopenPdf] = useState(false);
  const skipPageFetchRef = useRef(true);
  const memberDelete = useDeleteConfirm<MemberRow>(deleteMemberApiCall);

  const raw: MemberRow[] = useSelector(
    (state: any) => state?.membersPendingSlice?.MembersPendingListData ?? [],
  );

  const pagination = useSelector(
    (state: any) => state?.membersPendingSlice?.MembersPendingListPagination,
  );

  const membershipReceiptData = useSelector(
    (state: any) => state?.membersPendingSlice?.MembershipReceiptData ?? [],
  );

  const handleOpenPdf = () => {
    setopenPdf(true);
  };

  // ── Filter + Sort (client-side for search only) ────────────────────────────────
  const filtered = useMemo(() => {
    if (!search) return raw;

    const q = search.toLowerCase().trim();
    return raw.filter(
      (r) =>
        !q ||
        r.Name?.toLowerCase().includes(q) ||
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

  // Fetch data when page changes (skip first mount — container default load handles it)
  useEffect(() => {
    if (skipPageFetchRef.current) {
      skipPageFetchRef.current = false;
      return;
    }

    const { formDate, toDate, branchId } = form.getValues();
    const formattedFormDate = formDate
      ? new Date(formDate).toISOString().split("T")[0]
      : "";
    const formattedToDate = toDate
      ? new Date(toDate).toISOString().split("T")[0]
      : "";

    const data = {
      formDate: formattedFormDate,
      toDate: formattedToDate,
      branchId: branchId || orgBranchId?.toString() || "",
      search: search || "",
    };
    onSubmit(data, page.toString());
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

  const handleApprove = (row: MemberRow) => {
    setSelectedApproveMember(row);
    setApproveDialogOpen(true);
  };

  const handleUpdate = (data: MemberRow) => {
    // toast.success(`✓ Updated ${data.Name}`);
    updateMemberProfileApiCall(data);
    setDialogOpen(false);
  };

  const handleApproveSubmit = (data: any) => {
    // toast.success(`✓ Approved ${selectedApproveMember?.Name}`);
    // console.log("Approve data:", data);

    approveRejectApiCall(data);

    setApproveDialogOpen(false);
    setSelectedApproveMember(null);
  };

  const handleApproveClose = () => {
    setApproveDialogOpen(false);
    setSelectedApproveMember(null);
  };

  const totalPages = pagination?.total_pages || 1;
  const pageSize = pagination?.page_size || 10;
  const total = pagination?.total || 0;
  const currentPage =
    typeof pagination?.page === "number" ? pagination?.page : page;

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
          box-shadow: 0 0 0 3px #fef3c740;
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

      <div className="flex h-full w-full bg-slate-50">
        <div className="flex min-h-0 w-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
          <PageHeader
            // eyebrow="Members Management"
            title="Pending Members"
            action={
              <div className="flex items-center gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 flex-shrink-0">
                <Users className="h-4 w-4 text-amber-500" />
                <div className="text-right">
                  <p className="text-[9px] text-amber-600 font-bold uppercase tracking-widest">
                    Awaiting
                  </p>
                  <p className="text-base font-bold text-amber-700 leading-none font-mono">
                    {total}
                  </p>
                </div>
              </div>
            }
          />

          {/* ── Body ── */}
          <ScrollArea className="w-full">
            {/* p-3 sm:p-5 lg:p-7 */}
            <div className="flex flex-col gap-4 p-3 sm:p-4">
              {/* Filter form */}
              <div>
                <PendingForm form={form} onSubmit={onSubmit} />
              </div>

              {/* Table card */}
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

               

                {/* ── MembersTable handles both desktop & mobile internally ── */}
                <MembersTable
                  rows={rows}
                  page={currentPage}
                  PAGE_SIZE={pageSize}
                  sortKey={sortKey}
                  sortDir={sortDir}
                  onSort={toggleSort}
                  onUpdate={handleOpenUpdate}
                  onApprove={handleApprove}
                  onDelete={memberDelete.requestDelete}
                  search={search}
                />

                {/* ── Pagination ── */}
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

                      {pageNums.map((n) => {
                        console.log("pageNums 2=", n);

                        return (
                          <button
                            key={n}
                            className={`pg-btn ${n === currentPage ? "active" : ""}`}
                            onClick={() => setPage(n)}
                          >
                            {n}
                          </button>
                        );
                      })}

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
        loadingUpdate={loadingUpdate}
      />

      <CollectorApproveRejectDialog
        open={approveDialogOpen}
        onClose={handleApproveClose}
        member={selectedApproveMember as any}
        onSubmit={handleApproveSubmit}
      />

      <ConfirmDeleteDialog
        open={memberDelete.open}
        onOpenChange={memberDelete.onOpenChange}
        onConfirm={memberDelete.confirmDelete}
        loading={memberDelete.deleting}
        title="Delete pending member?"
        description="This member application will be permanently removed."
        details={[
          { label: "Member No", value: memberDelete.target?.Member_Code },
          { label: "Name", value: memberDelete.target?.Name },
          { label: "Mobile", value: memberDelete.target?.Mobile },
          { label: "Branch", value: memberDelete.target?.Org_Br_Name },
        ]}
      />
      {/* <SuccessMessage
        showSuccessMessage={true}
        setShowSuccessMessage={() => {}}
        successMessage={"Membership approved successfully!"}
        showNextButton={true}
        // handleNextClick={handleOpenPdf}
        nextLabel="Generate PDF"
      /> */}
      <SuccessMessage
        showSuccessMessage={openSuccessMessage}
        setShowSuccessMessage={setOpenSuccessMessage}
        successMessage={showSuccessMessage}
        showNextButton={true}
        handleNextClick={handleOpenPdf}
        nextLabel="Generate PDF"
      />

      <MembershipReceipt
        openDialog={openPdf}
        setOpenDialog={setopenPdf}
        data={membershipReceiptData}
      />
      {/* <MembershipReceipt
        openDialog={true}
        setOpenDialog={() => {}}
        data={membershipReceiptData}
      /> */}
    </>
  );
};

export default MembersPendingComponent;
