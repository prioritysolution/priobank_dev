"use client";

import type { UseFormReturn } from "react-hook-form";
import { RotateCcw, Search } from "lucide-react";
import InputField from "@/src/common/formFields/InputField";
import DropdownField from "@/src/common/formFields/DropdownField";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import { Form } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";
import { SAVINGS_AC_HOLDER_TYPES } from "@/src/container/depositServices/savingsAcList/Hooks";
import type {
  SavingsAcListFilterValues,
  SavingsAcProductOption,
} from "@/src/container/depositServices/savingsAcList/savingsAcListTypes";

type Props = {
  form: UseFormReturn<SavingsAcListFilterValues>;
  productOptions: SavingsAcProductOption[];
  onSearch: (values: SavingsAcListFilterValues) => void;
  onReset: () => void;
};

const SavingsAcListFilterForm = ({
  form,
  productOptions,
  onSearch,
  onReset,
}: Props) => {
  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSearch)}
        className="w-full"
        autoComplete="off"
      >
        <div className="w-full rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Filter accounts
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={onReset}
                className="flex h-9 items-center gap-2 px-4 text-sm"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
              <Button
                type="submit"
                className="flex h-9 items-center gap-2 bg-[#00264D] px-5 text-sm font-semibold text-white hover:brightness-110"
              >
                <Search className="h-3.5 w-3.5" />
                Search
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-5">
            <InputField
              control={form.control}
              name="search"
              label="Search"
              placeholder="A/c no, member code, name..."
              startContent={<Search className="h-4 w-4" />}
            />
            <DropdownField
              control={form.control}
              name="productId"
              label="Account Type"
              options={productOptions}
            />
            <DropdownField
              control={form.control}
              name="holderType"
              label="Holder Type"
              options={SAVINGS_AC_HOLDER_TYPES}
              disableSorting
            />
            <DatePicker
              control={form.control}
              name="fromDate"
              label="Opening From"
            />
            <DatePicker control={form.control} name="toDate" label="Opening To" />
          </div>
        </div>
      </form>
    </Form>
  );
};

export default SavingsAcListFilterForm;
