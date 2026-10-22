"use client";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/src/components/ui/pagination";

type Props = {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
};

const navClass = (disabled: boolean) =>
  disabled
    ? "pointer-events-none cursor-not-allowed text-slate-400 opacity-50"
    : "cursor-pointer text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900";

const pageClass = (active: boolean) =>
  active
    ? "border-[#00264D] bg-[#00264D] text-white shadow-sm hover:bg-[#00264D] hover:text-white"
    : "cursor-pointer border-transparent text-slate-600 transition-colors hover:bg-[#f3f8fd] hover:text-[#00264D]";

const SupportPagination = ({
  currentPage,
  totalPages,
  pageSize,
  total,
  onPageChange,
}: Props) => {
  if (total === 0) return null;

  const from = (currentPage - 1) * pageSize + 1;
  const to = Math.min(currentPage * pageSize, total);
  const nearby = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => Math.abs(n - currentPage) <= 1,
  );

  return (
    <div className="flex w-full flex-col items-center justify-between gap-3 border-t border-slate-100 bg-white px-4 py-3 sm:flex-row sm:px-6">
      <p className="shrink-0 text-center text-sm text-slate-500 sm:text-left">
        Showing <span className="font-semibold text-slate-800">{from}</span> to{" "}
        <span className="font-semibold text-slate-800">{to}</span> of{" "}
        <span className="font-semibold text-slate-800">{total}</span>
      </p>

      <div className="w-full overflow-x-auto sm:w-auto">
        <Pagination className="justify-center sm:justify-end">
          <PaginationContent className="flex-nowrap gap-1">
            <PaginationItem>
              <PaginationPrevious
                onClick={() => onPageChange(currentPage - 1)}
                className={navClass(currentPage === 1)}
              />
            </PaginationItem>

            {currentPage > 2 && (
              <PaginationItem>
                <PaginationLink
                  onClick={() => onPageChange(1)}
                  className={pageClass(false)}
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

            {nearby.map((n) => (
              <PaginationItem key={n}>
                <PaginationLink
                  onClick={() => onPageChange(n)}
                  isActive={n === currentPage}
                  className={pageClass(n === currentPage)}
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
                  onClick={() => onPageChange(totalPages)}
                  className={pageClass(false)}
                >
                  {totalPages}
                </PaginationLink>
              </PaginationItem>
            )}

            <PaginationItem>
              <PaginationNext
                onClick={() => onPageChange(currentPage + 1)}
                className={navClass(currentPage === totalPages)}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
};

export default SupportPagination;
