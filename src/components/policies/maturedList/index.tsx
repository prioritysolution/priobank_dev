"use client";

import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { format } from "date-fns";
import { CalendarCheck2, Loader2 } from "lucide-react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/src/components/ui/pagination";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import MaturedForm from "./maturedForm";
import PoliciesTable from "./PoliciesTable";
import PreviewReport from "../approvedList/PreviewReport";
import { PageHeader } from "@/src/components/shared";

const MaturedListComponent = ({
  form,
  onSubmit,
  handelgenPolicyReceiptApiCall,
  loading,
}: {
  form: any;
  onSubmit: any;
  handelgenPolicyReceiptApiCall: (recid: string | number) => void;
  loading: boolean;
}) => {
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState("Maturity_Date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [previewReceiptOpen, setPreviewReceiptOpen] = useState(false);
  const [showLoader, setShowLoader] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    if (loading) {
      timeoutId = setTimeout(() => {
        setShowLoader(true);
      }, 200);
    } else {
      setShowLoader(false);
    }
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [loading]);

  const raw: any[] = useSelector(
    (state: any) => state?.PoliciesMaturedListSlice?.maturedPolListData || [],
  );

  const pagination = useSelector(
    (state: any) => state?.PoliciesMaturedListSlice?.maturedListPagination,
  );

  const policyReceiptData = useSelector(
    (state: any) => state?.PoliciesMaturedListSlice?.PolicyReceipt,
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleGenerateReceiptAndOpenDialog = async (recid: string | number) => {
    await handelgenPolicyReceiptApiCall(recid);
    setPreviewReceiptOpen(true);
  };

  const rows = raw;

  useEffect(() => {
    if (
      page === 1 &&
      sortKey === "Maturity_Date" &&
      sortDir === "desc"
    ) {
      return;
    }

    const { formDate, toDate, typeId, branchId, plan, search } = form.getValues();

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
        typeId: typeId || "",
        plan: plan || "",
        branchId: branchId || "",
        search: search || "",
      },
      page.toString(),
    );
  }, [page, sortKey, sortDir, onSubmit]);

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
  const currentPage = page;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        .matured-root { font-family: 'Sora', sans-serif; }

        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      <div className="w-full h-full flex justify-between bg-[#fefefe] rounded-lg">
        <div className="flex flex-col justify-start rounded-lg border-2 p-2 w-full gap-5 overflow-hidden">
          <PageHeader
            title="Matured Policies"
            action={
              <div className="flex items-center gap-2.5 bg-sky-50 border border-sky-200 rounded-xl px-3.5 py-2.5 shrink-0">
                <CalendarCheck2 className="h-4 w-4 text-sky-500" />
                <div className="text-right">
                  <p className="text-[9px] text-sky-600 font-bold uppercase tracking-widest">
                    Matured
                  </p>
                  <p className="text-base font-bold text-sky-700 leading-none font-mono">
                    {total}
                  </p>
                </div>
              </div>
            }
          />
          <ScrollArea className="w-full ">
            <div className="flex flex-col flex-1 gap-4">
              <MaturedForm form={form} onSubmit={onSubmit} />

              <div
                className="bg-white rounded-2xl border border-slate-100 overflow-hidden flex flex-col relative min-h-100"
                style={{ boxShadow: "0 2px 16px #0000000d" }}
              >
                {showLoader ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 text-sky-500 animate-spin mb-3" />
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
                    search=""
                    onGenerateReceipt={handleGenerateReceiptAndOpenDialog}
                    loading={showLoader || isInitialLoading}
                  />
                )}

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
                                className="cursor-pointer text-slate-600 transition-colors hover:bg-sky-50 hover:text-sky-700 border-transparent"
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
                                      ? "bg-sky-500 text-white hover:bg-sky-600 hover:text-white border-sky-500 shadow-sm"
                                      : "cursor-pointer text-slate-600 transition-colors hover:bg-sky-50 hover:text-sky-700 border-transparent"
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
                                className="cursor-pointer text-slate-600 transition-colors hover:bg-sky-50 hover:text-sky-700 border-transparent"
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
    </>
  );
};

export default MaturedListComponent;
