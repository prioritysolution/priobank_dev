"use client";

import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import RadioField from "@/src/common/formFields/RadioFields";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import { Form, FormMessage } from "@/src/components/ui/form";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import {
  Calendar,
  CreditCard,
  Loader2,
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
}: {
  form: any;
  onSubmit: any;
  resetForm: () => void;
  openSuccessMessage: boolean;
  setOpenSuccessMessage: Dispatch<SetStateAction<boolean>>;
  successMessage: string;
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
          title="Open Savings A/c"
          description="Open a new savings account for members"
          action={
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={resetForm}
                className="p-2 sm:p-2.5 border border-[#d0e4f5] rounded-xl text-[#6b90b5] hover:bg-[#eaf3ff] hover:text-[#1560bd] hover:border-[#1560bd] transition-all active:scale-95"
                title="Reset form"
              >
                <RefreshCcw size={15} />
              </button>
              <button
                type="submit"
                form="openSavingsAcForm"
                disabled={loading}
                className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 h-9 sm:h-10 bg-[#00264D] text-white rounded-xl text-[12px] sm:text-[13px] font-bold shadow-[0_4px_14px_rgba(0,38,77,0.25)] hover:brightness-110 transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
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

        <ScrollArea className="w-full">
          <div>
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
                        showCurrentDate={true}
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
                      />
                      <div className="sm:col-span-2 space-y-4">
                        <MemberSearchFormInput
                          formMethod={form}
                          name="firstHolder"
                          onOpenModal={onOpenFirstHolderModal}
                          setonOpenModal={setOnOpenFirstHolderModal}
                          isRequired={true}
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
                </div>
              </form>
            </Form>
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
