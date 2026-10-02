import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import RadioField from "@/src/common/formFields/RadioFields";
import DueEmisField from "./DueEmisField";

import { Form, FormMessage } from "@/src/components/ui/form";
import { ScrollArea } from "@/src/components/ui/scroll-area";

import { useEffect, useState } from "react";
import {
  Calendar,
  Landmark,
  Loader2,
  RefreshCcw,
  Save,
  Search,
  ShieldCheck,
  User,
} from "lucide-react";
import { useSelector } from "react-redux";

import getCookieData from "@/src/utils/getCookieData";
import PolicySearchFormInput from "@/src/common/form/policySearchForm";
import toast from "react-hot-toast";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import { PageHeader } from "@/src/components/shared";

// ── Reusable section card ─────────────────────────────────────────────────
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

interface Policy {
  Policy_Id: number | string;
  Name: string;
  Type_Name: string;
  Plan_Name: string;
  Policy_No: string;
}

interface Pagination {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
  has_prev: boolean;
  has_next: boolean;
}

interface SearchPolicyDialogProps {
  form: any;
  isOpen: boolean;
  onOpenChange: (v: boolean) => void;
  onSelect: (policy: Policy) => void;
  onSubmitgetActivePolListApiCall: (
    data: any,
    currentPage?: string,
    orgBranchId?: string,
  ) => void;
}

