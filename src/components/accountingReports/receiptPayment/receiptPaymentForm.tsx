
import DropdownField from "@/src/common/formFields/DropdownField";
import { Form } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";
import { PendingFormProps } from "@/src/container/members/pending/PendingTypes";
import { useSelector } from "react-redux";
import { Search } from "lucide-react";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import { RootState } from "@/src/app/redux/configureStore";

const ReceiptPaymentForm = ({ form, onSubmit }: PendingFormProps) => {
  const operateBranch = useSelector(
    (state: RootState) => state.receiptPaymentSlice.operateBranch,
  );

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="w-full"
        autoComplete="off"
      >
        <div className="w-full bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {/* Top accent bar */}
          <div className="h-0.5 w-full bg-gradient-to-r from-slate-300 via-slate-400 to-slate-200" />

          <div className="px-5 py-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5 text-slate-400" />
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                  Filter records
                </span>
              </div>
              <div className="md:hidden flex items-center gap-2">
                <Button
                  type="submit"
                  className="
                    h-9 px-5 gap-2
                    bg-slate-800 hover:bg-slate-700 active:bg-slate-900
                    text-white text-sm font-semibold
                    rounded-lg shadow-sm
                    transition-all duration-150
                    w-full sm:w-auto
                  "
                >
                  <Search className="h-3.5 w-3.5" />
                  Search
                </Button>
              </div>
            </div>

            {/* Fields + Button Row */}
            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              {/* Date */}
              <div className="flex-1 min-w-0">
                <DatePicker control={form.control} name="date" label="Date" />
              </div>

              {/* Branch */}
              <div className="flex-1 min-w-0">
                <DropdownField
                  control={form.control}
                  name="branch"
                  label="Branch"
                  options={operateBranch}
                  optionLabelKey="Branch_Name"
                  sortValue="Branch_Id"
                  isSearch={true}
                />
              </div>

              {/* Search Button — always visible */}
              <div className="flex-shrink-0 hidden md:block">
                <Button
                  type="submit"
                  className="
                    h-9 px-5 gap-2
                    bg-slate-800 hover:bg-slate-700 active:bg-slate-900
                    text-white text-sm font-semibold
                    rounded-lg shadow-sm
                    transition-all duration-150
                    w-full sm:w-auto
                  "
                >
                  <Search className="h-3.5 w-3.5" />
                  Search
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
};

export default ReceiptPaymentForm;
