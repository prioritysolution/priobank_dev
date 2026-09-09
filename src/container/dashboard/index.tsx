"use client";

import DashboardComponent from "@/src/components/dashboard";
import React from "react";
import { useDashboard } from "./Hooks";

const DashboardContainer = () => {
  const {
    getDashboardItemApiCall,
    orgBranchId,
    filterDate,
    setFilterDate,
    loading,
  } = useDashboard();

  React.useEffect(() => {
    if (orgBranchId) {
      getDashboardItemApiCall(filterDate);
    }
    // Initial load when branch is ready; date changes refetch via setFilterDate
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orgBranchId]);

  return (
    <DashboardComponent
      filterDate={filterDate}
      onFilterDateChange={setFilterDate}
      onRefresh={() => getDashboardItemApiCall(filterDate)}
      loading={loading}
    />
  );
};

export default DashboardContainer;
