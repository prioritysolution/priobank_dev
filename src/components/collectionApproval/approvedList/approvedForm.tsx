import { RootState } from "@/src/app/redux/configureStore";
import DropdownField from "@/src/common/formFields/DropdownField";
import { Form } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";
import { PendingFormProps } from "@/src/container/members/pending/PendingTypes";
import { useSelector } from "react-redux";
import { Search, RotateCcw } from "lucide-react";
import { DatePicker } from "@/src/common/formFields/DatePicker";

const ApprovedForm = ({ form, onSubmit }: PendingFormProps) => {
  const OperateBranch = useSelector(
    (state: RootState) => state.collectionapprovedListSlice.operateBranchList,
  );

  const payTypeList = useSelector(
    (state: RootState) => state.collectionapprovedListSlice.payTypeList,
  );

  const handleSubmit = (data: any) => {
    onSubmit(data);
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="w-full"
        autoComplete="off"
      >
        <div className="w-full bg-white border border-slate-200 rounded-xl p-3 sm:p-4">
          {/* Header row: Section Label + Action Buttons */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                Filter records
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  form.reset();
                  onSubmit({});
                }}
                className="flex items-center gap-2 h-9 px-4 text-sm"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
              <Button
                type="submit"
                className="flex items-center gap-2 h-9 px-5 text-sm font-semibold"
              >
                <Search className="h-3.5 w-3.5" />
                Search
              </Button>
            </div>
          </div>

          {/* Fields Grid — 1 col mobile → 2 col sm → 4 col lg */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <DatePicker
              control={form.control}
              name="formDate"
              label="From Date"
            />
            <DatePicker control={form.control} name="toDate" label="To Date" />
            <DropdownField
              control={form.control}
              name="paymentId"
              label="Payment Type"
              options={payTypeList}
              optionLabelKey="Opt_Description"
              optionValueKey="Opt_Code"
              sortValue="Opt_Code"
              isSearch={true}
            />
            <DropdownField
              control={form.control}
              name="branchId"
              label="Branch"
              options={OperateBranch}
              optionLabelKey="Branch_Name"
              optionValueKey="Branch_Id"
              sortValue="Branch_Id"
              isSearch={true}
            />
          </div>
        </div>
      </form>
    </Form>
  );
};

export default ApprovedForm;
