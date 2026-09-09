"use client";

import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import RadioField from "@/src/common/formFields/RadioFields";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import { Form } from "@/src/components/ui/form";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import SuccessMessage from "@/src/common/SuccessMessage";
import { PageHeader } from "@/src/components/shared";
import {
  CreditCard,
  Loader2,
  RefreshCcw,
  Save,
  Search,
  Users,
  Wallet,
} from "lucide-react";
import { useState, type Dispatch, type SetStateAction } from "react";
import { Button } from "@/src/components/ui/button";
import { IoSearch } from "react-icons/io5";
import ApplSearchDialog, {
  type LoanApplRow,
} from "@/src/components/loanServices/groupFormation/ApplSearchDialog";
import GroupSearchDialog from "@/src/components/loanServices/newApplication/GroupSearchDialog";
import type { GroupMemberRow } from "@/src/components/loanServices/newApplication/GroupMembersTable";
import type { LoanGroupRow } from "@/src/container/loanServices/groupFormation/GroupFormationReducer";
import { useSelector } from "react-redux";
import { format } from "date-fns";

const APPLICATION_TYPE_OPTIONS = [
  { value: "individual", label: "Individual" },
  { value: "group", label: "Group" },
];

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

const DetailItem = ({ label, value }: { label: string; value?: string }) => (
  <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5">
    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
      {label}
    </p>
    <p className="mt-0.5 truncate text-[13px] font-semibold text-slate-800">
      {value?.trim() || "—"}
    </p>
  </div>
);

