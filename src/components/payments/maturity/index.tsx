"use client";

import InputField from "@/src/common/formFields/InputField";
import RadioField from "@/src/common/formFields/RadioFields";
import PolicySearchFormInput from "@/src/common/form/policySearchForm";
import { Form, FormMessage } from "@/src/components/ui/form";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import { PageHeader } from "@/src/components/shared";
import { format } from "date-fns";
import {
  CalendarCheck2,
  Landmark,
  Loader2,
  RefreshCcw,
  Save,
  ShieldCheck,
  User,
} from "lucide-react";
import { useState } from "react";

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
    <div className="px-4 sm:px-6 pt-4 pb-3 border-b border-[#f0f6fc]">
      <div className="flex items-center gap-3">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}
        >
          <span className={iconColor}>{icon}</span>
        </div>
        <div>
          <h3 className="text-[13px] sm:text-[14px] font-black text-[#00264D] tracking-tight leading-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[10px] font-bold text-[#7a9bb5] uppercase tracking-widest mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
    <div className="px-4 sm:px-5 py-4">{children}</div>
  </div>
);

const formatDisplayDate = (value?: string) => {
  if (!value) return "";
  try {
    return format(new Date(value), "dd-MM-yyyy");
  } catch {
    return value;
  }
};

const MaturityComponent = ({
  form,
  onSubmit,
  resetForm,
  loading,
  fetching,
  roiEditable = false,
}: {
  form: any;
  onSubmit: (data: any) => void;
  resetForm: () => void;
  loading: boolean;
  fetching: boolean;
  roiEditable?: boolean;
}) => {
  const [isSearchDialogOpen, setIsSearchDialogOpen] = useState(false);

  const {
    payMode,
    poliNo,
    maturityDate,
    isPremature,
    purpName,
    totalDeposit,
    interestAmount,
    totalAmount,
  } = form.watch();

  const showBankDetails = payMode === "Bank";

  const handleFormSubmit = () => {
    form.handleSubmit(onSubmit)();
  };

  return (
    <div className="w-full h-full flex bg-[#fefefe] rounded-lg">
      <div className="flex flex-col rounded-lg border-2 p-2 w-full gap-4 overflow-hidden">
        <PageHeader
          title="Maturity Payment"
          description="Process matured policy payout"
          action={
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {fetching && (
                <div className="hidden sm:flex items-center gap-1.5 text-xs text-sky-600 mr-1">
                  <Loader2 size={13} className="animate-spin" />
                  Loading…
                </div>
              )}
              <button
                type="button"
                onClick={resetForm}
                className="p-2 sm:p-2.5 border border-[#d0e4f5] rounded-xl text-[#6b90b5] hover:bg-[#eaf3ff] hover:text-[#1560bd] hover:border-[#1560bd] transition-all active:scale-95"
                title="Reset form"
              >
                <RefreshCcw size={14} />
              </button>
              <button
                type="button"
                onClick={handleFormSubmit}
                className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 h-9 bg-[#00264D] text-white rounded-xl text-[12px] sm:text-[13px] font-bold shadow-[0_4px_14px_rgba(0,38,77,0.25)] hover:brightness-110 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={loading || fetching || !poliNo}
              >
                {loading ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Save size={13} />
                )}
                <span>Save</span>
              </button>
            </div>
          }
        />

        <ScrollArea className="flex-1 w-full">
          <div className="pb-4">
            <Form {...form}>
              {form.formState.errors.root && (
                <div className="mb-4 mx-1 p-3 bg-red-50 border border-red-200 rounded-xl">
                  <FormMessage className="text-red-600 text-sm" />
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleFormSubmit();
                }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5"
              >
                <div className="space-y-4">
                  <SectionCard
                    icon={<ShieldCheck size={17} />}
                    iconBg="bg-sky-50"
                    iconColor="text-sky-500"
                    title="Policy Details"
                  >
                    <div className="space-y-3">
                      <PolicySearchFormInput
                        formMethod={form}
                        name="poliNo"
                        onOpenModal={isSearchDialogOpen}
                        setonOpenModal={setIsSearchDialogOpen}
                        isRequired={true}
                        searchMode="maturity"
                      />

                      <div className="grid grid-cols-2 gap-3">
                        <InputField
                          control={form.control}
                          name="poliType"
                          label="Policy Type"
                          placeholder="Policy type"
                          disabled
                        />
                        <InputField
                          control={form.control}
                          name="policyPlan"
                          label="Policy Plan"
                          placeholder="Policy plan"
                          disabled
                        />
                        <InputField
                          control={form.control}
                          name="poliAmount"
                          label="Policy Amount"
                          placeholder="₹ 0.00"
                          disabled
                        />
                        <InputField
                          control={form.control}
                          name="maturityDate"
                          label="Maturity Date"
                          placeholder="Maturity date"
                          disabled
                          displayValue={formatDisplayDate(maturityDate)}
                        />
                      </div>
                    </div>
                  </SectionCard>

                  <SectionCard
                    icon={<User size={17} />}
                    iconBg="bg-violet-50"
                    iconColor="text-violet-500"
                    title="Member Details"
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <InputField
                        control={form.control}
                        name="memId"
                        label="Member ID"
                        placeholder="Member ID"
                        disabled
                      />
                      <InputField
                        control={form.control}
                        name="memName"
                        label="Name"
                        placeholder="Member name"
                        disabled
                      />
                      <InputField
                        control={form.control}
                        name="memMobile"
                        label="Mobile No"
                        placeholder="Mobile number"
                        disabled
                      />
                    </div>
                  </SectionCard>
                </div>

                <div className="space-y-4">
                  <SectionCard
                    icon={<CalendarCheck2 size={17} />}
                    iconBg="bg-amber-50"
                    iconColor="text-amber-500"
                    title="Maturity Details"
                    subtitle={
                      isPremature === "1"
                        ? purpName || "Premature Payout"
                        : isPremature === "0"
                          ? purpName || "Maturity Payout"
                          : "Payout Info"
                    }
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <DatePicker
                        control={form.control}
                        name="paidDate"
                        label="Payment Date"
                        placeholder="Select payment date"
                        isRequired
                        showCurrentDate={true}
                        disableFuture={true}
                      />
                      <InputField
                        control={form.control}
                        name="maturityAmount"
                        label="Maturity Amount"
                        placeholder="₹ 0.00"
                        type="number"
                        isRequired
                        disabled
                      />
                      <InputField
                        control={form.control}
                        name="roi"
                        label="ROI (%)"
                        placeholder="0.00"
                        type="number"
                        isRequired
                        disabled={!roiEditable}
                      />
                      <DatePicker
                        control={form.control}
                        name="closingDate"
                        label="Closing Date"
                        placeholder="Select closing date"
                        isRequired
                        showCurrentDate={true}
                        disableFuture={true}
                      />
                    </div>

                    {/* Amount summary — from API / ROI recalc */}
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Total Deposit Amount
                        </p>
                        <p className="mt-1 text-[15px] font-bold text-slate-800 font-mono">
                          ₹{" "}
                          {totalDeposit
                            ? Number(totalDeposit).toLocaleString("en-IN")
                            : "0"}
                        </p>
                      </div>
                      <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600/80">
                          Interest Amount
                        </p>
                        <p className="mt-1 text-[15px] font-bold text-amber-800 font-mono">
                          ₹{" "}
                          {interestAmount
                            ? Number(interestAmount).toLocaleString("en-IN")
                            : "0"}
                        </p>
                      </div>
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600/80">
                          Total Amount
                        </p>
                        <p className="mt-1 text-[15px] font-bold text-emerald-800 font-mono">
                          ₹{" "}
                          {totalAmount
                            ? Number(totalAmount).toLocaleString("en-IN")
                            : "0"}
                        </p>
                      </div>
                    </div>
                  </SectionCard>

                  <SectionCard
                    icon={<Landmark size={17} />}
                    iconBg="bg-orange-50"
                    iconColor="text-orange-500"
                    title="Payment Details"
                    subtitle="Payment Info"
                  >
                    <div className="space-y-3">
                      <RadioField
                        control={form.control}
                        name="payMode"
                        label="Payment Mode"
                        options={[
                          { value: "Cash", label: "Cash" },
                          { value: "Bank", label: "Bank" },
                        ]}
                        orientation="horizontal"
                        isRequired
                      />

                      {showBankDetails && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 space-y-3">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Member Account Details
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <InputField
                              control={form.control}
                              name="holderName"
                              label="Account Holder"
                              placeholder="Account holder name"
                              disabled
                            />
                            <InputField
                              control={form.control}
                              name="accountNo"
                              label="Account No"
                              placeholder="Account number"
                              disabled
                            />
                            <InputField
                              control={form.control}
                              name="bankName"
                              label="Bank Name"
                              placeholder="Bank name"
                              disabled
                            />
                            <InputField
                              control={form.control}
                              name="bankBranch"
                              label="Bank Branch"
                              placeholder="Bank branch"
                              disabled
                            />
                            <InputField
                              control={form.control}
                              name="bankIfsc"
                              label="IFSC"
                              placeholder="IFSC code"
                              disabled
                            />
                          </div>
                          {!form.watch("accountNo") && poliNo && (
                            <p className="text-[11px] text-amber-700">
                              No bank account found for this member. Update
                              member master details to enable Bank payout.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </SectionCard>
                </div>
              </form>
            </Form>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

export default MaturityComponent;
