import * as React from "react";
import { Form } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import IntroducerSearchFormInput from "@/src/common/form/IntroducerSearchForm";
import { Loader2, RotateCcw, Search } from "lucide-react";

interface AchievementSearchFormProps {
  form: any;
  onSubmit: (...args: any[]) => any;
  loading: boolean;
  resetForm: () => void;
  onOpenModal: boolean;
  setonOpenModal: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function AchievementSearchForm({
  form,
  onSubmit,
  loading,
  resetForm,
  onOpenModal,
  setonOpenModal,
}: AchievementSearchFormProps) {
  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="mb-6 w-full"
        autoComplete="off"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[minmax(240px,1.2fr)_minmax(180px,1fr)_minmax(180px,1fr)_auto]">
            <div className="min-w-0">
              <IntroducerSearchFormInput
                formMethod={form}
                name="agentCode"
                onOpenModal={onOpenModal}
                setonOpenModal={setonOpenModal}
              />
            </div>

            <div className="min-w-0">
              <DatePicker
                control={form.control}
                name="fromDate"
                label="From date"
              />
            </div>

            <div className="min-w-0">
              <DatePicker
                control={form.control}
                name="toDate"
                label="To date"
              />
            </div>

            <div className="flex w-full gap-2 md:w-auto">
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                className="h-9 min-w-10 cursor-pointer border-zinc-200 bg-white px-3"
                title="Reset"
              >
                <RotateCcw className="h-4 w-4 text-zinc-600" />
              </Button>

              <Button
                type="submit"
                disabled={loading}
                className="h-9 w-full cursor-pointer gap-2 rounded-lg bg-blue-600 px-6 text-sm font-medium text-white transition-all hover:bg-blue-700 md:w-auto"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    View
                    <Search className="ml-1 size-4" />
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
            Leave Agent Code blank to load the branch overview.
          </div>
        </div>
      </form>
    </Form>
  );
}