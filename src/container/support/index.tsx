"use client";

import SupportComponent from "@/src/components/support";
import { useSupport } from "./Hooks";

const SupportContainer = () => {
  const {
    form,
    tickets,
    listLoading,
    listError,
    reloadTickets,
    submitting,
    dialogOpen,
    openAddDialog,
    closeAddDialog,
    resetForm,
    onSubmit,
    openSuccessMessage,
    setOpenSuccessMessage,
    successMessage,
    viewOpen,
    viewTicketNo,
    viewTicket,
    viewLoading,
    viewError,
    openViewDialog,
    closeViewDialog,
    retryViewDialog,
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
  } = useSupport();

  return (
    <SupportComponent
      form={form}
      tickets={tickets}
      listLoading={listLoading}
      listError={listError}
      onRetry={reloadTickets}
      submitting={submitting}
      dialogOpen={dialogOpen}
      onOpenAdd={openAddDialog}
      onCloseAdd={closeAddDialog}
      onReset={resetForm}
      onSubmit={onSubmit}
      openSuccessMessage={openSuccessMessage}
      setOpenSuccessMessage={setOpenSuccessMessage}
      successMessage={successMessage}
      viewOpen={viewOpen}
      viewTicketNo={viewTicketNo}
      viewTicket={viewTicket}
      viewLoading={viewLoading}
      viewError={viewError}
      onView={openViewDialog}
      onCloseView={closeViewDialog}
      onRetryView={retryViewDialog}
      filterForm={filterForm}
      isFiltered={isFiltered}
      onFilterSearch={onFilterSearch}
      onFilterReset={onFilterReset}
      totalTickets={totalTickets}
      allTicketsTotal={allTicketsTotal}
      currentPage={currentPage}
      totalPages={totalPages}
      pageStartIndex={pageStartIndex}
      onPageChange={onPageChange}
    />
  );
};

export default SupportContainer;
