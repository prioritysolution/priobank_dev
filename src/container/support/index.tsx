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
    openTicket,
    unreadTickets,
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
      onView={openTicket}
      unreadTickets={unreadTickets}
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
