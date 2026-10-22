import { Loader2, Sparkles } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Button } from "@/src/components/ui/button";
import { Form } from "@/src/components/ui/form";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import TextareaField from "@/src/common/formFields/TextareaField";
import { formatCurrency } from "@/src/components/collectors/achievementDetails/utils";
import { EligiblePayoutListState } from "@/src/container/collectors/eligiblePayoutList/Hooks";
import { MONTH_NAMES } from "./EligiblePayoutFilters";

export default function GenerateCommissionDialog({
  state,
}: {
  state: EligiblePayoutListState;
}) {
  const {
    confirmOpen,
    closeConfirm,
    generateForm,
    confirmGenerate,
    generating,
    selectedRows,
    period,
  } = state;

  const totalBusiness = selectedRows.reduce((t, r) => t + r.totalBusiness, 0);
  const totalCommission = selectedRows.reduce(
    (t, r) => t + r.commissionAmount,
    0,
  );
  const periodLabel = period
    ? `${MONTH_NAMES[period.month - 1] ?? ""} ${period.year}`
    : "";

  return (
    <Dialog open={confirmOpen} onOpenChange={(open) => !open && closeConfirm()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-emerald-600" />
            Generate Achievement Commission
          </DialogTitle>
          <DialogDescription>
            Commission for {periodLabel} will be generated for the agents below.
            This cannot be generated twice for the same month.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Agents
            </p>
            <p className="text-base font-black text-slate-800">
              {selectedRows.length}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Business
            </p>
            <p className="truncate text-base font-black text-slate-800">
              {formatCurrency(totalBusiness)}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Commission
            </p>
            <p className="truncate text-base font-black text-emerald-600">
              {formatCurrency(totalCommission)}
            </p>
          </div>
        </div>

        <div className="max-h-44 overflow-y-auto rounded-xl border border-slate-200">
          <table className="w-full text-xs">
            <tbody>
              {selectedRows.map((r) => (
                <tr key={r.key} className="border-b border-slate-100 last:border-0">
                  <td className="px-3 py-1.5">
                    <span className="font-semibold text-slate-800">
                      {r.name}
                    </span>{" "}
                    <span className="font-mono text-slate-500">
                      {r.agentCode}
                    </span>
                  </td>
                  <td className="px-3 py-1.5 text-right font-semibold text-slate-800">
                    {formatCurrency(r.commissionAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Form {...generateForm}>
          <form
            id="generate-commission-form"
            onSubmit={generateForm.handleSubmit(confirmGenerate)}
            className="grid grid-cols-1 gap-3"
            autoComplete="off"
          >
            <DatePicker
              control={generateForm.control}
              name="transDate"
              label="Posting Date"
              isRequired
              disableFuture
            />
            <TextareaField
              control={generateForm.control}
              name="remarks"
              label="Remarks"
              placeholder="Optional"
              rows={2}
            />
          </form>
        </Form>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={closeConfirm}
            disabled={generating}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="generate-commission-form"
            disabled={generating || !selectedRows.length}
            className="gap-2 bg-emerald-600 hover:bg-emerald-700"
          >
            {generating && <Loader2 className="h-4 w-4 animate-spin" />}
            {generating ? "Generating..." : "Confirm & Generate"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
