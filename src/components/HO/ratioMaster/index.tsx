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
import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import RadioField from "@/src/common/formFields/RadioFields";
import { PageHeader } from "@/src/components/shared";
import RatioMasterTable from "./RatioMasterTable";
import type {
  RatioMasterFormValues,
  RatioMasterRow,
} from "@/src/container/HO/ratioMaster/ratioMasterTypes";

const PAGE_SIZE = 10;

const TYPE_OPTIONS = [
  { value: "self", label: "Self" },
  { value: "team", label: "Team" },
];

const emptyFormValues: RatioMasterFormValues = {
  rank_id: "",
  business: "",
  achievement_business: "",
  type: "self",
  business_pct: "",
};

const RatioMasterComponent = ({
  form,
  onSubmitAdd,
  onSubmitUpdate,
}: {
  form: any;
  onSubmitAdd: (data: RatioMasterFormValues) => Promise<boolean>;
  onSubmitUpdate: (
    data: RatioMasterFormValues,
    ratioId: number,
  ) => Promise<boolean>;
}) => {
  const ratioList = useSelector(
    (state: any) => state.ratioMasterSlice?.ratioList || [],
  );
  const rankOptions = useSelector(
    (state: any) => state.ratioMasterSlice?.rankOptions || [],
  );
  const loading = useSelector(
    (state: any) => state.ratioMasterSlice?.loading || false,
  );

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<RatioMasterRow | null>(null);
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState("Rank_Name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const isEditMode = !!selectedRow;

  useEffect(() => {
    if (!dialogOpen) return;

    if (selectedRow) {
      form.reset({
        rank_id:
          selectedRow.Rank_Id !== undefined && selectedRow.Rank_Id !== null
            ? String(selectedRow.Rank_Id)
            : "",
        business:
          selectedRow.Business !== undefined
            ? String(selectedRow.Business)
            : "",
        achievement_business:
          selectedRow.Achievement_Business !== undefined
            ? String(selectedRow.Achievement_Business)
            : "",
        type: selectedRow.Type
          ? String(selectedRow.Type).toLowerCase()
          : "self",
        business_pct:
          selectedRow.Business_Pct !== undefined
            ? String(selectedRow.Business_Pct)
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
      ? await onSubmitUpdate(values, selectedRow!.Ratio_Id)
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

      <Dialog open={dialogOpen} >
        <DialogContent
          showCloseButton={false}
          className="flex max-h-[92vh] w-[calc(100vw-24px)] max-w-lg flex-col gap-0 overflow-hidden p-0 sm:max-w-xl"
        >
          <DialogHeader className="shrink-0 border-b px-4 py-4 sm:px-6">
            <DialogTitle className="text-base font-bold text-[#00264D] sm:text-lg">
              {isEditMode ? "Update Ratio" : "Add Ratio"}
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
                    <DropdownField
                      control={form.control}
                      name="rank_id"
                      label="Rank"
                      options={rankOptions}
                      optionLabelKey="Rank_Name"
                      optionValueKey="Rank_Id"
                      sortValue="Rank_Id"
                      isSearch
                      isRequired
                    />
                  </div>

                  <InputField
                    control={form.control}
                    name="business"
                    label="Business"
                    placeholder="Enter business amount"
                    type="number"
                    isRequired
                  />

                  <InputField
                    control={form.control}
                    name="achievement_business"
                    label="Achievement Business"
                    placeholder="Enter achievement amount"
                    type="number"
                    isRequired
                  />

                  <div className="sm:col-span-2">
                    <RadioField
                      control={form.control}
                      name="type"
                      label="Type"
                      options={TYPE_OPTIONS}
                      orientation="horizontal"
                      isRequired
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <InputField
                      control={form.control}
                      name="business_pct"
                      label="Business (%)"
                      placeholder="Enter business percent"
                      type="number"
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
              form="ratioMasterForm"
              className="w-full bg-[#00264D] text-white hover:brightness-110 sm:w-auto"
            >
              {isEditMode ? "Update Ratio" : "Add Ratio"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RatioMasterComponent;
