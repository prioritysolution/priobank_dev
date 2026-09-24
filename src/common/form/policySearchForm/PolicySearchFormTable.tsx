"use client";

import { Chip } from "@heroui/react";
import { useSelector } from "react-redux";
import { Skeleton } from "@/src/components/ui/skeleton";
import { RootState } from "@/src/app/redux/configureStore";
import { PolicyData, Pagination as PaginationType } from "./types";
import { useEffect } from "react";

const TYPE_COLOR: Record<string, "primary" | "secondary" | "success"> = {
  Individual: "primary",
  Family: "secondary",
  Group: "success",
};

const PLAN_COLOR: Record<string, "primary" | "secondary" | "success"> = {
  Premium: "success",
  Standard: "primary",
  Basic: "secondary",
};

const MemberSearchFormTable = ({
  setIsBookingModalOpen,
  handleSelectData,
  handleSubmit,
  loading,
  form,
}: any) => {
  const searchTableData: PolicyData[] = useSelector(
    (state: RootState) => state?.PolicySearchFormSlice?.ActivePolList,
  );

  const pagination: PaginationType | null = useSelector(
    (state: RootState) => state?.PolicySearchFormSlice?.pagination,
  );

  const handlePageChange = (page: number) => {
    // console.log("Table: handlePageChange called with:", page);
    const formData = form.getValues();
    const data = {
      ...formData,
      currentPage: page.toString(),
    };
    handleSubmit(data);
  };

  // Debug pagination state
  // console.log("Table: Current pagination state:", pagination);

  const getPageNumbers = (): number[] => {
    if (!pagination) return [];
    const { page, total_pages } = pagination;
    const win = Math.min(5, total_pages);
    let lo: number;
    if (total_pages <= 5) lo = 1;
    else if (page <= 3) lo = 1;
    else if (page >= total_pages - 2) lo = total_pages - 4;
    else lo = page - 2;
    const pages = Array.from({ length: win }, (_, i) => lo + i);
    // console.log("getPageNumbers:", { page, total_pages, pages });
    return pages;
  };

  const Pagination_ =
    searchTableData?.length > 0 && !loading && pagination ? (
      <div className="px-3 sm:px-4 py-2.5 sm:py-3 border-t border-default-200 bg-default-50">
        {/* <div className="flex flex-col xs:flex-row flex-wrap items-center justify-between gap-2"> */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Entry info */}
          <p className="text-[11px] sm:text-[11.5px] text-default-500 text-center xs:text-left">
            Showing{" "}
            <span className="font-medium text-default-700">
              {((pagination?.page || 1) - 1) * (pagination?.page_size || 10) +
                1}
            </span>{" "}
            to{" "}
            <span className="font-medium text-default-700">
              {Math.min(
                (pagination?.page || 1) * (pagination?.page_size || 10),
                pagination?.total || 0,
              )}
            </span>{" "}
            of{" "}
            <span className="font-medium text-default-700">
              {pagination?.total || 0}
            </span>{" "}
            entries
          </p>

          {/* Controls */}
          <div className="flex items-center gap-1 flex-wrap justify-center">
            <button
              type="button"
              onClick={() => {
                handlePageChange(pagination.page - 1);
              }}
              disabled={pagination.page <= 1}
              className="
                px-2 sm:px-2.5 py-1.5 text-[11px] font-medium
                rounded-lg border border-default-300 bg-white text-default-600
                hover:bg-default-100 hover:text-default-900
                disabled:opacity-40 disabled:cursor-not-allowed
                transition-all duration-150 cursor-pointer
              "
            >
              ← Prev
            </button>

            <div className="flex items-center gap-0.5">
              {getPageNumbers().map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => {
                    // console.log("Page button clicked:", pageNum);
                    handlePageChange(pageNum);
                  }}
                  className={`
                    w-7 h-7 text-[11px] font-medium rounded-lg
                    transition-all duration-150 cursor-pointer
                    ${
                      pagination.page === pageNum
                        ? "bg-primary text-primary-foreground"
                        : "border border-default-300 bg-white text-default-600 hover:bg-default-100 hover:text-default-900"
                    }
                  `}
                >
                  {pageNum}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                handlePageChange(pagination.page + 1);
              }}
              disabled={pagination.page >= pagination.total_pages}
              className="
                px-2 sm:px-2.5 py-1.5 text-[11px] font-medium
                rounded-lg border border-default-300 bg-white text-default-600
                hover:bg-default-100 hover:text-default-900
                disabled:opacity-40 disabled:cursor-not-allowed
                transition-all duration-150 cursor-pointer
              "
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    ) : null;

  /* ── Mobile: card list (< sm) ── */
  const MobileCards = () => (
    <div className="flex flex-col gap-2 sm:hidden">
      {loading ? (
        Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="border border-default-100 rounded-xl p-3 space-y-2"
          >
            <Skeleton className="h-4 w-32 rounded" />
            <Skeleton className="h-3 w-24 rounded" />
            <div className="flex gap-2">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          </div>
        ))
      ) : searchTableData?.length === 0 ? (
        <div className="py-10 text-center text-sm text-default-400">
          No members found. Try adjusting your filters.
        </div>
      ) : (
        searchTableData?.map((data: PolicyData, index: number) => (
          <div
            key={data.Policy_Id}
            onClick={() => {
              handleSelectData(data);
              setIsBookingModalOpen(false);
            }}
            className="border border-default-100 rounded-xl p-3 cursor-pointer active:bg-default-50 transition-colors"
          >
            <div className="flex justify-between items-start mb-1.5">
              <span className="font-medium text-[13px]">{data.Name}</span>
              <Chip
                size="sm"
                variant="flat"
                color={PLAN_COLOR[data.Plan_Name] ?? "default"}
                classNames={{ content: "text-[10px] font-medium px-1" }}
              >
                {data.Plan_Name}
              </Chip>
            </div>
            <p className="font-mono text-[11px] text-default-400 mb-1.5">
              {data.Policy_No}
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              <Chip
                size="sm"
                variant="flat"
                color={TYPE_COLOR[data.Type_Name] ?? "default"}
                classNames={{ content: "text-[10px] font-medium px-1" }}
              >
                {data.Type_Name}
              </Chip>
              {data.Is_Premature != null && (
                <Chip
                  size="sm"
                  variant="flat"
                  color={data.Is_Premature === 1 ? "warning" : "success"}
                  classNames={{ content: "text-[10px] font-medium px-1" }}
                >
                  {data.Is_Premature === 1 ? "Premature" : "Matured"}
                </Chip>
              )}
            </div>
          </div>
        ))
      )}
      {Pagination_}
    </div>
  );

  /* ── Tablet: 5-col table, no Mobile column (sm → lg) ── */
  const TabletTable = () => (
    <div className="hidden sm:block lg:hidden">
      <div className="overflow-x-auto border border-default-100 rounded-xl">
        <table
          className="w-full border-collapse text-[12px]"
          style={{ tableLayout: "fixed", minWidth: "420px" }}
        >
          <colgroup>
            <col style={{ width: "34px" }} />
            <col style={{ width: "150px" }} />
            <col style={{ width: "110px" }} />
            <col style={{ width: "90px" }} />
            <col style={{ width: "88px" }} />
          </colgroup>
          <thead>
            <tr className="bg-default-50 border-b border-default-100">
              {["Sl.", "Name", "Policy no", "Type", "Plan"].map((h) => (
                <th
                  key={h}
                  className="text-left px-3 py-2.5 text-[10.5px] uppercase tracking-wider font-medium text-default-400"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr
                  key={i}
                  className="border-b border-default-100 last:border-none"
                >
                  {Array.from({ length: 5 }).map((_, j) => (
                    <td key={j} className="px-3 py-2.5">
                      <Skeleton className="h-4 w-full rounded" />
                    </td>
                  ))}
                </tr>
              ))
            ) : searchTableData?.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-10 text-center text-sm text-default-400"
                >
                  No members found.
                </td>
              </tr>
            ) : (
              searchTableData?.map((data: PolicyData, index: number) => (
                <tr
                  key={data.Policy_Id}
                  onClick={() => {
                    handleSelectData(data);
                    setIsBookingModalOpen(false);
                  }}
                  className="border-b border-default-100 last:border-none cursor-pointer hover:bg-default-50 transition-colors"
                >
                  <td className="px-3 py-2.5 text-default-300 text-[11px]">
                    {((pagination?.page || 1) - 1) *
                      (pagination?.page_size || 10) +
                      index +
                      1}
                  </td>
                  <td className="px-3 py-2.5 font-medium truncate">
                    {data.Name}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-default-400 truncate">
                    {data.Policy_No}
                  </td>
                  <td className="px-3 py-2.5">
                    <Chip
                      size="sm"
                      variant="flat"
                      color={TYPE_COLOR[data.Type_Name] ?? "default"}
                      classNames={{ content: "text-[10px] font-medium px-1" }}
                    >
                      {data.Type_Name}
                    </Chip>
                  </td>
                  <td className="px-3 py-2.5">
                    <Chip
                      size="sm"
                      variant="flat"
                      color={PLAN_COLOR[data.Plan_Name] ?? "default"}
                      classNames={{ content: "text-[10px] font-medium px-1" }}
                    >
                      {data.Plan_Name}
                    </Chip>
                    {data.Is_Premature != null && (
                      <Chip
                        size="sm"
                        variant="flat"
                        color={data.Is_Premature === 1 ? "warning" : "success"}
                        classNames={{
                          base: "ml-1",
                          content: "text-[10px] font-medium px-1",
                        }}
                      >
                        {data.Is_Premature === 1 ? "Pre" : "Mat"}
                      </Chip>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {Pagination_}
      </div>
    </div>
  );

  /* ── Desktop: full 6-col table (lg+) ── */
  const DesktopTable = () => (
    <div className="hidden lg:block">
      <div className="overflow-x-auto border border-default-100 rounded-xl">
        <table
          className="w-full border-collapse text-[13px]"
          style={{ tableLayout: "fixed" }}
        >
          <colgroup>
            <col style={{ width: "40px" }} />
            <col style={{ width: "150px" }} />
            <col style={{ width: "120px" }} />
            <col style={{ width: "100px" }} />
            <col style={{ width: "95px" }} />
            <col style={{ width: "100px" }} />
          </colgroup>
          <thead>
            <tr className="bg-default-50 border-b border-default-100">
              {["Sl.", "Name", "Policy no", "Type", "Plan"].map((h) => (
                <th
                  key={h}
                  className="text-left px-3 py-3 text-[11px] uppercase tracking-wider font-medium text-default-400"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr
                  key={i}
                  className="border-b border-default-100 last:border-none"
                >
                  {Array.from({ length: 6 }).map((_, j) => (
                    <td key={j} className="px-3 py-3">
                      <Skeleton className="h-4 w-full rounded" />
                    </td>
                  ))}
                </tr>
              ))
            ) : searchTableData?.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="py-10 text-center text-sm text-default-400"
                >
                  No members found. Try adjusting your filters.
                </td>
              </tr>
            ) : (
              searchTableData?.map((data: PolicyData, index: number) => (
                <tr
                  key={data.Policy_Id}
                  onClick={() => {
                    handleSelectData(data);
                    setIsBookingModalOpen(false);
                  }}
                  className="border-b border-default-100 last:border-none cursor-pointer hover:bg-default-50 transition-colors duration-100"
                >
                  <td className="px-3 py-3 text-default-300 text-[11px]">
                    {((pagination?.page || 1) - 1) *
                      (pagination?.page_size || 10) +
                      index +
                      1}
                  </td>
                  <td className="px-3 py-3 font-medium truncate">
                    {data.Name}
                  </td>
                  <td className="px-3 py-3 font-mono text-[12px] text-default-400 truncate">
                    {data.Policy_No}
                  </td>
                  <td className="px-3 py-3">
                    <Chip
                      size="sm"
                      variant="flat"
                      color={TYPE_COLOR[data.Type_Name] ?? "default"}
                      classNames={{ content: "text-[11px] font-medium px-1" }}
                    >
                      {data.Type_Name}
                    </Chip>
                  </td>
                  <td className="px-3 py-3">
                    <Chip
                      size="sm"
                      variant="flat"
                      color={PLAN_COLOR[data.Plan_Name] ?? "default"}
                      classNames={{ content: "text-[11px] font-medium px-1" }}
                    >
                      {data.Plan_Name}
                    </Chip>
                    {data.Is_Premature != null && (
                      <Chip
                        size="sm"
                        variant="flat"
                        color={data.Is_Premature === 1 ? "warning" : "success"}
                        classNames={{
                          base: "ml-1",
                          content: "text-[11px] font-medium px-1",
                        }}
                      >
                        {data.Is_Premature === 1 ? "Premature" : "Matured"}
                      </Chip>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {Pagination_}
      </div>
    </div>
  );

  return (
    <div className="w-full">
      {searchTableData?.length > 0 && !loading && pagination && (
        <p className="text-[11px] text-default-400 mb-2">
          Showing {(pagination.page - 1) * pagination.page_size + 1}–
          {Math.min(pagination.page * pagination.page_size, pagination.total)}{" "}
          of {pagination.total} members
        </p>
      )}
      <MobileCards />
      <TabletTable />
      <DesktopTable />
    </div>
  );
};

export default MemberSearchFormTable;
