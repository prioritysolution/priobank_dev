"use client";

import InputField from "@/src/common/formFields/InputField";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import { Form, FormMessage } from "@/src/components/ui/form";
import SuccessMessage from "@/src/common/SuccessMessage";
import { PageHeader } from "@/src/components/shared";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  FileText,
  Loader2,
  Plus,
  RefreshCcw,
  Save,
  Trash2,
  Users,
} from "lucide-react";
import { useState, type Dispatch, type SetStateAction } from "react";
import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import ApplSearchFormInput from "./ApplSearchFormInput";
import GroupFormationTable, { fmtDate } from "./GroupFormationTable";
import GroupViewDialog from "./GroupViewDialog";
import type { LoanGroupRow } from "@/src/container/loanServices/groupFormation/GroupFormationReducer";
import ConfirmDeleteDialog from "@/src/common/ConfirmDeleteDialog";
import { useDeleteConfirm } from "@/src/hooks/use-delete-confirm";

const SectionCard = ({
  icon,
  iconBg,
  iconColor,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) => (
  <div className="overflow-hidden rounded-2xl border border-[#e8f0f8] bg-white shadow-[0_2px_12px_rgba(21,96,189,0.06)]">
    <div className="border-b border-[#f0f6fc] px-4 pb-4 pt-5 sm:px-6">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 ${iconBg}`}
        >
          <span className={iconColor}>{icon}</span>
        </div>
        <div>
          <h3 className="text-[14px] font-black leading-tight tracking-tight text-[#00264D] sm:text-[15px]">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-[#7a9bb5]">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
    <div className="px-4 py-4 sm:px-6 sm:py-5">{children}</div>
  </div>
);

const PAGE_SIZE = 10;

const PageButton = ({
  children,
  onClick,
  disabled,
  active,
  label,
  className = "flex",
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  label: string;
  className?: string;
}) => (
  <button
    type="button"
    aria-label={label}
    aria-current={active ? "page" : undefined}
    disabled={disabled}
    onClick={onClick}
    className={`${className} h-8 w-8 shrink-0 items-center justify-center rounded-lg border-[1.5px] text-xs font-semibold transition-all duration-100 disabled:cursor-not-allowed disabled:opacity-35 ${
      active
        ? "border-[#00264D] bg-[#00264D] font-bold text-white"
        : "border-slate-200 bg-white text-slate-500 enabled:hover:border-slate-300 enabled:hover:bg-slate-50 enabled:hover:text-slate-800"
    }`}
  >
    {children}
  </button>
);

const GroupFormationComponent = ({
  form,
  onSubmit,
  resetForm,
  loading,
  gridLoading,
  groupMembers,
  groupList,
  listLoading,
  onAddMember,
  onRemoveMember,
  openSuccessMessage,
  setOpenSuccessMessage,
  successMessage,
  viewOpen,
  viewGroup,
  viewMembers,
  viewLoading,
  onViewGroup,
  onCloseView,
  deleteLoanGroupApiCall,
}: {
  form: any;
  onSubmit: (data: any) => Promise<boolean>;
  resetForm: () => void;
  loading: boolean;
  gridLoading: boolean;
  groupMembers: any[];
  groupList: any[];
  listLoading: boolean;
  onAddMember: () => void;
  onRemoveMember: (appl_no: string) => void;
  openSuccessMessage: boolean;
  setOpenSuccessMessage: Dispatch<SetStateAction<boolean>>;
  successMessage: string;
  viewOpen: boolean;
  viewGroup: LoanGroupRow | null;
  viewMembers: any[];
  viewLoading: boolean;
  onViewGroup: (row: LoanGroupRow) => void;
  onCloseView: () => void;
  deleteLoanGroupApiCall: (row: LoanGroupRow) => Promise<boolean>;
}) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [openApplSearch, setOpenApplSearch] = useState(false);
  const [page, setPage] = useState(1);
  const groupDelete = useDeleteConfirm<LoanGroupRow>(deleteLoanGroupApiCall);

  const total = groupList.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pagedGroups = groupList.slice(startIndex, startIndex + PAGE_SIZE);
  const pageNums = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => Math.abs(n - currentPage) <= 2,
  );

  const handleOpenAdd = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    resetForm();
  };

  const handleSubmit = async (values: any) => {
    const success = await onSubmit(values);
    if (success) {
      setDialogOpen(false);
    }
  };

  return (
    <div className="flex h-full w-full justify-between rounded-lg bg-[#fefefe]">
      <div className="flex min-h-0 w-full flex-col justify-start gap-4 overflow-hidden rounded-lg border-2 p-2 sm:gap-5 sm:p-3">
        <PageHeader
          title="Group Formation"
          description="Form and view loan groups"
          action={
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                type="button"
                onClick={handleOpenAdd}
                className="h-9 gap-2 bg-[#00264D] px-4 text-sm font-semibold text-white hover:brightness-110"
              >
                <Plus className="h-4 w-4" />
                Add Group
              </Button>
              <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5">
                <Users className="h-4 w-4 text-blue-500" />
                <div className="text-right">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-blue-600">
                    Total
                  </p>
                  <p className="font-mono text-base font-bold leading-none text-blue-700">
                    {groupList.length}
                  </p>
                </div>
              </div>
            </div>
          }
        />

        <div
          className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white"
          style={{ boxShadow: "0 2px 16px #0000000d" }}
        >
          <div className="min-h-0 flex-1 overflow-auto">
            <GroupFormationTable
              rows={pagedGroups}
              loading={listLoading}
              startIndex={startIndex}
              onView={onViewGroup}
              onDelete={groupDelete.requestDelete}
            />
          </div>

          {!listLoading && total > PAGE_SIZE && (
            <div className="flex shrink-0 flex-col-reverse items-center gap-3 border-t border-slate-100 bg-white px-3 py-3 sm:flex-row sm:justify-between sm:gap-4 sm:px-6 sm:py-4">
              <p className="whitespace-nowrap text-xs font-medium text-slate-400">
                Showing{" "}
                <span className="font-bold text-slate-700">
                  {startIndex + 1}–{Math.min(startIndex + PAGE_SIZE, total)}
                </span>{" "}
                of <span className="font-bold text-slate-700">{total}</span>
              </p>

              <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
                <PageButton
                  disabled={currentPage === 1}
                  onClick={() => setPage(1)}
                  label="First page"
                  className="hidden sm:flex"
                >
                  <ChevronsLeft className="h-3.5 w-3.5" />
                </PageButton>
                <PageButton
                  disabled={currentPage === 1}
                  onClick={() => setPage(currentPage - 1)}
                  label="Previous page"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </PageButton>
                {pageNums.map((n) => (
                  <PageButton
                    key={n}
                    active={n === currentPage}
                    onClick={() => setPage(n)}
                    label={`Page ${n}`}
                  >
                    {n}
                  </PageButton>
                ))}
                <PageButton
                  disabled={currentPage === totalPages}
                  onClick={() => setPage(currentPage + 1)}
                  label="Next page"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </PageButton>
                <PageButton
                  disabled={currentPage === totalPages}
                  onClick={() => setPage(totalPages)}
                  label="Last page"
                  className="hidden sm:flex"
                >
                  <ChevronsRight className="h-3.5 w-3.5" />
                </PageButton>
              </div>
            </div>
          )}
        </div>
      </div>

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!open) handleCloseDialog();
          else setDialogOpen(true);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="flex max-h-[92vh] w-[calc(100vw-24px)] max-w-lg flex-col gap-0 overflow-hidden p-0 sm:max-w-4xl lg:max-w-6xl xl:max-w-7xl"
        >
          <DialogHeader className="shrink-0 border-b px-4 py-4 sm:px-6">
            <DialogTitle className="text-base font-bold text-[#00264D] sm:text-lg">
              Add Group Formation
            </DialogTitle>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="px-4 py-4 sm:px-6">
              {/* Group Formation Form */}
              <Form {...form}>
                {form.formState.errors.root && (
                  <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3">
                    <FormMessage className="text-sm text-red-600" />
                  </div>
                )}
                <form
                  id="loanGroupFormationForm"
                  onSubmit={form.handleSubmit(handleSubmit)}
                  className="space-y-4"
                >
                  <SectionCard
                    icon={<Users size={18} />}
                    iconBg="bg-[#eaf3ff]"
                    iconColor="text-[#1560bd]"
                    title="Group Details"
                    subtitle="Formation info"
                  >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <DatePicker
                        control={form.control}
                        name="formation_date"
                        label="Formation Date"
                        placeholder="Select date"
                        isRequired
                        disableFuture
                        showCurrentDate
                      />
                      <InputField
                        control={form.control}
                        name="group_name"
                        label="New Group Name"
                        placeholder="Enter group name"
                        isRequired
                      />
                      <InputField
                        control={form.control}
                        name="member_no"
                        label="Number of Members"
                        placeholder="Enter member count"
                        digitsOnly
                        isRequired
                      />
                      <DatePicker
                        control={form.control}
                        name="sanc_date"
                        label="Sanctioned Date"
                        placeholder="Select date"
                        isRequired
                        disableFuture
                        showCurrentDate
                      />
                    </div>
                  </SectionCard>

                  <SectionCard
                    icon={<FileText size={18} />}
                    iconBg="bg-emerald-50"
                    iconColor="text-emerald-600"
                    title="Member List"
                    subtitle="Add members to group"
                  >
                    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                      <div className="min-w-0 flex-1 sm:max-w-sm">
                        <ApplSearchFormInput
                          formMethod={form}
                          name="search_appl_no"
                          label="Member No."
                          onOpenModal={openApplSearch}
                          setonOpenModal={setOpenApplSearch}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={onAddMember}
                        disabled={gridLoading}
                        className="flex h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#00264D] px-4 text-[12px] font-bold text-white transition-all hover:brightness-110 active:scale-95 disabled:opacity-60 sm:w-auto sm:px-5 sm:text-[13px]"
                      >
                        {gridLoading ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Plus size={14} />
                        )}
                        Add
                      </button>
                    </div>

                    <div className="space-y-3 lg:hidden">
                      {groupMembers.length === 0 ? (
                        <p className="py-6 text-center text-sm text-slate-400">
                          No members added yet
                        </p>
                      ) : (
                        groupMembers.map((m, idx) => (
                          <div
                            key={m.member_code || m.appl_no}
                            className="rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                  Sl {idx + 1} · {m.member_code || m.appl_no}
                                </p>
                                <p className="truncate text-sm font-bold text-slate-800">
                                  {m.member_name || "—"}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  onRemoveMember(m.appl_no || m.member_code)
                                }
                                className="shrink-0 rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <div className="mt-3 grid grid-cols-1 gap-2 xs:grid-cols-2 sm:grid-cols-2">
                              <div className="rounded-lg bg-white px-3 py-2">
                                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                  Mobile
                                </p>
                                <p className="mt-0.5 text-sm font-medium text-slate-700">
                                  {m.mobile || "—"}
                                </p>
                              </div>
                              <div className="rounded-lg bg-white px-3 py-2">
                                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                  Ref Code / Name
                                </p>
                                <p className="mt-0.5 text-sm font-medium text-slate-700">
                                  {m.ref_code || "—"}
                                </p>
                                <p className="truncate text-xs text-slate-400">
                                  {m.ref_name || ""}
                                </p>
                              </div>
                              <div className="rounded-lg bg-white px-3 py-2 sm:col-span-2">
                                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                  Address
                                </p>
                                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                                  {m.address || "—"}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="hidden overflow-x-auto lg:block">
                      <table className="w-full min-w-[720px] text-left text-sm">
                        <thead className="bg-[#f8d7df] text-[11px] font-bold uppercase tracking-wide text-[#5c2a36]">
                          <tr>
                            <th className="px-3 py-2.5">Sl</th>
                            <th className="px-3 py-2.5">Member Code</th>
                            <th className="px-3 py-2.5">Name</th>
                            <th className="px-3 py-2.5">Mobile</th>
                            <th className="px-3 py-2.5">Ref Code / Name</th>
                            <th className="px-3 py-2.5">Address</th>
                            <th className="px-3 py-2.5 text-center">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {groupMembers.length === 0 ? (
                            <tr>
                              <td
                                colSpan={7}
                                className="px-3 py-8 text-center text-slate-400"
                              >
                                No members added yet
                              </td>
                            </tr>
                          ) : (
                            groupMembers.map((m, idx) => (
                              <tr
                                key={m.member_code || m.appl_no}
                                className="border-t border-slate-100 text-slate-700"
                              >
                                <td className="px-3 py-2.5">{idx + 1}</td>
                                <td className="whitespace-nowrap px-3 py-2.5 font-semibold">
                                  {m.member_code || m.appl_no}
                                </td>
                                <td className="px-3 py-2.5">
                                  {m.member_name || "—"}
                                </td>
                                <td className="whitespace-nowrap px-3 py-2.5">
                                  {m.mobile || "—"}
                                </td>
                                <td className="px-3 py-2.5">
                                  <p className="font-medium">
                                    {m.ref_code || "—"}
                                  </p>
                                  <p className="text-xs text-slate-400">
                                    {m.ref_name || ""}
                                  </p>
                                </td>
                                <td
                                  className="max-w-[220px] truncate px-3 py-2.5 text-xs text-slate-500"
                                  title={m.address || ""}
                                >
                                  {m.address || "—"}
                                </td>
                                <td className="px-3 py-2.5 text-center">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onRemoveMember(m.appl_no || m.member_code)
                                    }
                                    className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </SectionCard>
                </form>
              </Form>
            </div>
          </div>

          <DialogFooter className="mb-2 shrink-0 flex-col-reverse gap-2 border-t px-4 py-3 sm:flex-row sm:justify-end sm:px-6">
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto"
              onClick={handleCloseDialog}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto"
              onClick={resetForm}
            >
              <RefreshCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
            <Button
              type="submit"
              form="loanGroupFormationForm"
              disabled={loading}
              className="w-full bg-[#00264D] text-white hover:brightness-110 sm:w-auto"
            >
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              Save Group
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <GroupViewDialog
        open={viewOpen}
        group={viewGroup}
        members={viewMembers}
        loading={viewLoading}
        onClose={onCloseView}
      />

      <ConfirmDeleteDialog
        open={groupDelete.open}
        onOpenChange={groupDelete.onOpenChange}
        onConfirm={groupDelete.confirmDelete}
        loading={groupDelete.deleting}
        title="Delete loan group?"
        description="This loan group will be permanently removed."
        details={[
          { label: "Group Code", value: groupDelete.target?.Group_Code },
          { label: "Group Name", value: groupDelete.target?.Group_Name },
          {
            label: "Formation Date",
            value: groupDelete.target?.Formation_Date
              ? fmtDate(groupDelete.target.Formation_Date)
              : undefined,
          },
          { label: "Members", value: groupDelete.target?.Member_No },
        ]}
      />

      <SuccessMessage
        showSuccessMessage={openSuccessMessage}
        setShowSuccessMessage={setOpenSuccessMessage}
        successMessage={successMessage}
        showNextButton={false}
      />
    </div>
  );
};

export default GroupFormationComponent;
