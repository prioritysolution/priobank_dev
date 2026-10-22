"use client";

import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Percent, Plus } from "lucide-react";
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
import { PageHeader } from "@/src/components/shared";
import RatioMasterTable from "./RatioMasterTable";
import type {
  RatioMasterFormValues,
  RatioMasterRow,
} from "@/src/container/HO/ratioMaster/ratioMasterTypes";
import ConfirmDeleteDialog from "@/src/common/ConfirmDeleteDialog";
import { useDeleteConfirm } from "@/src/hooks/use-delete-confirm";

const PAGE_SIZE = 10;

const emptyFormValues: RatioMasterFormValues = {
  rank_name: "",
  business_from: "",
  business_to: "",
  achievement_business: "",
  self_business_pct: "",
  team_business_pct: "",
};

const RatioMasterComponent = ({
  form,
  onSubmitAdd,
  onSubmitUpdate,
  deleteRatioApiCall,
}: {
  form: any;
  onSubmitAdd: (data: RatioMasterFormValues) => Promise<boolean>;
  onSubmitUpdate: (
    data: RatioMasterFormValues,
    ratioId: number,
    isActive?: number,
  ) => Promise<boolean>;
  deleteRatioApiCall: (row: RatioMasterRow) => Promise<boolean>;
}) => {
  const ratioList = useSelector(
    (state: any) => state.ratioMasterSlice?.ratioList || [],
  );
  const loading = useSelector(
    (state: any) => state.ratioMasterSlice?.loading || false,
  );

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<RatioMasterRow | null>(null);
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState("Rank_Name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const ratioDelete = useDeleteConfirm<RatioMasterRow>(deleteRatioApiCall);

  const isEditMode = !!selectedRow;

  useEffect(() => {
    if (!dialogOpen) return;

    if (selectedRow) {
      form.reset({
        rank_name: selectedRow.Rank_Name ? String(selectedRow.Rank_Name) : "",
        business_from:
          selectedRow.Business_From !== undefined &&
          selectedRow.Business_From !== null
            ? String(selectedRow.Business_From)
            : "",
        business_to:
          selectedRow.Business_To !== undefined &&
          selectedRow.Business_To !== null
            ? String(selectedRow.Business_To)
            : "",
        achievement_business:
          selectedRow.Achievement_Business !== undefined &&
          selectedRow.Achievement_Business !== null
            ? String(selectedRow.Achievement_Business)
            : selectedRow.Achv_Business !== undefined &&
                selectedRow.Achv_Business !== null
              ? String(selectedRow.Achv_Business)
              : "",
        self_business_pct:
          selectedRow.Self_Business_Pct !== undefined &&
          selectedRow.Self_Business_Pct !== null
            ? String(selectedRow.Self_Business_Pct)
            : "",
        team_business_pct:
          selectedRow.Team_Business_Pct !== undefined &&
          selectedRow.Team_Business_Pct !== null
            ? String(selectedRow.Team_Business_Pct)
            : "",
      });
      return;
    }

    form.reset(emptyFormValues);
  }, [dialogOpen, selectedRow, form]);

  const sortedRows = useMemo(() => {
    return [...ratioList].sort((a: any, b: any) => {
      const aVal = a[sortKey] ?? "";
      const bVal = b[sortKey] ?? "";
      const cmp = String(aVal).localeCompare(String(bVal), undefined, {
        numeric: true,
      });
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [ratioList, sortKey, sortDir]);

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

  const handleEdit = (row: RatioMasterRow) => {
    setSelectedRow(row);
    setDialogOpen(true);
  };

  const handleSubmit = async (values: RatioMasterFormValues) => {
    const success = isEditMode
      ? await onSubmitUpdate(
          values,
          selectedRow!.Ratio_Id,
          Number(selectedRow?.Is_Active ?? 1),
        )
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
          title="Ratio Master"
          description="Manage business ratio by rank"
          action={
            <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
              <Button
                type="button"
                onClick={handleAdd}
                className="h-9 flex-1 gap-2 bg-[#00264D] px-3 text-sm font-semibold text-white hover:brightness-110 sm:flex-none sm:px-4"
              >
                <Plus className="h-4 w-4" />
                <span className="whitespace-nowrap">Add Ratio</span>
              </Button>
              <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 sm:px-3.5 sm:py-2.5">
                <Percent className="h-4 w-4 shrink-0 text-blue-500" />
                <div className="text-right">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-blue-600">
                    Total
                  </p>
                  <p className="font-mono text-base font-bold leading-none text-blue-700">
                    {ratioList.length}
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
            <RatioMasterTable
              rows={pagedRows}
              page={page}
              pageSize={PAGE_SIZE}
              sortKey={sortKey}
              sortDir={sortDir}
              onSort={handleSort}
              onEdit={handleEdit}
              onDelete={ratioDelete.requestDelete}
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

      <Dialog open={dialogOpen}>
        <DialogContent
          showCloseButton={false}
          className="flex max-h-[92vh] w-[calc(100vw-24px)] max-w-lg flex-col gap-0 overflow-hidden p-0 sm:max-w-xl"
        >
          <DialogHeader className="shrink-0 border-b px-4 py-4 sm:px-6">
            <DialogTitle className="text-base font-bold text-[#00264D] sm:text-lg">
              {isEditMode ? "Edit Ratio" : "Add Ratio"}
            </DialogTitle>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="px-4 py-4 sm:px-6">
              <Form {...form}>
                <form
                  id="ratioMasterForm"
                  onSubmit={form.handleSubmit(handleSubmit)}
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                >
                  <div className="sm:col-span-2">
                    <InputField
                      control={form.control}
                      name="rank_name"
                      label="Rank"
                      placeholder="Enter rank name"
                      isRequired
                    />
                  </div>

                  <InputField
                    control={form.control}
                    name="business_from"
                    label="Business From"
                    placeholder="Enter from amount"
                    type="number"
                    isRequired
                  />

                  <InputField
                    control={form.control}
                    name="business_to"
                    label="Business To"
                    placeholder="Enter to amount"
                    type="number"
                    isRequired
                  />

                  <div className="sm:col-span-2">
                    <InputField
                      control={form.control}
                      name="achievement_business"
                      label="Achievement Business"
                      placeholder="Enter achievement amount"
                      type="number"
                      isRequired
                    />
                  </div>

                  <InputField
                    control={form.control}
                    name="self_business_pct"
                    label="Self Business (%)"
                    placeholder="Enter self business percent"
                    type="number"
                    isRequired
                  />

                  <InputField
                    control={form.control}
                    name="team_business_pct"
                    label="Team Business (%)"
                    placeholder="Enter team business percent"
                    type="number"
                    isRequired
                  />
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
              form="ratioMasterForm"
              className="w-full bg-[#00264D] text-white hover:brightness-110 sm:w-auto"
            >
              {isEditMode ? "Save Changes" : "Add Ratio"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={ratioDelete.open}
        onOpenChange={ratioDelete.onOpenChange}
        onConfirm={ratioDelete.confirmDelete}
        loading={ratioDelete.deleting}
        title="Delete business ratio?"
        description="This ratio slab will be permanently removed."
        details={[
          { label: "Rank", value: ratioDelete.target?.Rank_Name },
          {
            label: "Business From",
            value: ratioDelete.target?.Business_From ?? ratioDelete.target?.Business,
          },
          { label: "Business To", value: ratioDelete.target?.Business_To },
          {
            label: "Achievement Business",
            value: ratioDelete.target?.Achievement_Business,
          },
        ]}
      />
    </div>
  );
};

export default RatioMasterComponent;
