"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CheckCircle,
} from "lucide-react";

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
  Details: string;
}
import ApprovedForm from "./approvedForm";
import MembersTable from "./Memberstable";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import PreviewReport from "./PreviewReport";
import PaymentReceipt from "./ReportPdf";
import TransactionReceipt from "./TransactionReceipt";
import { PageHeader } from "@/src/components/shared";
import ConfirmDeleteDialog from "@/src/common/ConfirmDeleteDialog";
import { useDeleteConfirm } from "@/src/hooks/use-delete-confirm";

const CollectionApprovedListComponent = ({
  form,
  onSubmit,
  loading,
  getApprvReceiptApiCall,
  deleteCollectionApiCall,
  previewReceiptOpen,
  setPreviewReceiptOpen,
  orgBranchId,
}: {
  form: any;
  onSubmit: any;
  loading: boolean;
  getApprvReceiptApiCall: any;
  deleteCollectionApiCall: (row: ReceiptRow) => Promise<boolean>;
  previewReceiptOpen: boolean;
  setPreviewReceiptOpen: (open: boolean) => void;
  orgBranchId: number | null;
}) => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState("Rec_Date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const skipPageFetchRef = useRef(true);
  const [printPayFor, setPrintPayFor] = useState("");
  const collectionDelete = useDeleteConfirm<ReceiptRow>(
    deleteCollectionApiCall,
  );

  // Handle print action
  const handlePrint = (row: ReceiptRow) => {
    setPrintPayFor(row.Pay_For || "");
    getApprvReceiptApiCall({
      type: row.Type_Cd.toString(),
      type_id: row.Type_Id.toString(),
      rec_id: row.Receipt_Id.toString(),
    });
  };

  const raw: ReceiptRow[] = useSelector(
    (state: any) => state?.collectionapprovedListSlice?.approvedList || [],
  );

  const pagination = useSelector(
    (state: any) => state?.collectionapprovedListSlice?.approvedListPagination,
  );

  // ── Filter + Sort (client-side for search only) ────────────────────────────────
  const filtered = useMemo(() => {
    if (!search) return raw;

    const q = search.toLowerCase().trim();
    return raw.filter((r) => {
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

  // Fetch data when page changes (skip first mount — container default load handles it)
  useEffect(() => {
    if (skipPageFetchRef.current) {
      skipPageFetchRef.current = false;
      return;
    }

    const { formDate, toDate, branchId, paymentId } = form.getValues();
    onSubmit(
      {
        formDate: formDate || "",
        toDate: toDate || "",
        branchId: branchId || orgBranchId?.toString() || "",
        paymentId: paymentId || "",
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
  const total =
    pagination?.total || pagination?.page_size * pagination?.total_pages || 0;
  const currentPage = pagination?.page || page;

  const pageNums = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => Math.abs(n - currentPage) <= 2,
  );

  const GenCollectReceiptData = useSelector(
    (state: any) => state.collectionapprovedListSlice.GenReceiptData,
  );

  const hasMemberReceipt = Boolean(
    GenCollectReceiptData?.mem_recpt &&
      GenCollectReceiptData.mem_recpt.length > 0,
  );
  const hasPolicyReceipt = Boolean(
    GenCollectReceiptData?.pol_recpt &&
      GenCollectReceiptData.pol_recpt.length > 0,
  );

  // Receipt types other than membership/policy come back under their own key
  // (or as a bare array/object), so pick the first non-empty receipt payload.
  const otherReceipt = useMemo(() => {
    if (hasMemberReceipt || hasPolicyReceipt || !GenCollectReceiptData) {
      return null;
    }
    if (Array.isArray(GenCollectReceiptData)) {
      return GenCollectReceiptData[0] ?? null;
    }
    if (typeof GenCollectReceiptData !== "object") return null;

    const values = Object.values(GenCollectReceiptData);
    const firstArray = values.find(
      (v) => Array.isArray(v) && v.length > 0,
    ) as any[] | undefined;
    if (firstArray) return firstArray[0];

    const isFlatRecord = values.some(
      (v) => v !== null && v !== undefined && typeof v !== "object",
    );
    if (isFlatRecord) return GenCollectReceiptData;

    return (
      values.find((v) => v && typeof v === "object" && !Array.isArray(v)) ??
      null
    );
  }, [GenCollectReceiptData, hasMemberReceipt, hasPolicyReceipt]);

  const otherReceiptTitle = printPayFor
    ? /receipt/i.test(printPayFor)
      ? printPayFor
      : `${printPayFor} Receipt`
    : "Payment Receipt";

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
            title="Approved List"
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
            <div className="flex flex-col flex-1  gap-4">
              <div>
                <ApprovedForm
                  form={form}
                  onSubmit={(data: any) => {
                    setPage(1);
                    skipPageFetchRef.current = true;
                    onSubmit(data, "1");
                  }}
                />
              </div>

              <div
                className="bg-white rounded-2xl border border-slate-100 overflow-hidden flex flex-col relative"
                style={{ boxShadow: "0 2px 16px #0000000d" }}
              >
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
                  onPrint={handlePrint}
                  onDelete={collectionDelete.requestDelete}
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

      {previewReceiptOpen && (
        <>
          {hasMemberReceipt && (
            <PreviewReport
              openDialog={previewReceiptOpen}
              setOpenDialog={setPreviewReceiptOpen}
              data={GenCollectReceiptData.mem_recpt[0]}
            />
          )}
          {hasPolicyReceipt && (
            <PaymentReceipt
              openDialog={previewReceiptOpen}
              setOpenDialog={setPreviewReceiptOpen}
              receiptType="policy"
              data={GenCollectReceiptData.pol_recpt[0]}
            />
          )}
          {otherReceipt && (
            <TransactionReceipt
              openDialog={previewReceiptOpen}
              setOpenDialog={setPreviewReceiptOpen}
              title={otherReceiptTitle}
              data={otherReceipt}
            />
          )}
        </>
      )}

      <ConfirmDeleteDialog
        open={collectionDelete.open}
        onOpenChange={collectionDelete.onOpenChange}
        onConfirm={collectionDelete.confirmDelete}
        loading={collectionDelete.deleting}
        title="Delete approved collection?"
        description="This approved collection entry and its posted transaction will be permanently removed."
        details={[
          { label: "Receipt ID", value: collectionDelete.target?.Receipt_Id },
          { label: "Payment For", value: collectionDelete.target?.Pay_For },
          {
            label: "Amount",
            value: collectionDelete.target
              ? `₹${collectionDelete.target.Recpt_Amount}`
              : "",
          },
          { label: "Payment Mode", value: collectionDelete.target?.Pay_Mode },
        ]}
      />
    </>
  );
};

export default CollectionApprovedListComponent;