const fmtMoney = (val: any) => {
  if (val === null || val === undefined || val === "") return "—";
  const num = Number(val);
  if (Number.isNaN(num)) return String(val);
  return `₹ ${num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const fmtDate = (val: any) => {
  if (!val) return "—";
  try {
    return format(new Date(val), "dd-MM-yyyy");
  } catch {
    return String(val);
  }
};

const InstallmentCollectionComponent = ({
  form,
  onSubmit,
  resetForm,
  loading,
  searchLoading,
  demandDetails,
  isGroup,
  groupMembers,
  onSearch,
  onSelectAccount,
  onSelectGroup,
  onSelectGroupMember,
  branchId,
  openSuccessMessage,
  setOpenSuccessMessage,
  successMessage,
}: {
  form: any;
  onSubmit: any;
  resetForm: () => void;
  loading: boolean;
  searchLoading: boolean;
  demandDetails: any;
  isGroup: boolean;
  groupMembers: GroupMemberRow[];
  onSearch: () => void;
  onSelectAccount: (row: LoanApplRow) => void;
  onSelectGroup: (row: LoanGroupRow) => void;
  onSelectGroupMember: (member: GroupMemberRow) => void;
  branchId?: number | null;
  openSuccessMessage: boolean;
  setOpenSuccessMessage: Dispatch<SetStateAction<boolean>>;
  successMessage: string;
}) => {
  const [openAcSearch, setOpenAcSearch] = useState(false);
  const [openGroupSearch, setOpenGroupSearch] = useState(false);
  const transModes = useSelector(
    (state: any) => state.loanInstallmentSlice?.transModes || [],
  );

  const account = demandDetails?.account || null;
  const schedule: any[] = demandDetails?.schedule || [];
  const selectedAccountNo = String(
    account?.Account_No || form.watch("search_account_no") || "",
  ).trim();

  const groupAccounts = groupMembers.filter((m) => {
    const accountNo = String(m.Account_No ?? "").trim();
    return Boolean(accountNo && accountNo !== "0" && accountNo !== "-");
  });

  return (
    <div className="flex h-full w-full justify-between rounded-lg bg-[#fefefe]">
      <div className="flex w-full flex-col justify-start gap-3 overflow-hidden rounded-lg border-2 p-2">
        <PageHeader
          title="Installment Collection"
          description="Collect loan installment against account"
          action={
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-[#d0e4f5] p-2 text-[#6b90b5] transition-all hover:border-[#1560bd] hover:bg-[#eaf3ff] hover:text-[#1560bd] active:scale-95 sm:p-2.5"
                title="Reset form"
              >
                <RefreshCcw size={15} />
              </button>
              {account && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => form.handleSubmit(onSubmit)()}
                  className="flex h-9 items-center gap-1.5 rounded-xl bg-[#00264D] px-3 text-[12px] font-bold text-white shadow-[0_4px_14px_rgba(0,38,77,0.25)] transition-all hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:h-10 sm:gap-2 sm:px-5 sm:text-[13px]"
                >
                  {loading ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Save size={14} />
                  )}
                  <span>Submit</span>
                </button>
              )}
            </div>
          }
        />

        <ScrollArea className="min-h-0 w-full flex-1">
          <div className="space-y-4 pb-4">
            <Form {...form}>
              <form
                id="loanInstallmentForm"
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <SectionCard
                  icon={<Search size={18} />}
                  iconBg="bg-[#eaf3ff]"
                  iconColor="text-[#1560bd]"
                  title="Account Lookup"
                  subtitle="Show loan A/c demand"
                >
                  <div className="space-y-4 rounded-xl p-3 sm:p-4">
                    <RadioField
                      control={form.control}
                      name="application_for"
                      label="Collection Type"
                      options={APPLICATION_TYPE_OPTIONS}
                      orientation="horizontal"
                      isRequired
                    />

                    {isGroup ? (
                      <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_minmax(0,1.2fr)_auto] md:gap-4">
                        <DatePicker
                          control={form.control}
                          name="collection_date"
                          label="Collection Date"
                          placeholder="Select date"
                          isRequired
                          disableFuture
                          showCurrentDate
                        />
                        <InputField
                          control={form.control}
                          name="group_code"
                          label="Group Code"
                          placeholder="Search and select loan group"
                          disabled
                          isRequired
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setOpenGroupSearch(true)}
                          title="Search group"
                          className="mb-0.5 flex h-10 w-full shrink-0 items-center justify-center gap-2 border-[#d0e4f5] bg-white px-4 hover:border-[#1560bd] hover:bg-[#eaf3ff] md:w-auto"
                        >
                          <IoSearch className="h-4 w-4 text-[#1560bd]" />
                          <span className="md:hidden">Search Group</span>
                        </Button>
                        <InputField
                          control={form.control}
                          name="group_name"
                          label="Group Name"
                          placeholder="Auto-filled from group search"
                          disabled
                        />
                        <button
                          type="button"
                          onClick={onSearch}
                          disabled={searchLoading}
                          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#00264D] px-5 text-[12px] font-bold text-white shadow-[0_4px_14px_rgba(0,38,77,0.2)] transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 md:w-auto md:whitespace-nowrap md:text-[13px]"
                        >
                          {searchLoading ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : (
                            <Users size={15} />
                          )}
                          Show Group
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto] md:gap-4">
                        <div className="min-w-0 w-full">
                          <DatePicker
                            control={form.control}
                            name="collection_date"
                            label="Collection Date"
                            placeholder="Select date"
                            isRequired
                            disableFuture
                            showCurrentDate
                          />
                        </div>

                        <div className="flex min-w-0 w-full items-end gap-2">
                          <InputField
                            control={form.control}
                            name="search_account_no"
                            label="Account No."
                            placeholder="Enter account number"
                            digitsOnly
                            isRequired
                            formItemClassName="min-w-0 flex-1"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpenAcSearch(true)}
                            title="Search application"
                            className="mb-0.5 h-10 w-10 shrink-0 border-[#d0e4f5] bg-white p-0 hover:border-[#1560bd] hover:bg-[#eaf3ff]"
                          >
                            <IoSearch className="h-4 w-4 text-[#1560bd]" />
                          </Button>
                        </div>

                        <button
                          type="button"
                          onClick={onSearch}
                          disabled={searchLoading}
                          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#00264D] px-5 text-[12px] font-bold text-white shadow-[0_4px_14px_rgba(0,38,77,0.2)] transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 md:w-auto md:whitespace-nowrap md:text-[13px]"
                        >
                          {searchLoading ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : (
                            <Wallet size={15} />
                          )}
                          Show Demand
                        </button>
                      </div>
                    )}
                  </div>
                </SectionCard>

                {isGroup && groupAccounts.length > 0 && (
                  <SectionCard
                    icon={<Users size={18} />}
                    iconBg="bg-violet-50"
                    iconColor="text-violet-600"
                    title="Group Accounts"
                    subtitle="Select a member account to collect"
                  >
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[720px] text-left text-sm">
                        <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                          <tr>
                            <th className="px-3 py-2.5">Account No</th>
                            <th className="px-3 py-2.5">Appl No</th>
                            <th className="px-3 py-2.5">Member</th>
                            <th className="px-3 py-2.5">Product</th>
                            <th className="px-3 py-2.5 text-right">
                              Outstanding
                            </th>
                            <th className="px-3 py-2.5 text-center">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {groupAccounts.map((member, index) => {
                            const accountNo = String(
                              member.Account_No ?? "",
                            ).trim();
                            const isSelected = selectedAccountNo === accountNo;
                            return (
                              <tr
                                key={`${accountNo}-${member.Member_Code || index}`}
                                className={`border-t border-slate-100 ${
                                  isSelected
                                    ? "bg-[#eaf3ff] text-[#00264D]"
                                    : "text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                <td className="px-3 py-2.5 font-semibold">
                                  {accountNo}
                                </td>
                                <td className="px-3 py-2.5">
                                  {String(member.Appl_No || "—")}
                                </td>
                                <td className="px-3 py-2.5">
                                  {[member.Member_Code, member.Member_Name]
                                    .filter(Boolean)
                                    .join(" — ") || "—"}
                                </td>
                                <td className="px-3 py-2.5">
                                  {member.Loan_Product || "—"}
                                </td>
                                <td className="px-3 py-2.5 text-right">
                                  {fmtMoney(member.Amount_Outs)}
                                </td>
                                <td className="px-3 py-2.5 text-center">
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant={isSelected ? "outline" : "default"}
                                    disabled={searchLoading}
                                    onClick={() => onSelectGroupMember(member)}
                                    className="h-8 px-3 text-xs"
                                  >
                                    {isSelected ? "Selected" : "Select"}
                                  </Button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </SectionCard>
                )}

                {account && (
                  <>
                    <SectionCard
                      icon={<Wallet size={18} />}
                      iconBg="bg-emerald-50"
                      iconColor="text-emerald-600"
                      title="Loan A/c & Demand"
                      subtitle="Fetched demand details"
                    >
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <DetailItem
                          label="Account No."
                          value={String(account.Account_No ?? "—")}
                        />
                        <DetailItem
                          label="Appl No."
                          value={String(account.Appl_No ?? "—")}
                        />
                        <DetailItem
                          label="Member"
                          value={
                            account.Member_Code_Name || account.Member_Name
                          }
                        />
                        <DetailItem
                          label="Product"
                          value={account.Loan_Product_Name}
                        />
                        <DetailItem
                          label="Sanc Amount"
                          value={fmtMoney(account.Sanc_Amount)}
                        />
                        <DetailItem
                          label="Disbursed"
                          value={fmtMoney(account.Disb_Amount)}
                        />
                        <DetailItem
                          label="Installment Amt"
                          value={fmtMoney(account.Install_Amount)}
                        />
                        <DetailItem
                          label="Outstanding"
                          value={fmtMoney(account.Amount_Outs)}
                        />
                        <DetailItem
                          label="Demand Amount"
                          value={fmtMoney(account.Demand_Amount)}
                        />
                        <DetailItem
                          label="Overdue"
                          value={fmtMoney(account.Over_Due_Amount)}
                        />
                        <DetailItem
                          label="Due Installments"
                          value={String(account.Due_Installment_Count ?? "0")}
                        />
                        <DetailItem
                          label="Last Paid Instl No"
                          value={String(account.Last_Paid_Instl_No ?? "0")}
                        />
                      </div>
                    </SectionCard>

                    {schedule.length > 0 && (
                      <SectionCard
                        icon={<CreditCard size={18} />}
                        iconBg="bg-purple-50"
                        iconColor="text-purple-500"
                        title="Installment Schedule"
                        subtitle={`${schedule.length} installment(s)`}
                      >
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[720px] text-left text-sm">
                            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                              <tr>
                                <th className="px-3 py-2.5">Instl No</th>
                                <th className="px-3 py-2.5">Due Date</th>
                                <th className="px-3 py-2.5 text-right">
                                  Instl Amt
                                </th>
                                <th className="px-3 py-2.5 text-right">
                                  Principal
                                </th>
                                <th className="px-3 py-2.5 text-right">
                                  Interest
                                </th>
                                <th className="px-3 py-2.5 text-right">
                                  Outstanding
                                </th>
                                <th className="px-3 py-2.5 text-center">
                                  Overdue
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {schedule.map((row) => (
                                <tr
                                  key={row.Schedule_Sl ?? row.Instl_No}
                                  className={`border-t border-slate-100 ${
                                    Number(row.Is_OverDue) === 1
                                      ? "bg-red-50/60 text-red-800"
                                      : "text-slate-700"
                                  }`}
                                >
                                  <td className="px-3 py-2.5 font-semibold">
                                    {row.Instl_No}
                                  </td>
                                  <td className="px-3 py-2.5 whitespace-nowrap">
                                    {fmtDate(row.Due_Dt)}
                                  </td>
                                  <td className="px-3 py-2.5 text-right">
                                    {fmtMoney(row.Instl_Amount)}
                                  </td>
                                  <td className="px-3 py-2.5 text-right">
                                    {fmtMoney(row.Prn_Amount)}
                                  </td>
                                  <td className="px-3 py-2.5 text-right">
                                    {fmtMoney(row.Intt_Amount)}
                                  </td>
                                  <td className="px-3 py-2.5 text-right">
                                    {fmtMoney(row.Outs_Amount)}
                                  </td>
                                  <td className="px-3 py-2.5 text-center">
                                    {Number(row.Is_OverDue) === 1
                                      ? "Yes"
                                      : "No"}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </SectionCard>
                    )}

                    <SectionCard
                      icon={<CreditCard size={18} />}
                      iconBg="bg-amber-50"
                      iconColor="text-amber-600"
                      title="Collection Entry"
                      subtitle="Installment payment"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <InputField
                          control={form.control}
                          name="no_of_installment"
                          label="No. of Installments"
                          placeholder="1"
                          digitsOnly
                          isRequired
                        />
                        <InputField
                          control={form.control}
                          name="collection_amount"
                          label="Collection Amount"
                          placeholder="Enter amount"
                          type="number"
                          isRequired
                        />
                        <DropdownField
                          control={form.control}
                          name="trans_mode"
                          label="Receipt Mode"
                          options={transModes}
                          optionLabelKey="Opt_Description"
                          optionValueKey="Opt_Code"
                          sortValue="Opt_Code"
                          isSearch
                          isRequired
                        />
                      </div>
                    </SectionCard>
                  </>
                )}
              </form>
            </Form>
          </div>
        </ScrollArea>
      </div>

      <SuccessMessage
        showSuccessMessage={openSuccessMessage}
        setShowSuccessMessage={setOpenSuccessMessage}
        successMessage={successMessage}
        showNextButton={false}
      />

      <ApplSearchDialog
        open={openAcSearch}
        setOpen={setOpenAcSearch}
        onSelect={onSelectAccount}
        listSource="disbursed"
        branchId={branchId}
      />

      <GroupSearchDialog
        open={openGroupSearch}
        setOpen={setOpenGroupSearch}
        onSelect={onSelectGroup}
      />
    </div>
  );
};

export default InstallmentCollectionComponent;
