"use client";

import type { Dispatch, SetStateAction } from "react";
import type { UseFormReturn } from "react-hook-form";
import { LifeBuoy, Plus } from "lucide-react";
import { PageHeader } from "@/src/components/shared";
import { Button } from "@/src/components/ui/button";
import SuccessMessage from "@/src/common/SuccessMessage";
import {
  SUPPORT_PAGE_SIZE,
  type SupportFilterValues,
  type SupportFormValues,
  type SupportTicket,
  type SupportTicketDetail,
} from "@/src/container/support/Hooks";
import SupportPagination from "./SupportPagination";
import SupportTicketTable from "./SupportTicketTable";
import AddSupportDialog from "./AddSupportDialog";
import ViewSupportDialog from "./ViewSupportDialog";
import SupportFilterForm from "./SupportFilterForm";

type Props = {
  form: UseFormReturn<SupportFormValues>;
  tickets: SupportTicket[];
  listLoading: boolean;
  listError: string;
  onRetry: () => void;
  submitting: boolean;
  dialogOpen: boolean;
  onOpenAdd: () => void;
  onCloseAdd: () => void;
  onReset: () => void;
  onSubmit: (data: SupportFormValues) => Promise<void>;
  openSuccessMessage: boolean;
  setOpenSuccessMessage: Dispatch<SetStateAction<boolean>>;
  successMessage: string;
  viewOpen: boolean;
  viewTicketNo: string;
  viewTicket: SupportTicketDetail | null;
  viewLoading: boolean;
  viewError: string;
  onView: (ticketNo: string) => void;
  onCloseView: () => void;
  onRetryView: () => void;
  filterForm: UseFormReturn<SupportFilterValues>;
  isFiltered: boolean;
  onFilterSearch: (values: SupportFilterValues) => void;
  onFilterReset: () => void;
  totalTickets: number;
  allTicketsTotal: number;
  currentPage: number;
  totalPages: number;
  pageStartIndex: number;
  onPageChange: (page: number) => void;
};

const SupportComponent = ({
  form,
  tickets,
  listLoading,
  listError,
  onRetry,
  submitting,
  dialogOpen,
  onOpenAdd,
  onCloseAdd,
  onReset,
  onSubmit,
  openSuccessMessage,
  setOpenSuccessMessage,
  successMessage,
  viewOpen,
  viewTicketNo,
  viewTicket,
  viewLoading,
  viewError,
  onView,
  onCloseView,
  onRetryView,
  filterForm,
  isFiltered,
  onFilterSearch,
  onFilterReset,
  totalTickets,
  allTicketsTotal,
  currentPage,
  totalPages,
  pageStartIndex,
  onPageChange,
}: Props) => {
  return (
    <div className="flex h-full w-full justify-between rounded-lg bg-[#fefefe]">
      <div className="flex w-full flex-col justify-start gap-5 overflow-hidden rounded-lg border-2 p-2 sm:p-3">
        <PageHeader
          title="Support"
          description="Raise and track support tickets"
          action={
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                type="button"
                onClick={onOpenAdd}
                className="h-9 gap-2 bg-[#00264D] px-4 text-sm font-semibold text-white hover:brightness-110"
              >
                <Plus className="h-4 w-4" />
                Add Support
              </Button>
              <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5">
                <LifeBuoy className="h-4 w-4 text-blue-500" />
                <div className="text-right">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-blue-600">
                    Total
                  </p>
                  <p className="font-mono text-base font-bold leading-none text-blue-700">
                    {isFiltered
                      ? `${totalTickets}/${allTicketsTotal}`
                      : totalTickets}
                  </p>
                </div>
              </div>
            </div>
          }
        />

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain">
          <SupportFilterForm
            form={filterForm}
            onSearch={onFilterSearch}
            onReset={onFilterReset}
          />

          <div
            className="overflow-hidden rounded-2xl border border-slate-100 bg-white"
            style={{ boxShadow: "0 2px 16px #0000000d" }}
          >
            <SupportTicketTable
              rows={tickets}
              startIndex={pageStartIndex}
              loading={listLoading}
              error={listError}
              onRetry={onRetry}
              onView={onView}
              isFiltered={isFiltered}
            />
            {!listLoading && !listError && (
              <SupportPagination
                currentPage={currentPage}
                totalPages={totalPages}
                pageSize={SUPPORT_PAGE_SIZE}
                total={totalTickets}
                onPageChange={onPageChange}
              />
            )}
          </div>
        </div>
      </div>

      <AddSupportDialog
        open={dialogOpen}
        form={form}
        submitting={submitting}
        onClose={onCloseAdd}
        onReset={onReset}
        onSubmit={onSubmit}
      />

      <ViewSupportDialog
        open={viewOpen}
        ticketNo={viewTicketNo}
        ticket={viewTicket}
        loading={viewLoading}
        error={viewError}
        onClose={onCloseView}
        onRetry={onRetryView}
      />

      <SuccessMessage
        showSuccessMessage={openSuccessMessage}
        setShowSuccessMessage={setOpenSuccessMessage}
        successMessage={successMessage}
        showNextButton={false}
      />
    </div>
  );
};

export default SupportComponent;
