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
import InputField from "@/src/common/formFields/InputField";
import RadioField from "@/src/common/formFields/RadioFields";
import { PageHeader } from "@/src/components/shared";
import DepositeSchemeTable from "./DepositeSchemeTable";
import type {
  DepositeSchemeFormValues,
  DepositeSchemeRow,
} from "@/src/container/HO/depositeScheme/depositeSchemeTypes";
import ConfirmDeleteDialog from "@/src/common/ConfirmDeleteDialog";
import { useDeleteConfirm } from "@/src/hooks/use-delete-confirm";

const PAGE_SIZE = 10;

const ACTIVE_OPTIONS = [
  { value: "1", label: "Active" },
  { value: "0", label: "Inactive" },
];

const emptyFormValues: DepositeSchemeFormValues = {
  prod_name: "",
  short_name: "",
  roi: "",
  min_amount: "",
  prod_gl: "",
  is_active: "1",
};

const DepositeSchemeComponent = ({
  form,
  onSubmitAdd,
  onSubmitUpdate,
  deleteSchemeApiCall,
}: {
  form: any;
  onSubmitAdd: (data: DepositeSchemeFormValues) => Promise<boolean>;
  onSubmitUpdate: (
    data: DepositeSchemeFormValues,
    productId: number,
  ) => Promise<boolean>;
  deleteSchemeApiCall: (row: DepositeSchemeRow) => Promise<boolean>;
}) => {
  const schemeList = useSelector(
    (state: any) => state.depositeSchemeSlice?.schemeList || [],
  );
  const loading = useSelector(
    (state: any) => state.depositeSchemeSlice?.loading || false,
  );

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<DepositeSchemeRow | null>(null);
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState("Prod_Name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const schemeDelete = useDeleteConfirm<DepositeSchemeRow>(deleteSchemeApiCall);

  const isEditMode = !!selectedRow;

  useEffect(() => {
    if (!dialogOpen) return;

    if (selectedRow) {
      form.reset({
        prod_name: selectedRow.Prod_Name || "",
        short_name: selectedRow.Short_Name || "",
        roi: selectedRow.RoI !== undefined ? String(selectedRow.RoI) : "",
        min_amount:
          selectedRow.Min_Amount !== undefined
            ? String(selectedRow.Min_Amount)
            : "",
        prod_gl:
          selectedRow.Prod_Gl !== undefined && selectedRow.Prod_Gl !== null
            ? String(selectedRow.Prod_Gl)
            : "",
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

  const handleEdit = (row: DepositeSchemeRow) => {
    setSelectedRow(row);
    setDialogOpen(true);
  };

  const handleSubmit = async (values: DepositeSchemeFormValues) => {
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
          title="Deposit Scheme"
          description="Manage deposit product schemes"
          action={
            <div className="flex items-center gap-2">
              <Button
                type="button"
                onClick={handleAdd}
                className="h-9 gap-2 bg-[#00264D] px-4 text-sm font-semibold text-white hover:brightness-110"
              >
                <Plus className="h-4 w-4" />
                Add Scheme
              </Button>
              <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5">
                <Landmark className="h-4 w-4 text-blue-500" />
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
            <DepositeSchemeTable
              rows={pagedRows}
              page={page}
              pageSize={PAGE_SIZE}
              sortKey={sortKey}
              sortDir={sortDir}
              onSort={handleSort}
              onEdit={handleEdit}
              onDelete={schemeDelete.requestDelete}
              loading={loading}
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
          className="flex max-h-[92vh] w-[calc(100vw-24px)] max-w-lg flex-col gap-0 overflow-hidden p-0 sm:max-w-xl"
        >
          <DialogHeader className="shrink-0 border-b px-4 py-4 sm:px-6">
            <DialogTitle className="text-base font-bold text-[#00264D] sm:text-lg">
              {isEditMode ? "Edit Deposit Scheme" : "Add Deposit Scheme"}
            </DialogTitle>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="px-4 py-4 sm:px-6">
              <Form {...form}>
                <form
                  id="depositeSchemeForm"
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
                    name="min_amount"
                    label="Min Amount"
                    placeholder="Enter minimum amount"
                    type="number"
                    isRequired
                  />

                  <InputField
                    control={form.control}
                    name="prod_gl"
                    label="Product GL"
                    placeholder="Optional"
                  />

                  <div className="sm:col-span-2">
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

          <DialogFooter className="mb-2 shrink-0 flex-row justify-end gap-2 border-t px-4 py-3 sm:px-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="depositeSchemeForm"
              className="bg-[#00264D] text-white hover:brightness-110"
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
        title="Delete deposit scheme?"
        description="This deposit product scheme will be permanently removed."
        details={[
          { label: "Product", value: schemeDelete.target?.Prod_Name },
          { label: "Short Name", value: schemeDelete.target?.Short_Name },
          { label: "RoI (%)", value: schemeDelete.target?.RoI },
          { label: "Min Amount", value: schemeDelete.target?.Min_Amount },
        ]}
      />
    </div>
  );
};

export default DepositeSchemeComponent;
