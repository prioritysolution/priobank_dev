"use client";

import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Gift,
  Plus,
} from "lucide-react";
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
import DropdownField from "@/src/common/formFields/DropdownField";
import { PageHeader } from "@/src/components/shared";
import PerformanceBonusTable from "./PerformanceBonusTable";
import type {
  PerformanceBonusFormValues,
  PerformanceBonusPagination,
  PerformanceBonusRow,
} from "@/src/container/HO/performanceBonus/performanceBonusTypes";
import ConfirmDeleteDialog from "@/src/common/ConfirmDeleteDialog";
import { useDeleteConfirm } from "@/src/hooks/use-delete-confirm";

const emptyFormValues: PerformanceBonusFormValues = {
  rank_id: "",
  plan_id: "",
  comm_rate: "",
};

const resolveRankLabel = (row: PerformanceBonusRow, ranks: any[]) => {
  if (row.Rank_Name) return row.Rank_Name;
  const match = ranks.find(
    (r) => String(r.Rank_Id) === String(row.Rank_Id),
  );
  return match?.Name || match?.Rank_Name || "";
};

const resolvePlanLabel = (row: PerformanceBonusRow, plans: any[]) => {
  if (row.Plan_Name) return row.Plan_Name;
  const match = plans.find(
    (p) => String(p.Plan_Id) === String(row.Plan_Id),
  );
  return match?.Plan_Name || "";
};

