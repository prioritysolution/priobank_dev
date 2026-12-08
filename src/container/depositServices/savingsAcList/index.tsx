"use client";

import SavingsAcListComponent from "@/src/components/depositServices/savingsAcList";
import { useSavingsAcListHook } from "./Hooks";

const SavingsAcListContainer = () => {
  const {
    deleteSavingsAccountApiCall,
    openEditPage,
    filterForm,
    filteredList,
    totalCount,
    productOptions,
    isFiltered,
    onFilterSearch,
    onFilterReset,
  } = useSavingsAcListHook();

  return (
    <SavingsAcListComponent
      deleteSavingsAccountApiCall={deleteSavingsAccountApiCall}
      onEdit={openEditPage}
      filterForm={filterForm}
      rows={filteredList}
      totalCount={totalCount}
      productOptions={productOptions}
      isFiltered={isFiltered}
      onFilterSearch={onFilterSearch}
      onFilterReset={onFilterReset}
    />
  );
};

export default SavingsAcListContainer;
