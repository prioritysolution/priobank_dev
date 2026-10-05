"use client";

import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import RadioField from "@/src/common/formFields/RadioFields";
import TextareaField from "@/src/common/formFields/TextareaField";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import { Form } from "@/src/components/ui/form";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import SuccessMessage from "@/src/common/SuccessMessage";
import { PageHeader } from "@/src/components/shared";
import {
  Banknote,
  Loader2,
  Receipt,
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
import {
  memberHasLoanAccount,
  type GroupMemberRow,
} from "@/src/components/loanServices/newApplication/GroupMembersTable";
import type { LoanGroupRow } from "@/src/container/loanServices/groupFormation/GroupFormationReducer";
import { CHARGE_TYPE } from "@/src/container/loanServices/loanDisbursement/Hooks";
import { useSelector } from "react-redux";

type ChargeSummary = {
  base: number;
  chargeType: number;
  chargeValue: number;
  loanCharge: number;
  insuranceType: number;
  insuranceValue: number;
  insuranceCharge: number;
  netPayable: number;
};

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

const DetailItem = ({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) => {
  const text =
    value === null || value === undefined || value === ""
      ? ""
      : String(value).trim();

  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5">
      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
        {label}
      </p>
      <p className="mt-0.5 truncate text-[13px] font-semibold text-slate-800">
        {text || "—"}
      </p>
    </div>
  );
};

const fmtMoney = (val: any) => {
  if (val === null || val === undefined || val === "") return "—";
  const num = Number(val);
  if (Number.isNaN(num)) return String(val);
  return `₹ ${num.toLocaleString("en-IN")}`;
};

const fmtRupees = (val: number) =>
  `₹${val.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const chargeBasis = (type: number, value: number) =>
  type === CHARGE_TYPE.PERCENTAGE
    ? `${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}%`
    : "Fixed";

const SummaryRow = ({
  label,
  value,
  basis,
  emphasis = false,
  negative = false,
}: {
  label: string;
  value: string;
  basis?: string;
  emphasis?: boolean;
  negative?: boolean;
}) => (
  <div
    className={`flex items-center justify-between gap-3 px-4 py-2.5 ${
      emphasis ? "bg-[#eaf3ff]" : ""
    }`}
  >
    <span
      className={`text-[12.5px] ${
        emphasis ? "font-bold text-[#00264D]" : "font-medium text-slate-600"
      }`}
    >
      {label}
    </span>
    <span
      className={`text-right font-mono text-[13px] ${
        negative
          ? "font-bold text-red-600"
          : emphasis
            ? "font-bold text-[#00264D]"
            : "font-semibold text-slate-800"
      }`}
    >
      {value}
      {basis && (
        <span className="ml-1.5 text-[11px] font-medium text-slate-400">
          ({basis})
        </span>
      )}
    </span>
  </div>
);

const DisbursementComponent = ({
  form,
  onSubmit,
  resetForm,
  loading,
  searchLoading,
  applicationDetails,
  paymentModeLocked = false,
  chargeSummary,
  isGroup,
  groupMembers,
  onSearch,
  onSelectApplication,
  onSelectGroup,
  onSelectGroupMember,
  openSuccessMessage,
  setOpenSuccessMessage,
  successMessage,
}: {
  form: any;
  onSubmit: any;
  resetForm: () => void;
  loading: boolean;
  searchLoading: boolean;
  applicationDetails: any;
  paymentModeLocked?: boolean;
  chargeSummary: ChargeSummary;
  isGroup: boolean;
  groupMembers: GroupMemberRow[];
  onSearch: () => void;
  onSelectApplication: (row: LoanApplRow) => void;
  onSelectGroup: (row: LoanGroupRow) => void;
  onSelectGroupMember: (member: GroupMemberRow) => void;
  openSuccessMessage: boolean;
  setOpenSuccessMessage: Dispatch<SetStateAction<boolean>>;
  successMessage: string;
}) => {
  const [openApplSearch, setOpenApplSearch] = useState(false);
  const [openGroupSearch, setOpenGroupSearch] = useState(false);
  const paymentModes = useSelector(
    (state: any) => state.loanDisbursementSlice?.paymentModes || [],
  );
  const chargeTypes = useSelector(
    (state: any) => state.loanDisbursementSlice?.chargeTypes || [],
  );

  const isChargePercent = chargeSummary.chargeType === CHARGE_TYPE.PERCENTAGE;
  const isInsurancePercent =
    chargeSummary.insuranceType === CHARGE_TYPE.PERCENTAGE;

  const selectedApplNo = String(
    applicationDetails?.Appl_No || form.watch("search_appl_no") || "",
  ).trim();

  const groupApps = groupMembers.filter((m) => {
    const applNo = String(m.Appl_No ?? "").trim();
    return Boolean(applNo && applNo !== "0" && memberHasLoanAccount(m));
  });

  return (
    <div className="flex h-full w-full justify-between rounded-lg bg-[#fefefe]">
      <div className="flex w-full flex-col justify-start gap-3 overflow-hidden rounded-lg border-2 p-2">
        <PageHeader
          title="Loan Disbursement"
          description="Disburse sanctioned loan amount"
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
              {applicationDetails && (
                <button
                  type="submit"
                  form="loanDisbursementForm"
                  disabled={loading}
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
                id="loanDisbursementForm"
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <SectionCard
                  icon={<Search size={18} />}
                  iconBg="bg-[#eaf3ff]"
                  iconColor="text-[#1560bd]"
                  title="Application Lookup"
                  subtitle="Show application details"
                >
                  <div className="space-y-4 rounded-xl p-3 sm:p-4">
                    <RadioField
                      control={form.control}
                      name="application_for"
                      label="Application Type"
                      options={APPLICATION_TYPE_OPTIONS}
                      orientation="horizontal"
                      isRequired
                    />

                    {isGroup ? (
                      <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.2fr)_auto] md:gap-4">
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
                      <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[minmax(0,1.6fr)_auto] md:gap-4">
                        <div className="flex min-w-0 w-full items-end gap-2">
                          <InputField
                            control={form.control}
                            name="search_appl_no"
                            label="Application No."
                            placeholder="Enter application number"
                            isRequired
                            digitsOnly
                            formItemClassName="min-w-0 flex-1"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpenApplSearch(true)}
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
                          Show Details
                        </button>
                      </div>
                    )}
                  </div>
                </SectionCard>

                {isGroup && groupApps.length > 0 && (
                  <SectionCard
                    icon={<Users size={18} />}
                    iconBg="bg-violet-50"
                    iconColor="text-violet-600"
                    title="Group Applications"
                    subtitle="Select a member application to disburse"
                  >
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[720px] text-left text-sm">
                        <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                          <tr>
                            <th className="px-3 py-2.5">Appl No</th>
                            <th className="px-3 py-2.5">Member</th>
                            <th className="px-3 py-2.5">Product</th>
                            <th className="px-3 py-2.5 text-right">Sanc Amt</th>
                            <th className="px-3 py-2.5 text-right">Disb Amt</th>
                            <th className="px-3 py-2.5 text-center">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {groupApps.map((member, index) => {
                            const applNo = String(member.Appl_No || "").trim();
                            const isSelected = selectedApplNo === applNo;
                            return (
                              <tr
                                key={`${applNo}-${member.Member_Code || index}`}
                                className={`border-t border-slate-100 ${
                                  isSelected
                                    ? "bg-[#eaf3ff] text-[#00264D]"
                                    : "text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                <td className="px-3 py-2.5 font-semibold">
                                  {applNo}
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
                                  {fmtMoney(member.Sanc_Amount)}
                                </td>
                                <td className="px-3 py-2.5 text-right">
                                  {fmtMoney(member.Disb_Amount)}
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

                {applicationDetails && (
                  <>
                    <SectionCard
                      icon={<Wallet size={18} />}
                      iconBg="bg-emerald-50"
                      iconColor="text-emerald-600"
                      title="Application Details"
                      subtitle="Sanction & remaining"
                    >
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <DetailItem
                          label="Sanction Amount"
                          value={`₹ ${applicationDetails.Sanc_Amount ?? "—"}`}
                        />
                        <DetailItem
                          label="Disbursed Amount"
                          value={`₹ ${applicationDetails.Disb_Amount ?? "0"}`}
                        />
                        <DetailItem
                          label="Remaining Amount"
                          value={`₹ ${applicationDetails.Remain_Amount ?? "—"}`}
                        />
                        <DetailItem
                          label="Member"
                          value={
                            applicationDetails.Member_Name ||
                            applicationDetails.Member_Code_Name
                          }
                        />
                        <DetailItem
                          label="Product"
                          value={
                            applicationDetails.Loan_Product ||
                            applicationDetails.Loan_Product_Name
                          }
                        />
                        <DetailItem
                          label="Bank / SB"
                          value={
                            applicationDetails.Bank_Name ||
                            applicationDetails.SB_Account_No ||
                            applicationDetails.Account_No
                          }
                        />
                      </div>
                    </SectionCard>

                    <SectionCard
                      icon={<Banknote size={18} />}
                      iconBg="bg-amber-50"
                      iconColor="text-amber-600"
                      title="Disbursement Entry"
                      subtitle="Payment details"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <DatePicker
                          control={form.control}
                          name="disb_date"
                          label="Disbursement Date"
                          placeholder="Select date"
                          isRequired
                          disableFuture
                          showCurrentDate
                        />
                        <InputField
                          control={form.control}
                          name="disb_amount"
                          label="Disbursement Amount"
                          placeholder="Enter amount"
                          type="number"
                          isRequired
                        />
                        <DropdownField
                          control={form.control}
                          name="payment_mode"
                          label="Payment Mode"
                          options={paymentModes}
                          optionLabelKey="Option_Value"
                          optionValueKey="Opt_Code"
                          sortValue="Opt_Code"
                          isSearch
                          isRequired={!paymentModeLocked}
                          disabled={paymentModeLocked}
                          hint={
                            paymentModeLocked
                              ? "Set on the loan account"
                              : undefined
                          }
                        />
                        <InputField
                          control={form.control}
                          name="ref_ac_no"
                          label="Ref A/c No."
                          placeholder="Optional reference account"
                        />
                        <div className="sm:col-span-2">
                          <TextareaField
                            control={form.control}
                            name="remarks"
                            label="Remarks"
                            placeholder="Enter remarks"
                          />
                        </div>
                      </div>
                    </SectionCard>

                    <SectionCard
                      icon={<Receipt size={18} />}
                      iconBg="bg-rose-50"
                      iconColor="text-rose-500"
                      title="Charges"
                      subtitle="Processing & insurance"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <DropdownField
                          control={form.control}
                          name="charge_type"
                          label="Processing Charge Type"
                          options={chargeTypes}
                          optionLabelKey="Opt_Description"
                          optionValueKey="Opt_Code"
                          sortValue="Opt_Code"
                          disabled
                        />
                        <InputField
                          control={form.control}
                          name="charges_amount"
                          label={
                            isChargePercent
                              ? "Processing Charge (%)"
                              : "Processing Charge (₹)"
                          }
                          placeholder={
                            isChargePercent ? "0 – 100" : "Enter fixed amount"
                          }
                          type="number"
                          isRequired
                        />
                        <DropdownField
                          control={form.control}
                          name="insurance_charge_type"
                          label="Insurance Charge Type"
                          options={chargeTypes}
                          optionLabelKey="Opt_Description"
                          optionValueKey="Opt_Code"
                          sortValue="Opt_Code"
                          disabled
                        />
                        <InputField
                          control={form.control}
                          name="insurance_charge"
                          label={
                            isInsurancePercent
                              ? "Insurance Charge (%)"
                              : "Insurance Charge (₹)"
                          }
                          placeholder={
                            isInsurancePercent ? "0 – 100" : "Enter fixed amount"
                          }
                          type="number"
                          isRequired
                        />
                      </div>

                      <div className="mt-4 divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-100">
                        <SummaryRow
                          label="Disbursement amount"
                          value={fmtRupees(chargeSummary.base)}
                        />
                        <SummaryRow
                          label="Processing charge"
                          value={fmtRupees(chargeSummary.loanCharge)}
                          basis={chargeBasis(
                            chargeSummary.chargeType,
                            chargeSummary.chargeValue,
                          )}
                        />
                        <SummaryRow
                          label="Insurance"
                          value={fmtRupees(chargeSummary.insuranceCharge)}
                          basis={chargeBasis(
                            chargeSummary.insuranceType,
                            chargeSummary.insuranceValue,
                          )}
                        />
                        <SummaryRow
                          label="Net payable"
                          value={fmtRupees(chargeSummary.netPayable)}
                          emphasis
                          negative={chargeSummary.netPayable < 0}
                        />
                      </div>
                      {chargeSummary.netPayable < 0 && (
                        <p className="mt-2 text-xs font-medium text-red-600">
                          Total charges exceed the disbursement amount.
                        </p>
                      )}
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
        open={openApplSearch}
        setOpen={setOpenApplSearch}
        onSelect={onSelectApplication}
      />

      <GroupSearchDialog
        open={openGroupSearch}
        setOpen={setOpenGroupSearch}
        onSelect={onSelectGroup}
      />
    </div>
  );
};

export default DisbursementComponent;
