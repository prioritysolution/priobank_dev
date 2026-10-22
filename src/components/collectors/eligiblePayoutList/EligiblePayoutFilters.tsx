import { useMemo } from "react";
import { useSelector } from "react-redux";
import { Eye, Loader2, RotateCcw } from "lucide-react";

import { Form } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";
import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import { EligiblePayoutListState } from "@/src/container/collectors/eligiblePayoutList/Hooks";

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const MONTH_OPTIONS = MONTH_NAMES.map((name, i) => ({
  Id: i + 1,
  Month_Name: name,
}));

export default function EligiblePayoutFilters({
  state,
}: {
  state: EligiblePayoutListState;
}) {
  const { filterForm, onSearch, resetFilters, loading } = state;

  const operateBranch = useSelector(
    (s: any) => s.eligiblePayoutSlice?.operateBranch ?? [],
  );
  const payoutYears: number[] = useSelector(
    (s: any) => s.eligiblePayoutSlice?.payoutYears ?? [],
  );

  const yearOptions = useMemo(() => {
    const years = new Set<number>(payoutYears);
    years.add(Number(filterForm.getValues("forYear")) || new Date().getFullYear());
    return Array.from(years)
      .sort((a, b) => b - a)
      .map((y) => ({ Id: y, Year: String(y) }));
  }, [payoutYears, filterForm]);

  return (
    <Form {...filterForm}>
      <form
        onSubmit={filterForm.handleSubmit(onSearch)}
        autoComplete="off"
        className="w-full"
      >
        <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(200px,1.2fr)_minmax(150px,1fr)_minmax(120px,0.8fr)_minmax(200px,1.2fr)_auto]">
          <DropdownField
            control={filterForm.control}
            name="branchId"
            label="Branch"
            options={operateBranch}
            optionLabelKey="Branch_Name"
            sortValue="Branch_Id"
            isSearch
          />
          <DropdownField
            control={filterForm.control}
            name="forMonth"
            label="Month"
            options={MONTH_OPTIONS}
            optionLabelKey="Month_Name"
            disableSorting
            isRequired
          />
          <DropdownField
            control={filterForm.control}
            name="forYear"
            label="Year"
            options={yearOptions}
            optionLabelKey="Year"
            disableSorting
            isRequired
          />
          <InputField
            control={filterForm.control}
            name="search"
            label="Agent"
            placeholder="Code or name"
          />
          <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
            <Button
              type="button"
              variant="outline"
              onClick={resetFilters}
              disabled={loading}
              className="h-9 px-3"
              title="Reset"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="h-9 flex-1 gap-2 px-5 lg:flex-none"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
              {loading ? "Loading..." : "View List"}
            </Button>
          </div>
        </div>
        <p className="mt-3 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
          Eligibility uses the 60-40 business ratio, and commission uses the
          rank-wise rate from Performance Bonus for the selected month.
        </p>
      </form>
    </Form>
  );
}
