"use client";

import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import RadioField from "@/src/common/formFields/RadioFields";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import { Form, FormMessage } from "@/src/components/ui/form";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CreditCard,
  Loader2,
  PenLine,
  RefreshCcw,
  Save,
  UserRound,
  Users,
} from "lucide-react";
import { useSelector } from "react-redux";
import TextareaField from "@/src/common/formFields/TextareaField";
import SuccessMessage from "@/src/common/SuccessMessage";
import MemberSearchFormInput from "@/src/common/form/memberSearchForm";
import { PageHeader } from "@/src/components/shared";
import { useState, type Dispatch, type SetStateAction } from "react";
import SpecimenUploadField from "./SpecimenUploadField";
import SpecimenViewer from "@/src/components/depositServices/depositReceipts/SpecimenViewer";
import type { SpecimenState } from "@/src/hooks/use-specimen-image";
import {
  SPECIMEN_ACCEPT,
  SPECIMEN_MAX_SIZE_MB,
  getSpecimenFileError,
} from "@/src/container/depositServices/openSavingsAc/Hooks";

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
  <div className="bg-white rounded-2xl border border-[#e8f0f8] shadow-[0_2px_12px_rgba(21,96,189,0.06)] overflow-hidden">
    <div className="px-4 sm:px-6 pt-5 pb-4 border-b border-[#f0f6fc]">
      <div className="flex items-center gap-3">
        <div
          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}
        >
          <span className={iconColor}>{icon}</span>
        </div>
        <div>
          <h3 className="text-[14px] sm:text-[15px] font-black text-[#00264D] tracking-tight leading-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[10px] sm:text-[10.5px] font-bold text-[#7a9bb5] uppercase tracking-widest mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
    <div className="px-4 sm:px-6 py-4 sm:py-5">{children}</div>
  </div>
);

