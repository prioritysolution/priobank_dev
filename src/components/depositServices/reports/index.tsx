"use client";

import { useState } from "react";
import { useSelector } from "react-redux";
import { format } from "date-fns";
import { Printer } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { PageHeader } from "@/src/components/shared";
import ReportsFilterForm from "./ReportsFilterForm";
import ReportResults from "./ReportResults";
import PreviewReport from "./PreviewReport";

type ReportsComponentProps = {
  form: any;
  onSubmit: (data: any) => void;
  resetForm: () => void;
  orgBranchId: number | null;
  loading?: boolean;
};

const formatFormDate = (value: any) => {
  if (!value) return "";
  try {
    if (value instanceof Date) return format(value, "yyyy-MM-dd");
    return format(new Date(value), "yyyy-MM-dd");
  } catch {
    return String(value);
  }
};

const ReportsComponent = ({
  form,
  onSubmit,
  resetForm,
  orgBranchId,
  loading = false,
}: ReportsComponentProps) => {
  const [openPreview, setOpenPreview] = useState(false);

  const reportData = useSelector(
    (state: any) => state.depositReportsSlice?.reportData || [],
  );
  const selectedReportType = useSelector(
    (state: any) => state.depositReportsSlice?.selectedReportType || "",
  );
  const detailsVisible = useSelector(
    (state: any) => state.depositReportsSlice?.detailsVisible || false,
  );
  const branchList = useSelector(
    (state: any) => state.depositReportsSlice?.branchList || [],
  );

  const canPrint =
    detailsVisible && selectedReportType && reportData.length > 0;

  const fromDate = formatFormDate(form.watch("fromDate"));
  const toDate = formatFormDate(form.watch("toDate"));
  const branchId = String(form.watch("branchId") || "");
  const branchName =
    branchList.find(
      (b: any) => String(b.Branch_Id) === branchId,
    )?.Branch_Name ||
    reportData[0]?.branchName ||
    "";

  return (
    <div className="flex h-full w-full min-w-0 justify-between rounded-lg bg-[#fefefe]">
      <div className="flex h-full w-full min-w-0 flex-col justify-start gap-3 overflow-hidden rounded-lg border-2 p-2">
        <PageHeader
          title="Deposit Reports"
          description="Filter and view deposit service reports"
          action={
            canPrint ? (
              <Button
                type="button"
                onClick={() => setOpenPreview(true)}
                className="h-9 gap-1.5 bg-blue-600 px-4 text-white shadow-sm shadow-blue-200 transition-all hover:bg-blue-700 hover:shadow-md"
              >
                <Printer size={14} strokeWidth={2.5} />
                Print Report
              </Button>
            ) : undefined
          }
        />

        <div className="min-h-0 w-full min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
          <div className="flex w-full min-w-0 max-w-full flex-col gap-3 pb-4 sm:gap-4">
            <ReportsFilterForm
              form={form}
              onSubmit={onSubmit}
              resetForm={resetForm}
              orgBranchId={orgBranchId}
              loading={loading}
            />
            <div className="w-full min-w-0 max-w-full">
              <ReportResults />
            </div>
          </div>
        </div>
      </div>

      <PreviewReport
        openDialog={openPreview}
        setOpenDialog={setOpenPreview}
        data={reportData}
        reportType={selectedReportType}
        fromDate={fromDate}
        toDate={toDate}
        branchName={branchName}
      />
    </div>
  );
};

export default ReportsComponent;
