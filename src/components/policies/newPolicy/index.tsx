import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import RadioField from "@/src/common/formFields/RadioFields";
import { Form, FormMessage } from "@/src/components/ui/form";

import SuccessMessage from "@/src/common/SuccessMessage";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import {
  ArrowLeft,
  Calendar,
  ImageIcon,
  Landmark,
  MapPin,
  RefreshCcw,
  Save,
  ShieldCheck,
  Upload,
  User,
  UserPlus,
  CreditCard,
  Users,
  FileText,
  Loader2,
} from "lucide-react";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import TextareaField from "@/src/common/formFields/TextareaField";
import getCookieData from "@/src/utils/getCookieData";
import IntroducerSearchFormInput from "@/src/common/form/IntroducerSearchForm";
import MemberSearchFormInput from "@/src/common/form/memberSearchForm";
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

// ── Main component ────────────────────────────────────────────────────────
const NewPolicyComponent = ({
  form,
  onSubmit,
  resetForm,
  openSuccessMessage,
  setOpenSuccessMessage,
  successMessage,
  isEnableSave,
  loading,
}: any) => {
  const handleFormSubmit = () => {
    form.handleSubmit(onSubmit)();
  };

  const handleRefresh = () => {
    resetForm();
  };

  const [onOpenReferenceModal, setonOpenReferenceModal] = useState(false);
  const [onOpenMemberModal, setonOpenMemberModal] = useState(false);

  const operateBranchData = useSelector(
    (state: any) => state.newPolicySlice.operateBranchData,
  );

  const policyType = useSelector(
    (state: any) => state.newPolicySlice.policyType,
  );
  const relationData = useSelector(
    (state: any) => state.newPolicySlice.relationData,
  );
  const policyPlan = useSelector(
    (state: any) => state.newPolicySlice.policyPlan,
  );

  const { plan, memberNo, payMode, collId } = form.watch();

  // Clear member details when memberNo changes
  useEffect(() => {
    if (memberNo) {
      form.setValue("memberName", "");
      form.setValue("membergurdainName", "");
      form.setValue("memberaddress", "");
      form.setValue("membermobile", "");
      form.setValue("memberdate", "");
      form.setValue("memberAge", "");
      form.setValue("memberrefCode", "");
      form.setValue("memberrefName", "");
    }
  }, [memberNo, form]);

  useEffect(() => {
    if (collId) {
      form.setValue("collName", "");
      form.setValue("collAssocId", "");
      form.setValue("collMobile", "");
      form.setValue("collRank", "");
    }
  }, [collId]);

  useEffect(() => {
    const selectedPlan = policyPlan.find(
      (item: any) => item.Plan_Id === Number(plan),
    );
    console.log("selectedPlan", selectedPlan);
    if (selectedPlan) {
      form.setValue(
        "term",
        `${selectedPlan.Duration} ${selectedPlan.Unit_Name}`,
      );
      form.setValue("rol", selectedPlan.Interest_Rate);
      form.setValue("duration", selectedPlan.Duration.toString());
    } else {
      form.setValue("term", "");
      form.setValue("rol", "");
      form.setValue("duration", "");
    }
  }, [plan, policyPlan, form]);

  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  useEffect(() => {
    if (typeof window !== undefined) {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");

      // Convert to string and provide fallback
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  const { amount, maturityAmount } = form.watch();

  console.log("amount", amount);
  console.log("maturityAmount", maturityAmount);

  useEffect(() => {
    if (!amount || amount === "" || amount === null || amount === undefined) {
      form.setValue("maturityAmount", "");
    }
  }, [amount, form]);




  return (
    <div className="w-full h-full flex justify-between bg-[#fefefe] rounded-lg">
      <div className="flex flex-col justify-start rounded-lg border-2 p-2 w-full gap-5 overflow-hidden">
        <PageHeader
          title="New Policy"
          description="Create a new insurance policy"
          action={
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={handleRefresh}
                className="p-2 sm:p-2.5 border border-[#d0e4f5] rounded-xl text-[#6b90b5] hover:bg-[#eaf3ff] hover:text-[#1560bd] hover:border-[#1560bd] transition-all active:scale-95"
                title="Reset form"
              >
                <RefreshCcw size={15} />
              </button>
              <button
                type="button"
                onClick={handleFormSubmit}
                disabled={!isEnableSave || loading}
                className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 h-9 sm:h-10 bg-[#00264D] text-white rounded-xl text-[12px] sm:text-[13px] font-bold shadow-[0_4px_14px_rgba(0,38,77,0.25)] hover:brightness-110 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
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

        {/* ── Page body ── */}
        <ScrollArea className="w-full">
          {/* max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 */}
          <div className="">
            <Form {...form}>
              {/* Root error message */}
              {form.formState.errors.root && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <FormMessage className="text-red-600 text-sm" />
                </div>
              )}
              <form
                onSubmit={handleFormSubmit}
                className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6"
              >
                {/* ── SECTION 1: Member Details ── */}
                <SectionCard
                  icon={<User size={18} />}
                  iconBg="bg-[#eaf3ff]"
                  iconColor="text-[#1560bd]"
                  title="Member Details"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* <InputField
                      control={form.control}
                      name="memberNo"
                      label="Member Number"
                      placeholder="Enter member number"
                    /> */}
                    <MemberSearchFormInput
                      formMethod={form}
                      name="memberNo"
                      onOpenModal={onOpenMemberModal}
                      setonOpenModal={setonOpenMemberModal}
                      isRequired={true}
                    />

                    <InputField
                      control={form.control}
                      name="memberName"
                      label="Member Name"
                      placeholder="Enter member name"
                      disabled={true}
                    />
                    <InputField
                      control={form.control}
                      name="membergurdainName"
                      label="Guardian Name"
                      placeholder="Enter guardian name"
                      disabled={true}
                    />
                    <TextareaField
                      control={form.control}
                      name="memberaddress"
                      label="Address"
                      placeholder="Enter address"
                      rows={3}
                      disabled={true}
                    />
                    <InputField
                      control={form.control}
                      name="membermobile"
                      label="Mobile"
                      placeholder="Enter mobile number"
                      disabled={true}
                    />

                    <InputField
                      control={form.control}
                      name="memberAge"
                      label="Age"
                      placeholder="Enter age"
                      disabled={true}
                    />

                    <InputField
                      control={form.control}
                      name="memberrefCode"
                      label="Reference Code"
                      placeholder="Enter reference code"
                      disabled={true}
                    />
                    <InputField
                      control={form.control}
                      name="memberrefName"
                      label="Reference Name"
                      placeholder="Enter reference name"
                      disabled={true}
                    />
                  </div>
                </SectionCard>

                {/* ── SECTION 2: Plan Details ── */}
                <SectionCard
                  icon={<FileText size={18} />}
                  iconBg="bg-orange-50"
                  iconColor="text-orange-500"
                  title="Plan Details"
                  subtitle="Policy Information"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <DatePicker
                      control={form.control}
                      name="policyDate"
                      label="Policy Date"
                      placeholder="Select policy date"
                      isRequired
                      showCurrentDate={true}
                      disableFuture={true}
                    />
                    <DropdownField
                      control={form.control}
                      name="policyType"
                      label="Policy Type"
                      options={policyType}
                      optionLabelKey="Opt_Description"
                      optionValueKey="Opt_Code"
                      isSearch
                      sortValue="Opt_Code"
                      isRequired
                    />
                    <DropdownField
                      control={form.control}
                      name="plan"
                      label="Plan"
                      options={policyPlan}
                      optionLabelKey="Plan_Name"
                      optionValueKey="Plan_Id"
                      isRequired
                    />

                    <InputField
                      control={form.control}
                      name="term"
                      label="Term"
                      placeholder="Enter term"
                      disabled={true}
                      isRequired
                    />
                    <InputField
                      control={form.control}
                      name="rol"
                      label="ROI"
                      placeholder="Enter ROI"
                      disabled={true}
                      isRequired
                    />
                    <InputField
                      control={form.control}
                      name="amount"
                      label="Amount"
                      type="number"
                      placeholder="Enter amount"
                      isBlurUpdate
                      isRequired
                    />
                    <InputField
                      control={form.control}
                      name="maturityAmount"
                      label="Maturity Amount"
                      type="number"
                      placeholder="Enter maturity amount"
                      disabled={true}
                      isRequired
                    />
                    <DropdownField
                      control={form.control}
                      name="branch"
                      label="Branch"
                      options={operateBranchData}
                      optionLabelKey="Branch_Name"
                      optionValueKey="Branch_Id"
                      isSearch={true}
                      defaultValue={orgBranchId?.toString() || ""}
                      isRequired
                    />
                  </div>
                </SectionCard>

                {/* ── SECTION 4: 2nd Application Details ── */}
                <SectionCard
                  icon={<UserPlus size={18} />}
                  iconBg="bg-green-50"
                  iconColor="text-green-500"
                  title="2nd Application Details"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField
                      control={form.control}
                      name="appliName"
                      label="Name"
                      placeholder="Enter applicant name"
                    />
                    <InputField
                      control={form.control}
                      name="appliAge"
                      label="Age"
                      type="number"
                      placeholder="Enter age"
                    />
                    <DropdownField
                      control={form.control}
                      name="appliRelation"
                      label="Relation"
                      options={relationData}
                      optionLabelKey="Opt_Description"
                      optionValueKey="Opt_Code"
                      isSearch={true}
                    />
                  </div>
                </SectionCard>

                {/* ── SECTION 5: Nominee Details ── */}
                <SectionCard
                  icon={<ShieldCheck size={18} />}
                  iconBg="bg-pink-50"
                  iconColor="text-pink-500"
                  title="Nominee Details"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField
                      control={form.control}
                      name="nomiName"
                      label="Name"
                      placeholder="Enter nominee name"
                    />
                    <InputField
                      control={form.control}
                      name="nomiAge"
                      label="Age"
                      type="number"
                      placeholder="Enter age"
                    />
                    <DropdownField
                      control={form.control}
                      name="nomiRelation"
                      label="Relation"
                      options={relationData}
                      optionLabelKey="Opt_Description"
                      optionValueKey="Opt_Code"
                      isSearch={true}
                    />
                    {/* <InputField
                      control={form.control}
                      name="nomiMobile"
                      label="Mobile"
                      placeholder="Enter mobile number"
                    /> */}
                  </div>
                </SectionCard>

                {/* ── SECTION 6: Collector Details ── */}
                <div className="lg:col-span-2">
                  <SectionCard
                    icon={<Users size={18} />}
                    iconBg="bg-indigo-50"
                    iconColor="text-indigo-500"
                    title="Collector Details"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* <InputField
                        control={form.control}
                        name="collId"
                        label="Collector Id"
                        placeholder="Enter collector ID"
                      /> */}
                      <IntroducerSearchFormInput
                        formMethod={form}
                        name={"collId"}
                        onOpenModal={onOpenReferenceModal}
                        setonOpenModal={setonOpenReferenceModal}
                      />
                      <InputField
                        control={form.control}
                        name="collName"
                        label="Collector Name"
                        placeholder="Enter collector name"
                        disabled={true}
                      />
                      <InputField
                        control={form.control}
                        name="collMobile"
                        label="Mobile No"
                        placeholder="Enter mobile number"
                        disabled={true}
                      />
                      <InputField
                        control={form.control}
                        name="collRank"
                        label="Rank"
                        placeholder="Enter rank"
                        disabled={true}
                      />
                    </div>
                  </SectionCard>
                </div>
                {/* ── SECTION 7: Payment Details (Full Width) ── */}
                <div className="lg:col-span-2">
                  <SectionCard
                    icon={<CreditCard size={18} />}
                    iconBg="bg-emerald-50"
                    iconColor="text-emerald-500"
                    title="Payment Details"
                  >
                    <div className="space-y-4">
                      <RadioField
                        control={form.control}
                        name="payMode"
                        label="Mode"
                        options={[
                          { value: "online", label: "Online" },
                          { value: "cash", label: "Cash" },
                        ]}
                        orientation="horizontal"
                        isRequired
                      />

                      {/* QR Code Display */}
                      {payMode === "online" && (
                        <div className="flex flex-col items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
                          <img
                            src="/upiimg.jpeg"
                            alt="YES Bank UPI QR Code – Scan & Pay"
                            className="w-56 rounded-xl border border-blue-100 shadow-sm object-contain"
                          />
                          <div className="text-center space-y-0.5">
                            <p className="text-xs font-semibold text-blue-800">
                              Scan & Pay via UPI
                            </p>
                            <p className="text-[11px] text-blue-600 font-mono">
                              yespay.bizsbiz166482@yesbankltd
                            </p>
                          </div>
                        </div>
                      )}

                      {payMode === "online" && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <InputField
                            control={form.control}
                            name="traId"
                            label="Transaction Id"
                            placeholder="Enter transaction ID"
                          />
                          <DatePicker
                            control={form.control}
                            name="traDate"
                            label="Transaction Date"
                            placeholder="Select transaction date"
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
          setShowSuccessMessage={setOpenSuccessMessage}
          showSuccessMessage={openSuccessMessage}
          successMessage={successMessage}
          showNextButton={false}
        />
      </div>
    </div>
  );
};

export default NewPolicyComponent;