const OpenSavingsAcComponent = ({
  form,
  onSubmit,
  resetForm,
  openSuccessMessage,
  setOpenSuccessMessage,
  successMessage,
  isEdit = false,
  editAccountNo,
  editLoading = false,
  editLoadError = "",
  partialPrefill = false,
  currentSpecimen,
  onRetrySpecimen,
}: {
  form: any;
  onSubmit: any;
  resetForm: () => void;
  openSuccessMessage: boolean;
  setOpenSuccessMessage: Dispatch<SetStateAction<boolean>>;
  successMessage: string;
  isEdit?: boolean;
  editAccountNo?: string | number;
  editLoading?: boolean;
  editLoadError?: string;
  partialPrefill?: boolean;
  currentSpecimen?: SpecimenState;
  onRetrySpecimen?: () => void;
}) => {
  const [onOpenFirstHolderModal, setOnOpenFirstHolderModal] = useState(false);
  const [onOpenJointHolderModal, setOnOpenJointHolderModal] = useState(false);

  const productList = useSelector(
    (state: any) => state.openSavingsAcSlice.productList,
  );
  const relationList = useSelector(
    (state: any) => state.openSavingsAcSlice.relationList,
  );
  const operationModeList = useSelector(
    (state: any) => state.openSavingsAcSlice.operationModeList,
  );
  const paymentModeList = useSelector(
    (state: any) => state.openSavingsAcSlice.paymentModeList,
  );
  const loading = useSelector(
    (state: any) => state.openSavingsAcSlice.loading,
  );

  const paymentMode = form.watch("paymentMode");

  const paymentOptions = (paymentModeList || []).map((item: any) => ({
    value: String(item.Opt_Code),
    label: item.Opt_Description,
  }));

  return (
    <div className="w-full h-full flex justify-between bg-[#fefefe] rounded-lg">
      <div className="flex flex-col justify-start rounded-lg border-2 p-2 w-full gap-5 overflow-hidden">
        <PageHeader
          title={
            isEdit
              ? `Edit Savings A/c${editAccountNo ? ` — ${editAccountNo}` : ""}`
              : "Open Savings A/c"
          }
          description={
            isEdit
              ? "Update joint holder, operation mode, nominee and specimen"
              : "Open a new savings account for members"
          }
          action={
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {isEdit && (
                <Link
                  href="/depositServices/savingsAcList"
                  className="flex items-center gap-1.5 px-3 h-9 sm:h-10 border border-[#d0e4f5] rounded-xl text-[12px] sm:text-[13px] font-semibold text-[#6b90b5] hover:bg-[#eaf3ff] hover:text-[#1560bd] hover:border-[#1560bd] transition-all"
                  title="Back to Savings A/c List"
                >
                  <ArrowLeft size={14} />
                  <span className="hidden sm:inline">Back</span>
                </Link>
              )}
              <button
                type="button"
                onClick={resetForm}
                disabled={editLoading}
                className="p-2 sm:p-2.5 border border-[#d0e4f5] rounded-xl text-[#6b90b5] hover:bg-[#eaf3ff] hover:text-[#1560bd] hover:border-[#1560bd] transition-all active:scale-95"
                title="Reset form"
              >
                <RefreshCcw size={15} />
              </button>
              <button
                type="submit"
                form="openSavingsAcForm"
                disabled={loading || editLoading || !!editLoadError}
                className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 h-9 sm:h-10 bg-[#00264D] text-white rounded-xl text-[12px] sm:text-[13px] font-bold shadow-[0_4px_14px_rgba(0,38,77,0.25)] hover:brightness-110 transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Save size={14} />
                )}
                <span>{isEdit ? "Update" : "Save"}</span>
              </button>
            </div>
          }
        />

        <ScrollArea className="w-full">
          <div>
            {isEdit && editLoading && (
              <div className="mb-4 flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs text-blue-700">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Loading account details...
              </div>
            )}
            {isEdit && partialPrefill && !editLoading && (
              <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Full account details could not be loaded. Fields were filled
                from the account list — check nominee age, relation and address
                before updating.
              </div>
            )}
            {isEdit && editLoadError ? (
              <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-100 bg-red-50/50 py-16 text-center">
                <AlertTriangle className="h-8 w-8 text-red-400" />
                <p className="text-sm font-semibold text-red-600">
                  {editLoadError}
                </p>
                <Link
                  href="/depositServices/savingsAcList"
                  className="flex items-center gap-1.5 rounded-lg border border-[#d0e4f5] bg-white px-4 py-2 text-xs font-semibold text-[#1560bd] hover:bg-[#eaf3ff]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Savings A/c List
                </Link>
              </div>
            ) : (
            <Form {...form}>
              {form.formState.errors.root && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <FormMessage className="text-red-600 text-sm" />
                </div>
              )}
              <form
                id="openSavingsAcForm"
                onSubmit={form.handleSubmit(onSubmit)}
                className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 pb-4"
              >
                <div className="space-y-4 sm:space-y-5">
                  <SectionCard
                    icon={<Calendar size={18} />}
                    iconBg="bg-[#eaf3ff]"
                    iconColor="text-[#1560bd]"
                    title="Account Details"
                    subtitle="Basic Information"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <DatePicker
                        control={form.control}
                        name="openingDate"
                        label="Opening Date"
                        placeholder="Select opening date"
                        isRequired={true}
                        disableFuture={true}
                        showCurrentDate={!isEdit}
                        disabled={isEdit}
                      />
                      <DropdownField
                        control={form.control}
                        name="productName"
                        label="Product Name"
                        options={productList}
                        optionLabelKey="Prod_Name"
                        optionValueKey="Product_Id"
                        isSearch
                        isRequired={true}
                        disabled={isEdit}
                      />
                      <div className="sm:col-span-2 space-y-4">
                        <MemberSearchFormInput
                          formMethod={form}
                          name="firstHolder"
                          onOpenModal={onOpenFirstHolderModal}
                          setonOpenModal={setOnOpenFirstHolderModal}
                          isRequired={true}
                          disabled={isEdit}
                        />
                        <InputField
                          control={form.control}
                          name="firstHolderName"
                          label="First Holder Name"
                          placeholder="Auto-filled from member search"
                          disabled={true}
                        />
                      </div>
                      <div className="sm:col-span-2 space-y-4">
                        <MemberSearchFormInput
                          formMethod={form}
                          name="jointHolder"
                          onOpenModal={onOpenJointHolderModal}
                          setonOpenModal={setOnOpenJointHolderModal}
                        />
                        <InputField
                          control={form.control}
                          name="jointHolderName"
                          label="Joint Holder Name"
                          placeholder="Auto-filled from member search"
                          disabled={true}
                        />
                        {form.formState.errors.jointHolderId && (
                          <p className="text-xs font-medium text-red-500">
                            {String(form.formState.errors.jointHolderId.message)}
                          </p>
                        )}
                      </div>
                    </div>
                  </SectionCard>

                  <SectionCard
                    icon={<Users size={18} />}
                    iconBg="bg-emerald-50"
                    iconColor="text-emerald-600"
                    title="Nominee Details"
                    subtitle="Optional Information"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <InputField
                        control={form.control}
                        name="nomineeName"
                        label="Nominee Name"
                        placeholder="Enter nominee name"
                      />
                      <InputField
                        control={form.control}
                        name="nomineeAge"
                        label="Age"
                        placeholder="Enter age"
                        type="number"
                      />
                      <DropdownField
                        control={form.control}
                        name="relation"
                        label="Relation"
                        options={relationList}
                        optionLabelKey="Opt_Description"
                        optionValueKey="Opt_Code"
                        isSearch
                      />
                      <div className="sm:col-span-2">
                        <TextareaField
                          control={form.control}
                          name="nomineeAddress"
                          label="Nominee Address"
                          placeholder="Enter nominee address"
                        />
                      </div>
                    </div>
                  </SectionCard>
                </div>

                <div className="space-y-4 sm:space-y-5">
                  <SectionCard
                    icon={<UserRound size={18} />}
                    iconBg="bg-amber-50"
                    iconColor="text-amber-600"
                    title="Operation Mode"
                    subtitle="Account Operation"
                  >
                    <DropdownField
                      control={form.control}
                      name="operationMode"
                      label="Operation Mode"
                      options={operationModeList}
                      optionLabelKey="Option_Value"
                      optionValueKey="Opt_Code"
                      isSearch
                      isRequired={true}
                    />
                  </SectionCard>

                  {!isEdit && (
                  <SectionCard
                    icon={<CreditCard size={18} />}
                    iconBg="bg-purple-50"
                    iconColor="text-purple-500"
                    title="Payment Details"
                    subtitle="Opening Amount"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <InputField
                        control={form.control}
                        name="openingAmount"
                        label="A/c Opening Amount"
                        placeholder="Enter amount"
                        type="number"
                      />
                      <RadioField
                        control={form.control}
                        name="paymentMode"
                        label="Payment Mode"
                        options={paymentOptions}
                        orientation="horizontal"
                      />
                      {String(paymentMode) === "2" && (
                        <div className="sm:col-span-2">
                          <InputField
                            control={form.control}
                            name="transactionNo"
                            label="Transaction No."
                            placeholder="Enter transaction number"
                            isRequired={true}
                          />
                        </div>
                      )}
                    </div>
                  </SectionCard>
                  )}

                  <SectionCard
                    icon={<PenLine size={18} />}
                    iconBg="bg-sky-50"
                    iconColor="text-sky-600"
                    title="Specimen Signature"
                    subtitle="Image Upload"
                  >
                    {isEdit && currentSpecimen && (
                      <div className="mb-4 flex flex-col gap-1.5">
                        <p className="text-sm font-medium text-foreground">
                          Current Specimen
                        </p>
                        <SpecimenViewer
                          specimen={currentSpecimen}
                          accountNo={
                            editAccountNo != null ? String(editAccountNo) : ""
                          }
                          onRetry={onRetrySpecimen ?? (() => {})}
                        />
                      </div>
                    )}
                    <SpecimenUploadField
                      control={form.control}
                      name="specimen"
                      label={
                        isEdit ? "Replace Specimen (optional)" : "Specimen Image"
                      }
                      accept={SPECIMEN_ACCEPT}
                      maxSizeMb={SPECIMEN_MAX_SIZE_MB}
                      validateFile={getSpecimenFileError}
                      disabled={loading || editLoading}
                    />
                  </SectionCard>
                </div>
              </form>
            </Form>
            )}
          </div>
        </ScrollArea>

        <SuccessMessage
          showSuccessMessage={openSuccessMessage}
          setShowSuccessMessage={setOpenSuccessMessage}
          successMessage={successMessage}
          showNextButton={false}
        />
      </div>
    </div>
  );
};

export default OpenSavingsAcComponent;
