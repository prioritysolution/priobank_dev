"use client";

import PerformanceBonusComponent from "@/src/components/HO/performanceBonus";
import { usePerformanceBonusHook } from "./Hooks";

const PerformanceBonusContainer = () => {
  const {
    form,
    page,
    handlePageChange,
    handleAddBonus,
    handleUpdateBonus,
    deleteBonusApiCall,
  } = usePerformanceBonusHook();

  return (
    <PerformanceBonusComponent
      form={form}
      page={page}
      onPageChange={handlePageChange}
      onSubmitAdd={handleAddBonus}
      onSubmitUpdate={handleUpdateBonus}
      deleteBonusApiCall={deleteBonusApiCall}
    />
  );
};

export default PerformanceBonusContainer;