// ── Main component ────────────────────────────────────────────────────────
const AddInstallmentComponent = ({
  form,
  onSubmit,
  resetForm,
  showDueEmis,
  loading,
}: {
  form: any;
  onSubmit: (data: any) => void;
  resetForm: () => void;
  showDueEmis: boolean;
  loading: boolean;
}) => {
  const [isSearchDialogOpen, setIsSearchDialogOpen] = useState(false);

  const handleFormSubmit = () => {
    form.handleSubmit(onSubmit)();
  };

  const OperateBranch = useSelector(
    (state: any) => state.addInstallmentSlice.OperateBranch,
  );

  const { instPaid, poliAmount, payMode, poliNo } = form.watch();

  useEffect(() => {
    if (instPaid && poliAmount) {
      const instPaidNum = Number(instPaid);
      const poliAmountNum = Number(poliAmount);

      // Prevent 0 or negative values
      if (instPaidNum <= 0) {
        toast.error("No Of Installment Paid cannot be 0 ");
        form.setValue("instPaid", "");
        form.setValue("instAmount", "");
        form.setValue("payableAmount", "");
        return;
      }

      const totalAmount = instPaidNum * poliAmountNum;
      // console.log("totalAmount=", totalAmount);
      form.setValue("instAmount", totalAmount);
      form.setValue("payableAmount", totalAmount);
    } else {
      // Clear amounts when instPaid or poliAmount is empty
      form.setValue("instAmount", "");
      form.setValue("payableAmount", "");
      console.log("Missing values - instPaid or policyAmount is empty");
    }
  }, [instPaid, poliAmount]);

  // Clear all form fields when poliNo is empty
  useEffect(() => {
    if (!poliNo || poliNo.trim() === "") {
      form.setValue("poliType", "");
      form.setValue("Policy_Id", "");
      form.setValue("policyPlan", "");
      form.setValue("poliAmount", "");
      form.setValue("dueEmis", "");
      form.setValue("memId", "");
      form.setValue("Member_Id", "");
      form.setValue("memName", "");
      form.setValue("memMobile", "");
      form.setValue("collId", "");
      form.setValue("collName", "");
      form.setValue("collMobile", "");
      form.setValue("collRank", "");
      form.setValue("instPaid", "");
      form.setValue("instAmount", "");
      form.setValue("payableAmount", "");
      form.setValue("paidDate", "");
      form.setValue("payMode", "");
      form.setValue("transNo", "");
    }
  }, [poliNo]);

  const handleSubmit = (data: any) => {
    console.log("handleSubmit=", data);
  };

  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);

  const handleSelectMember = (data: any) => {
    console.log("Selected member:", data);
    // Populate form fields with selected member data
    form.setValue("poliNo", data.Policy_No);
    form.setValue("poliType", data.Type_Name);
    form.setValue("Plan", data.Plan_Name);
    form.setValue("poliAmount", data.Policy_Amount);
    // Add more fields as needed
    setIsMemberModalOpen(false);
  };

  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  useEffect(() => {
    if (typeof window !== undefined) {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");

      // Convert to string and provide fallback
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  return (
    <div className="w-full h-full flex bg-[#fefefe] rounded-lg">
      <div className="flex flex-col rounded-lg border-2 p-2 w-full gap-4 overflow-hidden">
        <PageHeader
          title="Add Installment"
          description="Record installment payment details"
          action={
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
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
                disabled={loading}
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

        {/* ── Page body ── */}
        <ScrollArea className="flex-1 w-full">
          <div className="pb-4">
            <Form {...form}>
              {form.formState.errors.root && (
                <div className="mb-4 mx-1 p-3 bg-red-50 border border-red-200 rounded-xl">
                  <FormMessage className="text-red-600 text-sm" />
                </div>
              )}

              <form
                onSubmit={handleFormSubmit}
                className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5"
              >
                {/* ══════════════════════════════════════════
                    LEFT COLUMN — Policy · Member · Collector
                ══════════════════════════════════════════ */}
                <div className="space-y-4">
                  {/* Policy Details */}
                  <SectionCard
                    icon={<ShieldCheck size={17} />}
                    iconBg="bg-orange-50"
                    iconColor="text-orange-500"
                    title="Policy Details"
                  >
                    <div className="space-y-3">
                      <PolicySearchFormInput
                        formMethod={form}
                        name="poliNo"
                        onOpenModal={isSearchDialogOpen}
                        setonOpenModal={setIsSearchDialogOpen}
                        isRequired={true}
                        searchMode="installment"
                      />

                      {/* Auto-filled policy fields */}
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
                        <DueEmisField
                          value={form.watch("dueEmis") || "0"}
                          label="Due EMIs"
                          placeholder="0"
                          disabled={!showDueEmis}
                          paidEmisCount={instPaid || 0}
                        />
                      </div>
                    </div>
                  </SectionCard>

                  {/* Member Details */}
                  <SectionCard
                    icon={<User size={17} />}
                    iconBg="bg-purple-50"
                    iconColor="text-purple-500"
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

                  {/* Collector Details */}
                  <SectionCard
                    icon={<User size={17} />}
                    iconBg="bg-emerald-50"
                    iconColor="text-emerald-500"
                    title="Collector Details"
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <InputField
                        control={form.control}
                        name="collId"
                        label="Collector ID"
                        placeholder="Collector ID"
                        disabled
                      />
                      <InputField
                        control={form.control}
                        name="collName"
                        label="Name"
                        placeholder="Collector name"
                        disabled
                      />
                      <InputField
                        control={form.control}
                        name="collMobile"
                        label="Mobile No"
                        placeholder="Mobile number"
                        disabled
                      />
                      <InputField
                        control={form.control}
                        name="collRank"
                        label="Rank"
                        placeholder="Rank"
                        disabled
                      />
                    </div>
                  </SectionCard>
                </div>

                {/* ══════════════════════════════════════════
                    RIGHT COLUMN — Installment · Payment
                ══════════════════════════════════════════ */}
                <div className="space-y-4">
                  {/* Installment Details */}
                  <SectionCard
                    icon={<Calendar size={17} />}
                    iconBg="bg-pink-50"
                    iconColor="text-pink-500"
                    title="Installment Details"
                    subtitle="Installment Info"
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <DatePicker
                        control={form.control}
                        name="paidDate"
                        label="Paid Date"
                        placeholder="Select paid date"
                        isRequired
                        showCurrentDate={true}
                        disableFuture={true}
                      />
                      <InputField
                        control={form.control}
                        name="instPaid"
                        label="No Of Installment Paid"
                        placeholder="Enter number"
                        type="number"
                        isRequired
                        // rules={{
                        //   required: "Number of installments is required",
                        //   min: {
                        //     value: 1,
                        //     message: "Minimum 1 installment is required",
                        //   },
                        //   validate: (value) => {
                        //     const numValue = Number(value);
                        //     if (isNaN(numValue) || numValue <= 0) {
                        //       return "Please enter a valid number greater than 0";
                        //     }
                        //     return true;
                        //   },
                        // }}
                      />
                      <InputField
                        control={form.control}
                        name="instAmount"
                        label="Installment Amount"
                        placeholder="₹ 0.00"
                        type="number"
                        disabled
                        isRequired
                      />
                      <InputField
                        control={form.control}
                        name="lateFine"
                        label="Late Fine"
                        placeholder="₹ 0.00"
                        type="number"
                        disabled
                      />
                      <InputField
                        control={form.control}
                        name="payableAmount"
                        label="Payable Amount"
                        placeholder="₹ 0.00"
                        type="number"
                        disabled
                      />
                    </div>
                  </SectionCard>

                  {/* Payment Details */}
                  <SectionCard
                    icon={<Landmark size={17} />}
                    iconBg="bg-amber-50"
                    iconColor="text-amber-500"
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
                          { value: "Online", label: "Online" },
                        ]}
                        orientation="horizontal"
                        isRequired
                      />

                      {payMode === "Online" && (
                        <InputField
                          control={form.control}
                          name="transNo"
                          label="Transaction No"
                          placeholder="Enter transaction number"
                        />
                      )}

                      <DropdownField
                        control={form.control}
                        name="branchId"
                        label="Branch"
                        options={OperateBranch}
                        optionLabelKey="Branch_Name"
                        optionValueKey="Branch_Id"
                        sortValue="Branch_Id"
                        isSearch
                        defaultValue={orgBranchId?.toString() || ""}
                        isRequired
                      />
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

export default AddInstallmentComponent;
