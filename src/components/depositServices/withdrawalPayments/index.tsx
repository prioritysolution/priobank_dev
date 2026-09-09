"use client";

import InputField from "@/src/common/formFields/InputField";
import RadioField from "@/src/common/formFields/RadioFields";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import { Form, FormMessage } from "@/src/components/ui/form";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import SuccessMessage from "@/src/common/SuccessMessage";
import { PageHeader } from "@/src/components/shared";
import {
  CreditCard,
  Loader2,
  RefreshCcw,
  Save,
  Search,
  Wallet,
} from "lucide-react";
import { useState, type Dispatch, type SetStateAction } from "react";
import { Button } from "@/src/components/ui/button";
import { IoSearch } from "react-icons/io5";
import AccountSearchDialog, {
  type DepositAccountRow,
} from "@/src/components/depositServices/AccountSearchDialog";
import { useSelector } from "react-redux";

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

const DetailItem = ({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) => (
  <div className="rounded-xl border border-[#e8f0f8] bg-[#f8fbff] px-3.5 py-3">
    <p className="text-[10px] font-bold uppercase tracking-widest text-[#7a9bb5]">
      {label}
    </p>
    <p className="mt-1 text-[13px] sm:text-[14px] font-bold text-[#00264D] wrap-break-word">
      {value || "—"}
    </p>
  </div>
);

const WithdrawalPaymentsComponent = ({
  form,
  onSubmit,
  resetForm,
  showAccountDetails,
  onSelectAccount,
  openSuccessMessage,
  setOpenSuccessMessage,
  successMessage,
}: {
  form: any;
  onSubmit: any;
  resetForm: () => void;
  showAccountDetails: () => void;
  onSelectAccount: (row: DepositAccountRow) => void;
  openSuccessMessage: boolean;
  setOpenSuccessMessage: Dispatch<SetStateAction<boolean>>;
  successMessage: string;
}) => {
  const [openAcSearch, setOpenAcSearch] = useState(false);
  const accountDetails = useSelector(
    (state: any) => state.withdrawalPaymentsSlice.accountDetails,
  );
  const detailsLoading = useSelector(
    (state: any) => state.withdrawalPaymentsSlice.detailsLoading,
  );
  const detailsVisible = useSelector(
    (state: any) => state.withdrawalPaymentsSlice.detailsVisible,
  );
  const submitLoading = useSelector(
    (state: any) => state.withdrawalPaymentsSlice.submitLoading,
  );
  const paymentModeList = useSelector(
    (state: any) => state.withdrawalPaymentsSlice.paymentModeList,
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
          title="Withdrawal Payments"
          description="Record withdrawal against a savings account"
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
              {detailsVisible && (
                <button
                  type="submit"
                  form="withdrawalPaymentsForm"
                  disabled={submitLoading}
                  className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 h-9 sm:h-10 bg-[#00264D] text-white rounded-xl text-[12px] sm:text-[13px] font-bold shadow-[0_4px_14px_rgba(0,38,77,0.25)] hover:brightness-110 transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitLoading ? (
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
{/* Withdrawal Payments Form */}
        <ScrollArea className="w-full">
          <div className="pb-4">
            <Form {...form}>
              {form.formState.errors.root && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <FormMessage className="text-red-600 text-sm" />
                </div>
              )}
              <form
                id="withdrawalPaymentsForm"
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4 sm:space-y-5"
              >
                <SectionCard
                  icon={<Search size={18} />}
                  iconBg="bg-[#eaf3ff]"
                  iconColor="text-[#1560bd]"
                  title="Account Lookup"
                  subtitle="Entry Details"
                >
                  {/* Withdrawal Payments Form */}
                  <div className="rounded-xl p-3 sm:p-4">
                    <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto] md:gap-4">
                      <div className="min-w-0 w-full">
                        <DatePicker
                          control={form.control}
                          name="entryDate"
                          label="Entry Date"
                          placeholder="Select date"
                          isRequired={true}
                          disableFuture={true}
                          showCurrentDate={true}
                        />
                      </div>

                      <div className="flex min-w-0 w-full items-end gap-2">
                        <InputField
                          control={form.control}
                          name="accountNo"
                          label="Account No."
                          placeholder="Enter account number"
                          isRequired={true}
                          digitsOnly
                          formItemClassName="min-w-0 flex-1"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setOpenAcSearch(true)}
                          title="Search account"
                          className="mb-0.5 h-10 w-10 shrink-0 border-[#d0e4f5] bg-white p-0 hover:border-[#1560bd] hover:bg-[#eaf3ff]"
                        >
                          <IoSearch className="h-4 w-4 text-[#1560bd]" />
                        </Button>
                      </div>

                      <button
                        type="button"
                        onClick={showAccountDetails}
                        disabled={detailsLoading}
                        className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#00264D] px-5 text-[12px] font-bold text-white shadow-[0_4px_14px_rgba(0,38,77,0.2)] transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 md:w-auto md:whitespace-nowrap md:text-[13px]"
                      >
                        {detailsLoading ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Wallet size={15} />
                        )}
                        Show A/c Details
                      </button>
                    </div>
                  </div>
                </SectionCard>

                {detailsVisible && accountDetails && (
                  <>
                    <SectionCard
                      icon={<Wallet size={18} />}
                      iconBg="bg-emerald-50"
                      iconColor="text-emerald-600"
                      title="A/c Details With Balance"
                      subtitle="Fetched Account Information"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        <DetailItem
                          label="Account No."
                          value={accountDetails.accountNo}
                        />
                        <DetailItem
                          label="Holder Name"
                          value={accountDetails.holderName}
                        />
                        <DetailItem
                          label="Joint Holder"
                          value={accountDetails.jointHolderName}
                        />
                        <DetailItem
                          label="Product Name"
                          value={accountDetails.productName}
                        />
                        <DetailItem
                          label="Balance Amount"
                          value={`₹ ${accountDetails.balanceAmount}`}
                        />
                        <DetailItem
                          label="Branch"
                          value={accountDetails.branchName}
                        />
                        <DetailItem
                          label="Operation Mode"
                          value={accountDetails.operationMode}
                        />
                      </div>
                    </SectionCard>

                    <SectionCard
                      icon={<CreditCard size={18} />}
                      iconBg="bg-purple-50"
                      iconColor="text-purple-500"
                      title="Payment Details"
                      subtitle="Withdrawal Information"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <InputField
                          control={form.control}
                          name="bearerName"
                          label="Bearer Name"
                          placeholder="Enter bearer name"
                        />
                        <InputField
                          control={form.control}
                          name="paymentAmount"
                          label="Payment Amount"
                          placeholder="Enter payment amount"
                          type="number"
                          isRequired={true}
                        />
                        <RadioField
                          control={form.control}
                          name="paymentMode"
                          label="Payment Mode"
                          options={paymentOptions}
                          orientation="horizontal"
                          isRequired={true}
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

                      {/* <div className="mt-5 flex justify-end">
                        <button
                          type="submit"
                          disabled={submitLoading}
                          className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 h-10 bg-[#00264D] text-white rounded-xl text-[13px] font-bold shadow-[0_4px_14px_rgba(0,38,77,0.25)] hover:brightness-110 transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {submitLoading ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Save size={14} />
                          )}
                          Submit
                        </button>
                      </div> */}
                    </SectionCard>
                  </>
                )}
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

        <AccountSearchDialog
          open={openAcSearch}
          setOpen={setOpenAcSearch}
          onSelect={onSelectAccount}
        />
      </div>
    </div>
  );
};

export default WithdrawalPaymentsComponent;
