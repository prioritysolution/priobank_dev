import { RootState } from "@/src/app/redux/configureStore";
import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import { Form } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";
import { useSelector } from "react-redux";
import { Search, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import getCookieData from "@/src/utils/getCookieData";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import { format } from "date-fns";

interface PendingFormProps {
  form: any;
  onSubmit: any;
}

const PendingForm = ({ form, onSubmit }: PendingFormProps) => {
  const OperateBranch = useSelector(
    (state: RootState) => state.pendingListSlice.OperateBranch,
  );

  const policyType = useSelector(
    (state: RootState) => state.pendingListSlice.PolicyType,
  );

  const policyPlan = useSelector(
    (state: RootState) => state.pendingListSlice.PolicyPlan,
  );

  const handleSubmit = (data: any) => {
    onSubmit(data);
  };

  const handleReset = () => {
    form.reset();
  };

  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  useEffect(() => {
    if (typeof window !== undefined) {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");

      // Convert to string and provide fallback
      setOrgBranchId(cookieBranchId);
    }
  }, []);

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
                Filter pending policies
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

          {/* Fields Grid — 1 col mobile → 2 col sm → 3 col lg */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <DatePicker
              control={form.control}
              name="formDate"
              label="From Date"
            />
            <DatePicker control={form.control} name="toDate" label="To Date" />
            <DropdownField
              control={form.control}
              name="policyType"
              label="Policy Type"
              options={policyType}
              optionLabelKey="Opt_Description"
              optionValueKey="Opt_Code"
              sortValue="Opt_Code"
              isSearch={true}
            />
            <DropdownField
              control={form.control}
              name="plan"
              label="Policy Plan"
              options={policyPlan}
              optionLabelKey="Plan_Name"
              optionValueKey="Plan_Id"
              sortValue="Plan_Id"
              isSearch={true}
            />
            <DropdownField
              control={form.control}
              name="branch"
              label="Branch"
              options={OperateBranch}
              optionLabelKey="Branch_Name"
              optionValueKey="Branch_Id"
              sortValue="Branch_Id"
              isSearch={true}
              // defaultValue={orgBranchId?.toString() || ""}
            />
            <InputField
              control={form.control}
              name="search"
              label="Keyword"
              placeholder="Enter keyword"
            />
          </div>
        </div>
      </form>
    </Form>
  );
};

export default PendingForm;
