"use client";

import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Landmark, Plus } from "lucide-react";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Form } from "@/src/components/ui/form";
import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import RadioField from "@/src/common/formFields/RadioFields";
import { PageHeader } from "@/src/components/shared";
import LoanSchemeTable from "./LoanSchemeTable";
import type {
  LoanSchemeFormValues,
  LoanSchemeRow,
} from "@/src/container/HO/loanScheme/loanSchemeTypes";
import ConfirmDeleteDialog from "@/src/common/ConfirmDeleteDialog";
import { useDeleteConfirm } from "@/src/hooks/use-delete-confirm";

const PAGE_SIZE = 10;

const ACTIVE_OPTIONS = [
  { value: "1", label: "Active" },
  { value: "0", label: "Inactive" },
];

const emptyFormValues: LoanSchemeFormValues = {
  prod_name: "",
  short_name: "",
  roi: "",
  max_sanc_amt: "",
  max_duration: "",
  dura_unit: "",
  loan_type: "",
  charges_amount: "",
  charge_type: "",
  insurance_charge: "",
  insurance_charge_type: "",
  per_thousand_charge: "",
  is_active: "1",
};

const toFormString = (value: unknown) =>
  value === null || value === undefined ? "" : String(value);

const LoanSchemeComponent = ({
  form,
  onSubmitAdd,
  onSubmitUpdate,
  deleteSchemeApiCall,
  isEwiLoanType = false,
}: {
  form: any;
  isEwiLoanType?: boolean;
  onSubmitAdd: (data: LoanSchemeFormValues) => Promise<boolean>;
  onSubmitUpdate: (
    data: LoanSchemeFormValues,
    productId: number,
  ) => Promise<boolean>;
  deleteSchemeApiCall: (row: LoanSchemeRow) => Promise<boolean>;
}) => {
  const schemeList = useSelector(
    (state: any) => state.loanSchemeSlice?.schemeList || [],
  );
  const loanTypeOptions = useSelector(
    (state: any) => state.loanSchemeSlice?.loanTypeOptions || [],
  );
  const duraUnitOptions = useSelector(
    (state: any) => state.loanSchemeSlice?.duraUnitOptions || [],
  );
  const chargeTypeOptions = useSelector(
    (state: any) => state.loanSchemeSlice?.chargeTypeOptions || [],
  );
  const loading = useSelector(
    (state: any) => state.loanSchemeSlice?.loading || false,
  );

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<LoanSchemeRow | null>(null);
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState("Prod_Name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const schemeDelete = useDeleteConfirm<LoanSchemeRow>(deleteSchemeApiCall);

  const isEditMode = !!selectedRow;

  useEffect(() => {
    if (!dialogOpen) return;

    if (selectedRow) {
      form.reset({
        prod_name: selectedRow.Prod_Name || "",
        short_name: selectedRow.Short_Name || "",
        roi: selectedRow.RoI !== undefined ? String(selectedRow.RoI) : "",
        max_sanc_amt:
          selectedRow.Max_Sanc_Amt !== undefined
            ? String(selectedRow.Max_Sanc_Amt)
            : "",
        max_duration:
          selectedRow.Max_Duration !== undefined
            ? String(selectedRow.Max_Duration)
            : "",
        dura_unit:
          selectedRow.Dura_Unit !== undefined
            ? String(selectedRow.Dura_Unit)
            : "",
        loan_type:
          selectedRow.Loan_Type !== undefined
            ? String(selectedRow.Loan_Type)
            : "",
        charges_amount:
          selectedRow.Charges_Amount !== undefined
            ? String(selectedRow.Charges_Amount)
            : "",
        charge_type: toFormString(selectedRow.Charge_Type),
        insurance_charge: toFormString(selectedRow.Insurance_Charge),
        insurance_charge_type: toFormString(selectedRow.Insurance_Charge_Type),
        per_thousand_charge: toFormString(
          selectedRow.Per_Thousand_Charge ?? selectedRow.Per_Hundred_Ewi,
        ),
        is_active:
          selectedRow.Is_Active === 0 || selectedRow.Is_Active === "0"
            ? "0"
            : "1",
      });
      return;
    }

    form.reset(emptyFormValues);
  }, [dialogOpen, selectedRow, form]);

  const sortedRows = useMemo(() => {
    return [...schemeList].sort((a: any, b: any) => {
      const aVal = a[sortKey] ?? "";
      const bVal = b[sortKey] ?? "";
      const cmp = String(aVal).localeCompare(String(bVal), undefined, {
        numeric: true,
      });
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [schemeList, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / PAGE_SIZE));
  const pagedRows = sortedRows.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((dir) => (dir === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  };

  const handleAdd = () => {
    setSelectedRow(null);
    setDialogOpen(true);
  };

  const handleEdit = (row: LoanSchemeRow) => {
    setSelectedRow(row);
    setDialogOpen(true);
  };

  const handleSubmit = async (values: LoanSchemeFormValues) => {
    const success = isEditMode
      ? await onSubmitUpdate(values, selectedRow!.Product_Id)
      : await onSubmitAdd(values);

    if (success) {
      setDialogOpen(false);
      setSelectedRow(null);
      form.reset(emptyFormValues);
    }
  };

  return (
    <div className="flex h-full w-full justify-between rounded-lg bg-[#fefefe]">
      <div className="flex w-full flex-col justify-start gap-5 overflow-hidden rounded-lg border-2 p-2 sm:p-3">
        <PageHeader
          title="Loan Scheme"
          description="Manage loan product schemes"
          action={
            <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
              <Button
                type="button"
                onClick={handleAdd}
                className="h-9 flex-1 gap-2 bg-[#00264D] px-3 text-sm font-semibold text-white hover:brightness-110 sm:flex-none sm:px-4"
              >
                <Plus className="h-4 w-4" />
                <span className="whitespace-nowrap">Add Scheme</span>
              </Button>
              <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 sm:px-3.5 sm:py-2.5">
                <Landmark className="h-4 w-4 shrink-0 text-blue-500" />
                <div className="text-right">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-blue-600">
                    Total
                  </p>
                  <p className="font-mono text-base font-bold leading-none text-blue-700">
                    {schemeList.length}
                  </p>
                </div>
              </div>
            </div>
          }
        />

        <ScrollArea className="w-full">
          <div
            className="overflow-hidden rounded-2xl border border-slate-100 bg-white"
            style={{ boxShadow: "0 2px 16px #0000000d" }}
          >
            <LoanSchemeTable
              rows={pagedRows}
              page={page}
              pageSize={PAGE_SIZE}
              sortKey={sortKey}
              sortDir={sortDir}
              onSort={handleSort}
              onEdit={handleEdit}
              onDelete={schemeDelete.requestDelete}
              loading={loading}
              duraUnitOptions={duraUnitOptions}
              loanTypeOptions={loanTypeOptions}
              chargeTypeOptions={chargeTypeOptions}
            />

            {sortedRows.length > PAGE_SIZE && (
              <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs font-medium text-slate-400">
                  Showing{" "}
                  <span className="font-bold text-slate-700">
                    {(page - 1) * PAGE_SIZE + 1}–
                    {Math.min(page * PAGE_SIZE, sortedRows.length)}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-slate-700">
                    {sortedRows.length}
                  </span>
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent
          showCloseButton={false}
          className="flex max-h-[92vh] w-[calc(100vw-24px)] max-w-lg flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
        >
          <DialogHeader className="shrink-0 border-b px-4 py-4 sm:px-6">
            <DialogTitle className="text-base font-bold text-[#00264D] sm:text-lg">
              {isEditMode ? "Edit Loan Scheme" : "Add Loan Scheme"}
            </DialogTitle>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="px-4 py-4 sm:px-6">
              <Form {...form}>
                <form
                  id="loanSchemeForm"
                  onSubmit={form.handleSubmit(handleSubmit)}
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                >
                  <div className="sm:col-span-2">
                    <InputField
                      control={form.control}
                      name="prod_name"
                      label="Product Name"
                      placeholder="Enter product name"
                      isRequired
                    />
                  </div>

                  <InputField
                    control={form.control}
                    name="short_name"
                    label="Short Name"
                    placeholder="Enter short name"
                    isRequired
                  />

                  <InputField
                    control={form.control}
                    name="roi"
                    label="RoI"
                    placeholder="Enter RoI"
                    type="number"
                    isRequired
                  />

                  <InputField
                    control={form.control}
                    name="max_sanc_amt"
                    label="Max Amount"
                    placeholder="Enter max sanction amount"
                    type="number"
                    isRequired
                  />

                  <InputField
                    control={form.control}
                    name="max_duration"
                    label="Max Duration"
                    placeholder="Enter max duration"
                    type="number"
                    isRequired
                  />

                  <DropdownField
                    control={form.control}
                    name="dura_unit"
                    label="Duration Unit"
                    options={duraUnitOptions}
                    optionLabelKey="Opt_Description"
                    optionValueKey="Opt_Code"
                    sortValue="Opt_Code"
                    isSearch
                    isRequired
                  />

                  <DropdownField
                    control={form.control}
                    name="loan_type"
                    label="Loan Type"
                    options={loanTypeOptions}
                    optionLabelKey="Opt_Description"
                    optionValueKey="Opt_Code"
                    sortValue="Opt_Code"
                    isSearch
                    isRequired
                  />

                  <InputField
                    control={form.control}
                    name="charges_amount"
                    label="Charges Amount"
                    placeholder="Enter charges amount"
                    type="number"
                    isRequired
                  />

                  <DropdownField
                    control={form.control}
                    name="charge_type"
                    label="Charge Type"
                    options={chargeTypeOptions}
                    optionLabelKey="Opt_Description"
                    optionValueKey="Opt_Code"
                    sortValue="Opt_Code"
                    isSearch
                    isRequired
                  />

                  <InputField
                    control={form.control}
                    name="insurance_charge"
                    label="Insurance Charge"
                    placeholder="Enter insurance charge"
                    type="number"
                  />

                  <DropdownField
                    control={form.control}
                    name="insurance_charge_type"
                    label="Insurance Charge Type"
                    options={chargeTypeOptions}
                    optionLabelKey="Opt_Description"
                    optionValueKey="Opt_Code"
                    sortValue="Opt_Code"
                    isSearch
                  />

                  {isEwiLoanType && (
                    <InputField
                      control={form.control}
                      name="per_thousand_charge"
                      label="Per 1000 Charge Amount"
                      placeholder="Enter per 1000 charge amount"
                      type="number"
                      isRequired
                    />
                  )}

                  <div className={isEwiLoanType ? "" : "sm:col-span-2"}>
                    <RadioField
                      control={form.control}
                      name="is_active"
                      label="Status"
                      options={ACTIVE_OPTIONS}
                      orientation="horizontal"
                      isRequired
                    />
                  </div>
                </form>
              </Form>
            </div>
          </div>

          <DialogFooter className="mb-2 shrink-0 flex-col-reverse gap-2 border-t px-4 py-3 sm:mb-2 sm:flex-row sm:justify-end sm:px-6">
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => setDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="loanSchemeForm"
              className="w-full bg-[#00264D] text-white hover:brightness-110 sm:w-auto"
            >
              {isEditMode ? "Update Scheme" : "Add Scheme"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={schemeDelete.open}
        onOpenChange={schemeDelete.onOpenChange}
        onConfirm={schemeDelete.confirmDelete}
        loading={schemeDelete.deleting}
        title="Delete loan scheme?"
        description="This loan product scheme will be permanently removed."
        details={[
          { label: "Product", value: schemeDelete.target?.Prod_Name },
          { label: "Short Name", value: schemeDelete.target?.Short_Name },
          { label: "RoI (%)", value: schemeDelete.target?.RoI },
          { label: "Max Amount", value: schemeDelete.target?.Max_Sanc_Amt },
        ]}
      />
    </div>
  );
};

export default LoanSchemeComponent;
