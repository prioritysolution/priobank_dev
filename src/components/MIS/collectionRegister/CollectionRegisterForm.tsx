import { RootState } from "@/src/app/redux/configureStore";
import DropdownField from "@/src/common/formFields/DropdownField";
import { Form } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";
import { useSelector } from "react-redux";
import { Search, RotateCcw } from "lucide-react";
import { DatePicker } from "@/src/common/formFields/DatePicker";

const CollectionRegisterForm = ({
  form,
  onSubmit,
  resetForm,
  orgBranchId,
}: any) => {
  const OperateBranch = useSelector(
    (state: RootState) => state.collectionRegisterSlice.OperateBranchData,
  );

  const PolicyTypeData = useSelector(
    (state: RootState) => state.collectionRegisterSlice.PolicyTypeData,
  );

  const PolicyPlanData = useSelector(
    (state: RootState) => state.collectionRegisterSlice.PolicyPlanData,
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
        <div className="w-full bg-white border border-slate-200 rounded-xl p-3 sm:p-4 font-sans">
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
                onClick={resetForm}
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

          {/* Fields Grid — 1 col mobile → 2 col sm → 5 col lg */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
            <DatePicker
              control={form.control}
              name="formDate"
              label="From Date"
              showCurrentDate={true}
            />
            <DatePicker
              control={form.control}
              name="toDate"
              label="To Date"
              showCurrentDate={true}
            />
            <DropdownField
              control={form.control}
              name="policyType"
              label="Policy Type"
              options={PolicyTypeData}
              optionLabelKey="Opt_Description"
              sortValue="Opt_Code"
              isSearch={true}
            />
            <DropdownField
              control={form.control}
              name="policyPlan"
              label="Policy Plan"
              options={PolicyPlanData}
              optionLabelKey="Plan_Name"
              optionValueKey="Plan_Id"
              sortValue="Plan_Id"
              isSearch={true}
            />
            <DropdownField
              control={form.control}
              name="branchId"
              label="Branch"
              options={OperateBranch}
              optionLabelKey="Branch_Name"
              sortValue="Branch_Id"
              isSearch={true}
              defaultValue={orgBranchId?.toString() ?? ""}
            />
          </div>
        </div>
      </form>
    </Form>
  );
};

export default CollectionRegisterForm;
