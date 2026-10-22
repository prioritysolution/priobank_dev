"use client";

import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import RadioField from "@/src/common/formFields/RadioFields";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import { Form, FormMessage } from "@/src/components/ui/form";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import SuccessMessage from "@/src/common/SuccessMessage";
import MemberSearchFormInput from "@/src/common/form/memberSearchForm";
import { PageHeader } from "@/src/components/shared";
import { Button } from "@/src/components/ui/button";
import {
  Calendar,
  CreditCard,
  Landmark,
  Loader2,
  Receipt,
  RefreshCcw,
  Save,
  Shield,
} from "lucide-react";
import { useSelector } from "react-redux";
import { useState, type Dispatch, type SetStateAction } from "react";
import { IoSearch } from "react-icons/io5";
import GroupSearchDialog from "./GroupSearchDialog";
import GroupMembersTable, {
  type GroupMemberRow,
} from "./GroupMembersTable";
import type { LoanGroupRow } from "@/src/container/loanServices/groupFormation/GroupFormationReducer";
import { CHARGE_TYPE } from "@/src/container/loanServices/loanDisbursement/Hooks";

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
  className = "",
}: {
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={`overflow-hidden rounded-2xl border border-[#e8f0f8] bg-white shadow-[0_2px_12px_rgba(21,96,189,0.06)] ${className}`}
  >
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
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-[#7a9bb5] sm:text-[10.5px]">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
    <div className="px-4 py-4 sm:px-6 sm:py-5">{children}</div>
  </div>
);

const NewApplicationComponent = ({
  form,
  onSubmit,
  resetForm,
  loading,
  openSuccessMessage,
  setOpenSuccessMessage,
  successMessage,
  groupMembers,
  memberAmountErrors,
  onMemberAmountChange,
  onSelectGroup,
  chargeSummary,
}: {
  form: any;
  onSubmit: any;
  resetForm: () => void;
  loading: boolean;
  openSuccessMessage: boolean;
  setOpenSuccessMessage: Dispatch<SetStateAction<boolean>>;
  successMessage: string;
  groupMembers: GroupMemberRow[];
  memberAmountErrors: Record<number, string>;
  onMemberAmountChange: (index: number, value: string) => void;
  onSelectGroup: (row: LoanGroupRow) => void;
  chargeSummary: ChargeSummary;
}) => {
  const [openFirstModal, setOpenFirstModal] = useState(false);
  const [openSecondModal, setOpenSecondModal] = useState(false);
  const [openGuarantorModal, setOpenGuarantorModal] = useState(false);
  const [openGroupSearch, setOpenGroupSearch] = useState(false);

  const productList = useSelector(
    (state: any) => state.loanNewApplicationSlice?.productList || [],
  );
  const purposeList = useSelector(
    (state: any) => state.loanNewApplicationSlice?.purposeList || [],
  );
  const repayModeList = useSelector(
    (state: any) => state.loanNewApplicationSlice?.repayModeList || [],
  );
  const relationList = useSelector(
    (state: any) => state.loanNewApplicationSlice?.relationList || [],
  );

  const applicationType = String(form.watch("application_for") || "individual");
  const isGroup = applicationType === "group";
  const repayMode = String(form.watch("repay_mode") || "");
  // const showInternalSb = !isGroup && repayMode === "87";
  const showInternalSb =  repayMode === "87";
  const showBankReceipt = repayMode === "88";
  const selectedProductId = form.watch("product_id");
  const selectedProduct = productList.find(
    (item: any) => String(item.Product_Id) === String(selectedProductId),
  );
  const maxDuration = selectedProduct?.Max_Duration;
  const maxSancAmt = Number(selectedProduct?.Max_Sanc_Amt) || 0;

  return (
    <div className="flex h-full w-full justify-between rounded-lg bg-[#fefefe]">
      <div className="flex w-full flex-col justify-start gap-3 overflow-hidden rounded-lg border-2 p-2">
        <PageHeader
          title="New Loan Application"
          description="Create a new loan application for a member or group"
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
              <button
                type="submit"
                form="loanNewApplicationForm"
                disabled={loading}
                className="flex h-9 items-center gap-1.5 rounded-xl bg-[#00264D] px-3 text-[12px] font-bold text-white shadow-[0_4px_14px_rgba(0,38,77,0.25)] transition-all hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:h-10 sm:gap-2 sm:px-5 sm:text-[13px]"
              >
                {loading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Save size={14} />
                )}
                <span>Save</span>
              </button>
            </div>
          }
        />

        <ScrollArea className="min-h-0 w-full flex-1">
          <div className="pb-4">
            <Form {...form}>
              {form.formState.errors.root && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3">
                  <FormMessage className="text-sm text-red-600" />
                </div>
              )}
              <form
                id="loanNewApplicationForm"
                onSubmit={form.handleSubmit(onSubmit)}
                className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2"
              >
                <SectionCard
                  icon={<Calendar size={18} />}
                  iconBg="bg-[#eaf3ff]"
                  iconColor="text-[#1560bd]"
                  title="Application & Applicants"
                  subtitle="Type, date, product & members"
                  className={isGroup ? "lg:col-span-2" : ""}
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                   

                    <DatePicker
                      control={form.control}
                      name="appl_date"
                      label="Application Date"
                      placeholder="Select date"
                      isRequired
                      disableFuture
                      showCurrentDate
                    />
                    <DropdownField
                      control={form.control}
                      name="product_id"
                      label="Product Name"
                      options={productList}
                      optionLabelKey="Prod_Name"
                      optionValueKey="Product_Id"
                      isSearch
                      isRequired
                    />

                    {/* Application Type */}
                      <div className="sm:col-span-2">
                      <RadioField
                        control={form.control}
                        name="application_for"
                        label="Application Type"
                        options={APPLICATION_TYPE_OPTIONS}
                        orientation="horizontal"
                        isRequired
                      />
                    </div>

                    {isGroup ? (
                      <div className="sm:col-span-2 space-y-4">
                        <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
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
                            className="flex h-10 w-full shrink-0 items-center justify-center gap-2 px-4 sm:w-auto"
                          >
                            <IoSearch className="h-3.5 w-3.5" />
                            <span className="sm:hidden">Search Group</span>
                          </Button>
                          <InputField
                            control={form.control}
                            name="group_name"
                            label="Group Name"
                            placeholder="Auto-filled from group search"
                            disabled
                          />
                        </div>
                        <GroupMembersTable
                          members={groupMembers}
                          groupName={form.watch("group_name")}
                          groupCode={form.watch("group_code")}
                          onAmountChange={onMemberAmountChange}
                          amountErrors={memberAmountErrors}
                        />
                      </div>
                    ) : (
                      <>
                        <div className="sm:col-span-2 space-y-4">
                          <MemberSearchFormInput
                            formMethod={form}
                            name="first_applicant_code"
                            label="First Applicant Code & Name"
                            onOpenModal={openFirstModal}
                            setonOpenModal={setOpenFirstModal}
                            isRequired
                          />
                          <InputField
                            control={form.control}
                            name="first_applicant_name"
                            label="First Applicant Name"
                            placeholder="Auto-filled from member search"
                            disabled
                            isRequired
                          />
                        </div>
                        <div className="sm:col-span-2 space-y-4">
                          <MemberSearchFormInput
                            formMethod={form}
                            name="second_applicant_code"
                            label="Second Applicant Code & Name"
                            onOpenModal={openSecondModal}
                            setonOpenModal={setOpenSecondModal}
                          />
                          <InputField
                            control={form.control}
                            name="second_applicant_name"
                            label="Second Applicant Name"
                            placeholder="Auto-filled from member search"
                            disabled
                          />
                        </div>
                      </>
                    )}
                  </div>
                </SectionCard>

                {!isGroup && (
                  <SectionCard
                    icon={<Shield size={18} />}
                    iconBg="bg-emerald-50"
                    iconColor="text-emerald-600"
                    title="Guarantor & Mortgage"
                    subtitle="Security details"
                  >
                    <div className="space-y-4">
                      <MemberSearchFormInput
                        formMethod={form}
                        name="guarantor_code"
                        label="Guarantor Code & Name"
                        onOpenModal={openGuarantorModal}
                        setonOpenModal={setOpenGuarantorModal}
                      />
                      <InputField
                        control={form.control}
                        name="guarantor_name"
                        label="Guarantor Name"
                        placeholder="Auto-filled from member search"
                        disabled
                      />
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <DropdownField
                          control={form.control}
                          name="relation_id"
                          label="Relation"
                          options={relationList}
                          optionLabelKey="Opt_Description"
                          optionValueKey="Opt_Code"
                          sortValue="Opt_Code"
                          isSearch
                        />
                        <InputField
                          control={form.control}
                          name="mortgage_details"
                          label="Mortgage Details"
                          placeholder="Enter mortgage details"
                        />
                      </div>
                    </div>
                  </SectionCard>
                )}

                <SectionCard
                  icon={<CreditCard size={18} />}
                  iconBg="bg-amber-50"
                  iconColor="text-amber-600"
                  title="Loan Terms & Amount"
                  subtitle="Purpose, duration & finance"
                  className={isGroup ? "lg:col-span-2" : ""}
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <DropdownField
                      control={form.control}
                      name="purpose_id"
                      label="Loan Purpose"
                      options={purposeList}
                      optionLabelKey="Purpose_Name"
                      optionValueKey="Purpose_Id"
                      sortValue="Product_Id"
                      isSearch
                      isRequired
                    />
                    <InputField
                      control={form.control}
                      name="loan_duration"
                      label="Duration"
                      placeholder={
                        maxDuration ? `Max ${maxDuration} months` : "Months"
                      }
                      digitsOnly
                      isRequired
                    />
                    <InputField
                      control={form.control}
                      name="appl_amount"
                      label="Application Amount"
                      placeholder={
                        isGroup
                          ? "Total of member amounts"
                          : maxSancAmt > 0
                            ? `Max ₹${maxSancAmt.toLocaleString("en-IN")}`
                            : "Enter amount"
                      }
                      type="number"
                      isRequired
                      readOnly={isGroup}
                      disabled={isGroup}
                    />
                    <InputField
                      control={form.control}
                      name="roi"
                      label="RoI"
                      placeholder="Auto from product"
                      type="number"
                      readOnly
                    />
                    <DropdownField
                      control={form.control}
                      name="repay_mode"
                      label="Disbursement Mode"
                      options={repayModeList}
                      optionLabelKey="Option_Value"
                      optionValueKey="Id"
                      sortValue="Opt_Code"
                      isSearch
                      isRequired
                    />
                    {showInternalSb && (
                      <InputField
                        control={form.control}
                        name="internal_sb_ac_no"
                        label="Internal S/B A/c No"
                        placeholder="Enter internal SB account no"
                      />
                    )}
                  </div>
                </SectionCard>

                <SectionCard
                  icon={<Receipt size={18} />}
                  iconBg="bg-rose-50"
                  iconColor="text-rose-500"
                  title="Charges"
                  subtitle="Processing & insurance as per product"
                  className={isGroup ? "lg:col-span-2" : ""}
                >
                  {selectedProduct ? (
                    <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-100">
                      <SummaryRow
                        label="Application amount"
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
                  ) : (
                    <p className="text-[12.5px] font-medium text-slate-500">
                      Select a product to view its charges.
                    </p>
                  )}
                  {selectedProduct && chargeSummary.netPayable < 0 && (
                    <p className="mt-2 text-xs font-medium text-red-600">
                      Total charges exceed the application amount.
                    </p>
                  )}
                </SectionCard>

                {/* Bank & Receipt */}
                {showBankReceipt && (
                  <SectionCard
                    icon={<Landmark size={18} />}
                    iconBg="bg-purple-50"
                    iconColor="text-purple-500"
                    title="Bank & Receipt"
                    subtitle="External bank & payment"
                    className={isGroup ? "lg:col-span-2" : ""}
                  >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <InputField
                        control={form.control}
                        name="bank_ifsc"
                        label="IFSC Code"
                        placeholder="Enter IFSC"
                        isUpper
                        maxLength={11}
                      />
                      <InputField
                        control={form.control}
                        name="bank_name"
                        label="Bank Name"
                        placeholder="Auto / enter bank name"
                      />
                      <InputField
                        control={form.control}
                        name="bank_branch"
                        label="Branch Name"
                        placeholder="Auto / enter branch name"
                      />
                      <InputField
                        control={form.control}
                        name="bank_ac_no"
                        label="Bank A/c No."
                        placeholder="Enter bank account no"
                        digitsOnly
                        autoComplete="off"
                        isRequired
                      />
                      <InputField
                        control={form.control}
                        name="confirm_bank_ac_no"
                        label="Confirm Bank A/c No."
                        placeholder="Re-enter bank account no"
                        digitsOnly
                        autoComplete="off"
                        isRequired
                      />
                    </div>
                  </SectionCard>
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

      <GroupSearchDialog
        open={openGroupSearch}
        setOpen={setOpenGroupSearch}
        onSelect={onSelectGroup}
      />
    </div>
  );
};

export default NewApplicationComponent;