const PerformanceBonusComponent = ({
  form,
  page,
  onPageChange,
  onSubmitAdd,
  onSubmitUpdate,
  deleteBonusApiCall,
}: {
  form: any;
  page: number;
  onPageChange: (page: number) => void;
  onSubmitAdd: (data: PerformanceBonusFormValues) => Promise<boolean>;
  onSubmitUpdate: (
    data: PerformanceBonusFormValues,
    id: number,
    isActive?: number,
  ) => Promise<boolean>;
  deleteBonusApiCall: (row: PerformanceBonusRow) => Promise<boolean>;
}) => {
  const bonusList = useSelector(
    (state: any) => state.performanceBonusSlice?.bonusList || [],
  );
  const rankOptions = useSelector(
    (state: any) => state.performanceBonusSlice?.rankOptions || [],
  );
  const planOptions = useSelector(
    (state: any) => state.performanceBonusSlice?.planOptions || [],
  );
  const pagination = useSelector(
    (state: any) => state.performanceBonusSlice?.pagination,
  ) as PerformanceBonusPagination | null;
  const loading = useSelector(
    (state: any) => state.performanceBonusSlice?.loading || false,
  );

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<PerformanceBonusRow | null>(
    null,
  );
  const [sortKey, setSortKey] = useState("Rank_Name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const bonusDelete = useDeleteConfirm<PerformanceBonusRow>(deleteBonusApiCall);

  const isEditMode = !!selectedRow;

  const displayRows = useMemo(() => {
    return bonusList.map((row: PerformanceBonusRow) => ({
      ...row,
      Rank_Name: resolveRankLabel(row, rankOptions),
      Plan_Name: resolvePlanLabel(row, planOptions),
    }));
  }, [bonusList, rankOptions, planOptions]);

  useEffect(() => {
    if (!dialogOpen) return;

    if (selectedRow) {
      form.reset({
        rank_id:
          selectedRow.Rank_Id !== undefined && selectedRow.Rank_Id !== null
            ? String(selectedRow.Rank_Id)
            : "",
        plan_id:
          selectedRow.Plan_Id !== undefined && selectedRow.Plan_Id !== null
            ? String(selectedRow.Plan_Id)
            : "",
        comm_rate:
          selectedRow.Comm_Rate !== undefined && selectedRow.Comm_Rate !== null
            ? String(selectedRow.Comm_Rate)
            : "",
      });
      return;
    }

    form.reset(emptyFormValues);
  }, [dialogOpen, selectedRow, form]);

  const sortedRows = useMemo(() => {
    return [...displayRows].sort((a: any, b: any) => {
      const aVal = a[sortKey] ?? "";
      const bVal = b[sortKey] ?? "";
      const cmp = String(aVal).localeCompare(String(bVal), undefined, {
        numeric: true,
      });
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [displayRows, sortKey, sortDir]);

  const totalPages = pagination?.total_pages || 1;
  const pageSize = pagination?.page_size || 50;
  const total = pagination?.total || 0;
  // Local page is source of truth so active page updates immediately on click
  const currentPage = page;

  const pageNums = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) =>
      totalPages <= 7 ||
      n === 1 ||
      n === totalPages ||
      Math.abs(n - currentPage) <= 1,
  );

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((dir) => (dir === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const handleAdd = () => {
    setSelectedRow(null);
    setDialogOpen(true);
  };

  const handleEdit = (row: PerformanceBonusRow) => {
    setSelectedRow(row);
    setDialogOpen(true);
  };

  const handleSubmit = async (values: PerformanceBonusFormValues) => {
    const success = isEditMode
      ? await onSubmitUpdate(
          values,
          selectedRow!.Id,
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
      <style>{`
        .pg-btn {
          display: inline-flex; align-items: center; justify-content: center;
          min-width: 32px; height: 32px; padding: 0 8px;
          border-radius: 8px; border: 1px solid #e2e8f0;
          background: white; color: #64748b; font-size: 12px; font-weight: 600;
          cursor: pointer; transition: all .15s;
        }
        .pg-btn:hover:not(:disabled) { background: #f8fafc; border-color: #cbd5e1; color: #1e293b; }
        .pg-btn:disabled { opacity: .35; cursor: not-allowed; }
        .pg-btn.active { background: #00264D; border-color: #00264D; color: white; font-weight: 700; }
      `}</style>

      <div className="flex w-full flex-col justify-start gap-5 overflow-hidden rounded-lg border-2 p-2 sm:p-3">
        <PageHeader
          title="Performance Bonus"
          description="Manage commission rate by rank and plan"
          action={
            <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
              <Button
                type="button"
                onClick={handleAdd}
                className="h-9 flex-1 gap-2 bg-[#00264D] px-3 text-sm font-semibold text-white hover:brightness-110 sm:flex-none sm:px-4"
              >
                <Plus className="h-4 w-4" />
                <span className="whitespace-nowrap">Add Bonus</span>
              </Button>
              <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 sm:px-3.5 sm:py-2.5">
                <Gift className="h-4 w-4 shrink-0 text-blue-500" />
                <div className="text-right">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-blue-600">
                    Total
                  </p>
                  <p className="font-mono text-base font-bold leading-none text-blue-700">
                    {total || bonusList.length}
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
            <PerformanceBonusTable
              rows={sortedRows}
              page={currentPage}
              pageSize={pageSize}
              sortKey={sortKey}
              sortDir={sortDir}
              onSort={handleSort}
              onEdit={handleEdit}
              onDelete={bonusDelete.requestDelete}
              loading={loading}
            />

            {pagination && total > pageSize && (
              <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs font-medium text-slate-400">
                  Showing{" "}
                  <span className="font-bold text-slate-700">
                    {(currentPage - 1) * pageSize + 1}–
                    {Math.min(currentPage * pageSize, total)}
                  </span>{" "}
                  of <span className="font-bold text-slate-700">{total}</span>
                </p>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    className="pg-btn"
                    disabled={currentPage <= 1 || loading}
                    onClick={() => onPageChange(1)}
                  >
                    <ChevronsLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    className="pg-btn"
                    disabled={currentPage <= 1 || loading}
                    onClick={() => onPageChange(currentPage - 1)}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>

                  {pageNums.map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`pg-btn ${n === currentPage ? "active" : ""}`}
                      disabled={loading}
                      onClick={() => onPageChange(n)}
                    >
                      {n}
                    </button>
                  ))}

                  <button
                    type="button"
                    className="pg-btn"
                    disabled={currentPage >= totalPages || loading}
                    onClick={() => onPageChange(currentPage + 1)}
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    className="pg-btn"
                    disabled={currentPage >= totalPages || loading}
                    onClick={() => onPageChange(totalPages)}
                  >
                    <ChevronsRight className="h-3.5 w-3.5" />
                  </button>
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
              {isEditMode ? "Edit Performance Bonus" : "Add Performance Bonus"}
            </DialogTitle>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="px-4 py-4 sm:px-6">
              <Form {...form}>
                <form
                  id="performanceBonusForm"
                  onSubmit={form.handleSubmit(handleSubmit)}
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                >
                  <div className="sm:col-span-2">
                    <DropdownField
                      control={form.control}
                      name="rank_id"
                      label="Rank"
                      options={rankOptions}
                      optionLabelKey="Name"
                      optionValueKey="Rank_Id"
                      isSearch
                      isRequired
                      sortValue="Rank_Id"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <DropdownField
                      control={form.control}
                      name="plan_id"
                      label="Plan"
                      options={planOptions}
                      optionLabelKey="Plan_Name"
                      optionValueKey="Plan_Id"
                      isSearch
                      isRequired
                      sortValue="Plan_Id"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <InputField
                      control={form.control}
                      name="comm_rate"
                      label="Commission Rate"
                      placeholder="Enter commission rate"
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
              form="performanceBonusForm"
              className="w-full bg-[#00264D] text-white hover:brightness-110 sm:w-auto"
            >
              {isEditMode ? "Save Changes" : "Add Bonus"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={bonusDelete.open}
        onOpenChange={bonusDelete.onOpenChange}
        onConfirm={bonusDelete.confirmDelete}
        loading={bonusDelete.deleting}
        title="Delete performance bonus?"
        description="This performance bonus entry will be permanently removed."
        details={[
          { label: "Rank", value: bonusDelete.target?.Rank_Name },
          { label: "Plan", value: bonusDelete.target?.Plan_Name },
          { label: "Comm Rate", value: bonusDelete.target?.Comm_Rate },
        ]}
      />
    </div>
  );
};

export default PerformanceBonusComponent;
