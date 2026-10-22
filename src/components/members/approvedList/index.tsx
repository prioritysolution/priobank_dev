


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

import { MemberRow } from "@/src/container/members/approvedList/approvedListTypes";
import ApprovedForm from "./approvedForm";
// import MemberUpdateDialog from "../pending/MemberUpdateDialog";
import MembersTable from "./Memberstable";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { Button } from "@/src/components/ui/button";
import { PageHeader } from "@/src/components/shared";
import MemberUpdateDialog from "./MemberUpdateDialog";
import PreviewReport from "./PreviewReport";
import MemberToCollectorDialog from "./MemberToCollectorDialog";
import ConfirmDeleteDialog from "@/src/common/ConfirmDeleteDialog";
import { useDeleteConfirm } from "@/src/hooks/use-delete-confirm";

const ApprovedListComponent = ({
  form,
  onSubmit,
  genCollectReceiptApiCall,
  previewReceiptOpen,
  setPreviewReceiptOpen,
  handleUpdateMemberProfileApiCall,
  deleteMemberApiCall,
  loading,
  orgBranchId,
}: {
  form: any;
  onSubmit: any;
  genCollectReceiptApiCall: any;
  previewReceiptOpen: boolean;
  setPreviewReceiptOpen: (open: boolean) => void;
  handleUpdateMemberProfileApiCall: (data: MemberRow) => void;
  deleteMemberApiCall: (row: MemberRow) => Promise<boolean>;
  loading: boolean;
  orgBranchId: number | null;
}) => {
  const [selectedMember, setSelectedMember] = useState<MemberRow | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [collectorMember, setCollectorMember] = useState<MemberRow | null>(
    null,
  );
  const [collectorDialogOpen, setCollectorDialogOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState("Adm_Date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const skipPageFetchRef = useRef(true);
  const memberDelete = useDeleteConfirm<MemberRow>(deleteMemberApiCall);

  const raw: MemberRow[] = useSelector(
    (state: any) => state?.membersApprovedSlice?.MembersApprovedListData || [],
  );

  const pagination = useSelector(
    (state: any) => state?.membersApprovedSlice?.MembersApprovedListPagination,
  );

  const GenCollectReceiptData = useSelector(
    (state: any) => state?.membersApprovedSlice?.GenCollectReceiptData || [],
  );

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

    onSubmit(
      {
        formDate: formattedFormDate,
        toDate: formattedToDate,
        branchId: branchId || orgBranchId?.toString() || "",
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

  const handleOpenMemberToCollector = (row: MemberRow) => {
    setCollectorMember(row);
    setCollectorDialogOpen(true);
  };

  const handleUpdate = (data: MemberRow) => {
    // console.log("handleUpdate data=", data);
    handleUpdateMemberProfileApiCall(data);

    // toast.success(`✓ Updated ${data.Name}`);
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

      <div className="flex h-full w-full bg-slate-50">
        <div className="flex min-h-0 w-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
          <PageHeader
            // eyebrow="Members Management"
            title="Approved Members"
            action={
              <div className="flex shrink-0 items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <div className="text-right">
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-emerald-600">
                    Approved
                  </p>
                  <p className="font-mono text-base font-bold leading-none text-emerald-700">
                    {total}
                  </p>
                </div>
              </div>
            }
          />

          <ScrollArea className="min-h-0 w-full flex-1">
            <div className="flex flex-col gap-4 p-3 sm:p-4">
              <div>
                <ApprovedForm form={form} onSubmit={onSubmit} />
              </div>

              <div
                className="relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
              >
                {/* Loader Overlay */}
                {loading && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/80 backdrop-blur-sm">
                    <div className="flex flex-col items-center gap-3">
                      <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-primary"></div>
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
                  onUpdate={handleOpenUpdate}
                  // onApprove={() => {}}
                  onCollectReceipt={genCollectReceiptApiCall}
                  onMemberToCollector={handleOpenMemberToCollector}
                  onDelete={memberDelete.requestDelete}
                  search={search}
                />

                {/* pagination section  */}
                {pagination && total > pageSize && (
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-4 py-3.5 sm:px-5">
                    <p className="whitespace-nowrap text-xs font-medium text-slate-400">
                      Showing{" "}
                      <span className="font-semibold text-slate-700">
                        {(currentPage - 1) * pageSize + 1}–
                        {Math.min(currentPage * pageSize, total)}
                      </span>{" "}
                      of{" "}
                      <span className="font-semibold text-slate-700">{total}</span>
                    </p>

                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        disabled={currentPage === 1}
                        onClick={() => setPage(1)}
                        aria-label="First page"
                      >
                        <ChevronsLeft />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        disabled={currentPage === 1}
                        onClick={() => setPage((p) => p - 1)}
                        aria-label="Previous page"
                      >
                        <ChevronLeft />
                      </Button>

                      {pageNums.map((n) => (
                        <Button
                          key={n}
                          type="button"
                          variant={n === currentPage ? "default" : "outline"}
                          size="icon-sm"
                          onClick={() => setPage(n)}
                          aria-label={`Page ${n}`}
                        >
                          {n}
                        </Button>
                      ))}

                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        disabled={currentPage === totalPages}
                        onClick={() => setPage((p) => p + 1)}
                        aria-label="Next page"
                      >
                        <ChevronRight />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        disabled={currentPage === totalPages}
                        onClick={() => setPage(totalPages)}
                        aria-label="Last page"
                      >
                        <ChevronsRight />
                      </Button>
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
      <MemberToCollectorDialog
        open={collectorDialogOpen}
        onClose={() => setCollectorDialogOpen(false)}
        member={collectorMember}
        onSuccess={() => {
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
              branchId: branchId || orgBranchId?.toString() || "",
              search: search || "",
            },
            page.toString(),
          );
        }}
      />
      <ConfirmDeleteDialog
        open={memberDelete.open}
        onOpenChange={memberDelete.onOpenChange}
        onConfirm={memberDelete.confirmDelete}
        loading={memberDelete.deleting}
        title="Delete approved member?"
        description="This member will be permanently removed."
        details={[
          { label: "Member No", value: memberDelete.target?.Member_Code },
          { label: "Name", value: memberDelete.target?.Name },
          { label: "Mobile", value: memberDelete.target?.Mobile },
          { label: "Branch", value: memberDelete.target?.Org_Br_Name },
        ]}
      />
      {previewReceiptOpen && (
        <PreviewReport
          openDialog={previewReceiptOpen}
          setOpenDialog={setPreviewReceiptOpen}
          data={GenCollectReceiptData}
        />
      )}
    </>
  );
};

export default ApprovedListComponent;