"use client";

import { useSelector } from "react-redux";
import AcOpeningRegisterTable from "./AcOpeningRegisterTable";
import TransactionRegisterTable from "./TransactionRegisterTable";
import SavingsDetailedListTable from "./SavingsDetailedListTable";
import { REPORT_TYPES } from "./reportTypes";

const ReportResults = () => {
  const selectedReportType = useSelector(
    (state: any) => state.depositReportsSlice?.selectedReportType || "",
  );
  const reportData = useSelector(
    (state: any) => state.depositReportsSlice?.reportData || [],
  );
  const loading = useSelector(
    (state: any) => state.depositReportsSlice?.loading || false,
  );
  const detailsVisible = useSelector(
    (state: any) => state.depositReportsSlice?.detailsVisible || false,
  );

  if (!detailsVisible || !selectedReportType) return null;

  return (
    <div className="w-full min-w-0 max-w-full">
      {String(selectedReportType) === REPORT_TYPES.AC_OPENING && (
        <AcOpeningRegisterTable data={reportData} loading={loading} />
      )}
      {String(selectedReportType) === REPORT_TYPES.TRANSACTION && (
        <TransactionRegisterTable data={reportData} loading={loading} />
      )}
      {String(selectedReportType) === REPORT_TYPES.SAVINGS_DETAILED && (
        <SavingsDetailedListTable data={reportData} loading={loading} />
      )}
    </div>
  );
};

export default ReportResults;
