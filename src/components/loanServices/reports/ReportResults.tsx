"use client";

import { useSelector } from "react-redux";
import ApplicationRegisterTable from "./ApplicationRegisterTable";
import DisbursementRegisterTable from "./DisbursementRegisterTable";
import RepaymentRegisterTable from "./RepaymentRegisterTable";
import LoanDetailedListTable from "./LoanDetailedListTable";
import { REPORT_TYPES } from "./reportTypes";

const ReportResults = () => {
  const selectedReportType = useSelector(
    (state: any) => state.loanReportsSlice?.selectedReportType || "",
  );
  const reportData = useSelector(
    (state: any) => state.loanReportsSlice?.reportData || [],
  );
  const loading = useSelector(
    (state: any) => state.loanReportsSlice?.loading || false,
  );
  const detailsVisible = useSelector(
    (state: any) => state.loanReportsSlice?.detailsVisible || false,
  );

  if (!detailsVisible || !selectedReportType) return null;

  if (String(selectedReportType) === REPORT_TYPES.APPLICATION) {
    return <ApplicationRegisterTable data={reportData} loading={loading} />;
  }

  if (String(selectedReportType) === REPORT_TYPES.DISBURSEMENT) {
    return <DisbursementRegisterTable data={reportData} loading={loading} />;
  }

  if (String(selectedReportType) === REPORT_TYPES.REPAYMENT) {
    return <RepaymentRegisterTable data={reportData} loading={loading} />;
  }

  if (String(selectedReportType) === REPORT_TYPES.LOAN_DETAILED) {
    return <LoanDetailedListTable data={reportData} loading={loading} />;
  }

  return null;
};

export default ReportResults;
