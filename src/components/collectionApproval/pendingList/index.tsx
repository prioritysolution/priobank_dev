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

// Receipt data interface
interface ReceiptRow {
  Receipt_Id: number;
  Type_Cd: number;
  Type_Id: number;
  Rec_Date: string;
  Pay_For: string;
  Recpt_Amount: string;
  Pay_Mode: string;
  Ref_TNo: string | null;
  Branch_Name: string;
  Details: string;
}
import ApprovedForm from "./approvedForm";
// import MemberUpdateDialog from "../pending/MemberUpdateDialog";
import MembersTable from "./Memberstable";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import CollectorApproveRejectDialog from "./CollectorApproveRejectDialog";
import PreviewReport from "./PreviewReport";
import ReportPdf from "./ReportPdf";
import SuccessMessage from "@/src/common/SuccessMessage";
import getCookieData from "@/src/utils/getCookieData";
import { useCollectionpendingList } from "@/src/container/collectionApproval/pendingList/Hooks";
import { PageHeader } from "@/src/components/shared";
import ConfirmDeleteDialog from "@/src/common/ConfirmDeleteDialog";
import { useDeleteConfirm } from "@/src/hooks/use-delete-confirm";

const CollectionpendingListComponent = ({
  form,
  onSubmit,

  apprvPaymentApiCall,
  deleteCollectionApiCall,
  showSuccessMessage,
  openSuccessMessage,
  setOpenSuccessMessage,
  loading,
}: {
  form: any;
  onSubmit: any;

  apprvPaymentApiCall: (data: any) => void;
  deleteCollectionApiCall: (row: ReceiptRow) => Promise<boolean>;
  showSuccessMessage: string;
  openSuccessMessage: boolean;
  setOpenSuccessMessage: React.Dispatch<React.SetStateAction<boolean>>;
  loading: boolean;
}) => {
  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptRow | null>(
    null,
  );
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [previewReceiptOpen, setPreviewReceiptOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState("Rec_Date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const collectionDelete = useDeleteConfirm<ReceiptRow>(
    deleteCollectionApiCall,
  );

  const raw: ReceiptRow[] = useSelector(
    (state: any) => state?.collectionpendingListSlice?.pendingList || [],
  );

  const pagination = useSelector(
    (state: any) => state?.collectionpendingListSlice?.approvedListPagination,
  );

  console.log("pagination=", pagination);

  const GenCollectReceiptData = useSelector(
    (state: any) => state?.collectionpendingListSlice?.GenReceiptData || [],
  );
  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);

  const { GetPendingListApiCall } = useCollectionpendingList();

  useEffect(() => {
    if (typeof window !== undefined) {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");

      // Convert to string and provide fallback
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  useEffect(() => {
    if (orgBranchId) {
      GetPendingListApiCall(orgBranchId.toString(), null, null, null, "1");
    }
  }, [orgBranchId]);

  // ── Filter + Sort (client-side for search only) ────────────────────────────────
  const filtered = useMemo(() => {
    if (!search) return raw;

    const q = search.toLowerCase().trim();
    return raw.filter((r) => {
      // Parse details to get member info
      let details = null;
      try {
        details = JSON.parse(r.Details);
        details = Array.isArray(details) ? details[0] : details;
      } catch {
        // Ignore JSON parse errors
      }

      return (
        !q ||
        r.Pay_For?.toLowerCase().includes(q) ||
        r.Pay_Mode?.toLowerCase().includes(q) ||
        r.Ref_TNo?.toLowerCase().includes(q) ||
        r.Recpt_Amount?.includes(q) ||
        details?.Name?.toLowerCase().includes(q) ||
        details?.Code?.toLowerCase().includes(q) ||
        details?.Mobile?.includes(q)
      );
    });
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

  const handleCollectReceipt = (row: ReceiptRow) => {
    setSelectedReceipt(row);
    setApproveDialogOpen(true);
  };

  const handleApproveReject = (data: any) => {
    console.log("Approve/Reject data:", data);
    // Call the API with the submitted data
    apprvPaymentApiCall(data);
    setApproveDialogOpen(false);
  };

  const handleOpenPdf = () => {
    setPreviewReceiptOpen(true);
    setOpenSuccessMessage(false);
  };

  const totalPages = pagination?.total_pages || 1;
  const pageSize = pagination?.page_size || 10;
  // Calculate total based on current page data and pagination info
  const total =
    pagination?.total ||
    (pagination?.page === totalPages && raw.length < pageSize
      ? (totalPages - 1) * pageSize + raw.length
      : totalPages * pageSize);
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
            eyebrow="Collection Management"
            title="Pending List"
            action={
              <div className="flex items-center gap-2.5 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 flex-shrink-0">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <div className="text-right">
                  <p className="text-[9px] text-emerald-600 font-bold uppercase tracking-widest">
                    Pending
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

                <MembersTable
                  rows={rows}
                  page={currentPage}
                  PAGE_SIZE={pageSize}
                  sortKey={sortKey}
                  sortDir={sortDir}
                  onSort={toggleSort}
                  onUpdate={() => {}}
                  // onApprove={() => {}}
                  onCollectReceipt={handleCollectReceipt}
                  onDelete={collectionDelete.requestDelete}
                  search={search}
                />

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

      <CollectorApproveRejectDialog
        open={approveDialogOpen}
        onClose={() => setApproveDialogOpen(false)}
        receipt={selectedReceipt}
        onSubmit={handleApproveReject}
      />
      <ConfirmDeleteDialog
        open={collectionDelete.open}
        onOpenChange={collectionDelete.onOpenChange}
        onConfirm={collectionDelete.confirmDelete}
        loading={collectionDelete.deleting}
        title="Delete pending collection?"
        description="This pending collection entry will be permanently removed."
        details={[
          { label: "Receipt ID", value: collectionDelete.target?.Receipt_Id },
          { label: "Payment For", value: collectionDelete.target?.Pay_For },
          {
            label: "Amount",
            value: collectionDelete.target
              ? `₹${collectionDelete.target.Recpt_Amount}`
              : "",
          },
          { label: "Branch", value: collectionDelete.target?.Branch_Name },
        ]}
      />
      <SuccessMessage
        showSuccessMessage={openSuccessMessage}
        setShowSuccessMessage={setOpenSuccessMessage}
        successMessage={showSuccessMessage}
        showNextButton={true}
        handleNextClick={handleOpenPdf}
        nextLabel="Generate PDF"
      />

      {previewReceiptOpen && GenCollectReceiptData && (
        <>
          {GenCollectReceiptData.mem_recpt &&
            GenCollectReceiptData.mem_recpt.length > 0 && (
              <PreviewReport
                openDialog={previewReceiptOpen}
                setOpenDialog={setPreviewReceiptOpen}
                data={GenCollectReceiptData.mem_recpt[0]}
              />
            )}
          {GenCollectReceiptData.pol_recpt &&
            GenCollectReceiptData.pol_recpt.length > 0 && (
              <ReportPdf
                openDialog={previewReceiptOpen}
                setOpenDialog={setPreviewReceiptOpen}
                receiptType="policy"
                data={GenCollectReceiptData.pol_recpt[0]}
              />
            )}
        </>
      )}
    </>
  );
};

export default CollectionpendingListComponent;
