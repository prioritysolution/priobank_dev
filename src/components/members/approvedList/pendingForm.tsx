import { RootState } from "@/src/app/redux/configureStore";
import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import { Form } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";
import { PendingFormProps } from "@/src/container/members/pending/PendingTypes";
import { useSelector } from "react-redux";
import { Search, RotateCcw } from "lucide-react";
import { DatePicker } from "@/src/common/formFields/DatePicker";

const PendingForm = ({ form, onSubmit }: PendingFormProps) => {
  const OperateBranch = useSelector(
    (state: RootState) => state.addNewSlice.OperateBranch,
  );

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="w-full"
        autoComplete="off"
      >
        {/* Section Label */}
        <div className="flex items-center gap-2 mb-3">
          <Search className="h-3.5 w-3.5 text-primary" />
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Filter Records
          </span>
        </div>

        {/* Filter Card */}
        <div className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 sm:p-4">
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
              name="branchId"
              label="Branch"
              options={OperateBranch}
              optionLabelKey="Branch_Name"
              sortValue="Branch_Id"
              isSearch={true}
            />
            <InputField
              control={form.control}
              name="search"
              label="Search Member"
              placeholder="Search by name, mobile, or ID"
            />

            <Button
              type="submit"
              // className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white rounded-lg h-9 px-5 text-sm font-semibold shadow-sm transition-all active:scale-[0.98]"
            >
              <Search className="h-3.5 w-3.5" />
              Search
            </Button>
          </div>

          {/* Action Buttons */}
          {/* <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3 mt-4 pt-4 border-t border-slate-200">
            <Button
              type="submit"
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white rounded-lg h-9 px-5 text-sm font-semibold shadow-sm transition-all active:scale-[0.98]"
            >
              <Search className="h-3.5 w-3.5" />
              Search
            </Button>
          </div> */}
        </div>
      </form>
    </Form>
  );
};

export default PendingForm;
