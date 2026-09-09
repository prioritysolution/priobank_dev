"use client";

import DropdownField from "@/src/common/formFields/DropdownField";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import { Form } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";
import { Search, RotateCcw, Loader2 } from "lucide-react";
import { useSelector } from "react-redux";

type ReportsFilterFormProps = {
  form: any;
  onSubmit: (data: any) => void;
  resetForm: () => void;
  orgBranchId: number | null;
  loading?: boolean;
};

const ReportsFilterForm = ({
  form,
  onSubmit,
  resetForm,
  orgBranchId,
  loading = false,
}: ReportsFilterFormProps) => {
  const reportTypeList = useSelector(
    (state: any) => state.depositReportsSlice?.reportTypeList || [],
  );
  const branchList = useSelector(
    (state: any) => state.depositReportsSlice?.branchList || [],
  );
  const productList = useSelector(
    (state: any) => state.depositReportsSlice?.productList || [],
  );

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="w-full"
        autoComplete="off"
      >
        <div className="w-full rounded-xl border border-slate-200 bg-white p-3 font-sans sm:p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Filter records
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                className="flex h-9 items-center gap-2 px-4 text-sm"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="flex h-9 items-center gap-2 px-5 text-sm font-semibold"
              >
                {loading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Search className="h-3.5 w-3.5" />
                )}
                Search
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-5">
            <DropdownField
              control={form.control}
              name="reportType"
              label="Report Type"
              options={reportTypeList}
              optionLabelKey="Opt_Description"
              optionValueKey="Opt_Code"
              sortValue="Opt_Code"
              isSearch
              isRequired
            />
            <DropdownField
              control={form.control}
              name="branchId"
              label="Branch Name"
              options={branchList}
              optionLabelKey="Branch_Name"
              sortValue="Branch_Id"
              isSearch
              defaultValue={orgBranchId?.toString() ?? ""}
            />
            <DropdownField
              control={form.control}
              name="productId"
              label="Product Name"
              options={productList}
              optionLabelKey="Prod_Name"
              optionValueKey="Product_Id"
              sortValue="Product_Id"
              isSearch
              isRequired
            />
            <DatePicker
              control={form.control}
              name="fromDate"
              label="From Date"
              placeholder="Select from date"
              isRequired
              disableFuture
              showCurrentDate
            />
            <DatePicker
              control={form.control}
              name="toDate"
              label="To Date"
              placeholder="Select to date"
              isRequired
              disableFuture
              showCurrentDate
            />
          </div>
        </div>
      </form>
    </Form>
  );
};

export default ReportsFilterForm;
