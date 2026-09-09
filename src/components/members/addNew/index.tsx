


import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import RadioField from "@/src/common/formFields/RadioFields";
import { Form, FormMessage } from "@/src/components/ui/form";
import { AddNewProps } from "@/src/container/members/addNew/AddNewTypes";
import {
  Calendar,
  ImageIcon,
  Landmark,
  Loader2,
  MapPin,
  QrCode,
  RefreshCcw,
  Save,
  ShieldCheck,
  Upload,
  User,
  UserPlus,
} from "lucide-react";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import SuccessMessage from "@/src/common/SuccessMessage";
import { Button } from "@/src/components/ui/button";
import getCookieData from "@/src/utils/getCookieData";
import IntroducerSearchFormInput from "@/src/common/form/IntroducerSearchForm";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import {
  PageHeader,
  PageSection,
  PageShell,
  PageShellContent,
  PageToolbarActions,
} from "@/src/components/shared";


// Shared section card: standardized border, heading, spacing and typography.
const SectionCard = ({
  icon,
  iconBg = "bg-blue-50",
  iconColor = "text-blue-600",
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  iconBg?: string;
  iconColor?: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) => (
  <PageSection
    title={
      <span className="flex items-center gap-2.5">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconBg}`}
        >
          <span className={iconColor}>{icon}</span>
        </span>
        <span>{title}</span>
      </span>
    }
    description={subtitle}
    padding="md"
  >
    {children}
  </PageSection>
);


// ── Main component ────────────────────────────────────────────────────────
const AddNewComponents = ({
  form,
  onSubmit,
  resetForm,

  openSuccessMessage,
  setOpenSuccessMessage,
  successMessage,
  loading,
}: AddNewProps) => {
  const OperateBranch = useSelector(
    (state: any) => state.addNewSlice.OperateBranch,
  );

  const StateList = useSelector((state: any) => state.addNewSlice.StateList);
  const DistList = useSelector((state: any) => state.addNewSlice.DistList);

  const ChargeDetails = useSelector(
    (state: any) => state.addNewSlice.ChargeDetails,
  );
  const NomRelation = useSelector(
    (state: any) => state.addNewSlice.NomRelation,
  );

  const totalShare =
    ChargeDetails?.reduce(
      (sum: number, c: any) => sum + parseFloat(c.Share || "0"),
      0,
    ) ?? 0;

  const totalMisc =
    ChargeDetails?.reduce(
      (sum: number, c: any) => sum + parseFloat(c.Misc_Charge || "0"),
      0,
    ) ?? 0;

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [showQrCode, setShowQrCode] = useState(false);
  const watchedPaymentMode = form.watch("paidMode");
  const isPaymentModeUpi = watchedPaymentMode === "UPI";

  const [onOpenModal, setonOpenModal] = useState(false);

  const handleFormSubmit = () => {
    form.handleSubmit(onSubmit)();
    setPhotoPreview(null);
  };

  // Calculate age based on date of birth
  useEffect(() => {
    const dob = form.watch("dob");
    if (dob) {
      const birthDate = new Date(dob);
      const today = new Date();
      let calculatedAge = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();

      if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birthDate.getDate())
      ) {
        calculatedAge--;
      }

      form.setValue("age", calculatedAge.toString());
    }
  }, [form.watch("dob")]);

  // const shareAmount = ChargeDetails[0]?.Share;

  // console.log("shareAmount", shareAmount);

  // Initialize fee input fields when ChargeDetails changes
  useEffect(() => {
    if (ChargeDetails && ChargeDetails.length > 0) {
      const charge = ChargeDetails[0];
      const shareAmount = charge.Share;
      console.log("shareAmount 2", shareAmount);

      // Set initial values for fee input fields
      form.setValue("registration_fee", charge.Registration || "0");
      form.setValue("share_fee", charge.Share || "0");
      form.setValue("misc_fee", charge.Misc_Charge || "0");
    }
  }, [ChargeDetails, form]);

  // Watch fee fields and update total dynamically
  useEffect(() => {
    const subscription = form.watch(
      (value: any, { name }: { name: string | undefined }) => {
        if (
          name === "registration_fee" ||
          name === "share_fee" ||
          name === "misc_fee"
        ) {
          const registration = parseFloat(value.registration_fee || "0");
          const share = parseFloat(value.share_fee || "0");
          const misc = parseFloat(value.misc_fee || "0");
          const total = registration + share + misc;

          // Update memfees with the new total
          form.setValue("memfees", total.toString());
        }
      },
    );

    return () => subscription.unsubscribe();
  }, [form]);

  const handleRefresh = () => {
    // Preserve Transaction Details values and memfees before reset
    const preservedValues = {
      registration_fee: form.watch("registration_fee"),
      share_fee: form.watch("share_fee"),
      misc_fee: form.watch("misc_fee"),
      memfees: form.watch("memfees"),
    };

    resetForm();

    // Restore preserved values after reset
    setTimeout(() => {
      form.setValue(
        "registration_fee",
        preservedValues.registration_fee || "0",
      );
      form.setValue("share_fee", preservedValues.share_fee || "0");
      form.setValue("misc_fee", preservedValues.misc_fee || "0");
      form.setValue("memfees", preservedValues.memfees || "0");
    }, 0);

    setPhotoPreview(null);
  };

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPhotoPreview(result);
        // Update form value with the file
        form.setValue("specimage", file);
      };
      reader.readAsDataURL(file);
    }
  };

  // console.log("dob", form.watch("dob"));

  const [orgBranchId, setOrgBranchId] = useState<number | null>(null);
  useEffect(() => {
    if (typeof window !== "undefined") {
      const cookieBranchId = getCookieData<number | null>("PrioBankBranchId");

      // Convert to string and provide fallback
      setOrgBranchId(cookieBranchId);
    }
  }, []);

  const { memfees } = form.watch();

  // console.log("memfees=", memfees);
  return (
    <PageShell>
      <PageHeader
        // eyebrow="Members Management"
        title="Add New Member"
        description="Register a new member and capture membership, KYC, nominee, banking, and transaction details."
        action={
          <PageToolbarActions>
            <Button
              type="button"
              variant="outline"
              size="default"
              onClick={handleRefresh}
              title="Reset form"
              aria-label="Reset form"
            >
              <RefreshCcw />
              <span className="hidden sm:inline">Reset</span>
            </Button>

            <Button
              type="button"
              variant="default"
              size="default"
              onClick={handleFormSubmit}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Save />
              )}
              Save
            </Button>
          </PageToolbarActions>
        }
      />

      <PageShellContent>
        {form.formState.errors.root && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5">
            <FormMessage className="text-sm text-red-600" />
          </div>
        )}

        <Form {...form}>

              {/* Root error message */}
<form
                onSubmit={handleFormSubmit}
                className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-[280px_minmax(0,1fr)]"
              >
                {/* ── LEFT COLUMN ── */}
                <div className="space-y-4 sm:space-y-5">
                  {/* Admission Info */}
                  <SectionCard
                    icon={<ShieldCheck size={18} />}
                    iconBg="bg-[#eaf3ff]"
                    iconColor="text-[#1560bd]"
                    title="Admission Info"
                  >
                    <div className="space-y-4">
                      <DatePicker
                        control={form.control}
                        name="adm_date"
                        label="Membership Date"
                        placeholder="Enter membership date"
                        isRequired={true}
                        // disablePastAndFuture={true}
                        disableBeforeStartDate={true}
                        disableFuture={true}
                        showCurrentDate={true}
                      />
                      <DropdownField
                        control={form.control}
                        name="branchId"
                        label="Branch"
                        options={OperateBranch}
                        optionLabelKey="Branch_Name"
                        isSearch
                        isRequired={true}
                        defaultValue={orgBranchId?.toString() || ""}
                        sortValue="Branch_Id"
                      />
                    </div>
                  </SectionCard>

                  {/* Introducer Details */}
                  <SectionCard
                    icon={<User size={18} />}
                    iconBg="bg-[#eaf3ff]"
                    iconColor="text-[#1560bd]"
                    title="Introducer Details"
                  >
                    <div className="space-y-4">
                      {/* <InputField
                        control={form.control}
                        name="introducer_code"
                        label="Introducer Code"
                        placeholder="Enter introducer code"
                        isUpper={true}
                        // isRequired={true}
                      /> */}
                      <IntroducerSearchFormInput
                        formMethod={form}
                        name={"introducer_code"}
                        onOpenModal={onOpenModal}
                        setonOpenModal={setonOpenModal}
                      />
                      <InputField
                        control={form.control}
                        name="introducer_name"
                        label="Introducer Name"
                        placeholder="Enter introducer name"
                        disabled
                        isUpper={true}
                      // isRequired={true}
                      />
                    </div>
                  </SectionCard>

                  {/* Photo Upload */}
                  <PageSection
                      title="Member Photo"
                      description="Upload the member profile photo."
                      padding="md"
                    >
                      <div>
                    <div className="flex flex-col items-center text-center">
                      {/* Hidden file input */}
                      <input
                        type="file"
                        id="photo-upload"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="hidden"
                      />

                      {/* Photo preview or placeholder */}
                      <div
                        onClick={() =>
                          document.getElementById("photo-upload")?.click()
                        }
                        className="flex h-32 w-32 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-400 transition-colors hover:border-primary/60 hover:bg-primary/5 sm:h-36 sm:w-36"
                      >
                        {photoPreview ? (
                          <img
                            src={photoPreview}
                            alt="Member photo"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <>
                            <ImageIcon size={30} className="opacity-50" />
                            <span className="text-[9px] font-black uppercase tracking-widest opacity-60">
                              Member Photo
                            </span>
                          </>
                        )}
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="default"
                        className="mt-4 w-full"
                        onClick={() =>
                          document.getElementById("photo-upload")?.click()
                        }
                      >
                        <Upload />
                        Upload Photo
                      </Button>
                      <p className="text-[9.5px] text-[#9bb5cc] mt-2 italic font-medium">
                        JPG, PNG • Max 2MB
                      </p>
                    </div>
                    </div>
                  </PageSection>
                </div>

                {/* ── RIGHT COLUMN ── */}
                <div className="space-y-4 sm:space-y-5">
                  {/* Personal Information */}
                  <SectionCard
                    icon={<User size={18} />}
                    iconBg="bg-orange-50"
                    iconColor="text-orange-500"
                    title="Personal Information"
                    subtitle="Physical & Social Identity"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <InputField
                        control={form.control}
                        name="mem_name"
                        label="Full Name"
                        placeholder="Enter member name"
                        isUpper={true}
                        isRequired={true}
                      />
                      <InputField
                        control={form.control}
                        name="guradianName"
                        label="Guardian Name"
                        isUpper={true}
                        placeholder="Father / Husband name"
                        isRequired={true}
                      />
                      <DatePicker
                        control={form.control}
                        name="dob"
                        label="Date of Birth"
                        disableFuture={true}
                        isManualInput={true}
                      />
                      <InputField
                        control={form.control}
                        name="age"
                        label="Age"
                        placeholder="Calculated automatically"
                      // disabled
                      />
                      <RadioField
                        control={form.control}
                        name="gender"
                        label="Gender"
                        options={[
                          { value: "1", label: "Male" },
                          { value: "2", label: "Female" },
                          { value: "3", label: "Other" },
                        ]}
                        isRequired={true}
                        orientation="horizontal"
                      />
                      <InputField
                        control={form.control}
                        name="occupation"
                        label="Occupation"
                        placeholder="e.g. Farmer, Teacher"
                        isUpper={true}
                      />
                      <InputField
                        control={form.control}
                        name="annualIncome"
                        label="Annual Income"
                        type="number"
                        placeholder="₹ 0.00"
                        isUpper={true}
                      />
                    </div>
                  </SectionCard>

                  {/* Residential Details */}
                  <SectionCard
                    icon={<MapPin size={18} />}
                    iconBg="bg-purple-50"
                    iconColor="text-purple-500"
                    title="Residential Details"
                    subtitle="Permanent Communication Address"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <InputField
                        control={form.control}
                        name="village"
                        label="Village"
                        placeholder="Village"
                        isUpper={true}
                        isRequired={true}
                      />
                      <InputField
                        control={form.control}
                        name="post"
                        label="Post Office"
                        placeholder="Post office"
                        isUpper={true}
                      />
                      <InputField
                        control={form.control}
                        name="pin"
                        label="Pin Code"
                        placeholder="6-digit pin"
                        isUpper={true}
                      />
                      <DropdownField
                        control={form.control}
                        name="stateId"
                        label="State"
                        options={StateList}
                        optionLabelKey="State_Name"
                        isSearch
                        isRequired={true}
                      />
                      <DropdownField
                        control={form.control}
                        name="distId"
                        label="District"
                        options={DistList}
                        optionLabelKey="Dist_Name"
                        isSearch
                        isRequired={true}
                      />
                    </div>
                  </SectionCard>

                  {/* Contact & KYC + Nominee — side by side md+ */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                    <SectionCard
                      icon={<ShieldCheck size={18} />}
                      iconBg="bg-[#eaf3ff]"
                      iconColor="text-[#1560bd]"
                      title="Contact & KYC"
                    >
                      <div className="space-y-4">
                        <InputField
                          control={form.control}
                          name="mobile"
                          label="Mobile Number"
                          placeholder="10-digit mobile"
                          isUpper={true}
                          isRequired={true}
                        />
                        <InputField
                          control={form.control}
                          name="email"
                          label="Email Address"
                          placeholder="example@email.com"
                        // isUpper={true}
                        />
                        <InputField
                          control={form.control}
                          name="pan_no"
                          label="PAN Card Number"
                          placeholder="ABCDE1234F"
                          isUpper={true}
                        />
                        <InputField
                          control={form.control}
                          name="aadhar_no"
                          label="Aadhar Card Number"
                          placeholder="XXXX XXXX XXXX"
                          isUpper={true}
                        />
                      </div>
                    </SectionCard>

                    <SectionCard
                      icon={<Calendar size={18} />}
                      iconBg="bg-pink-50"
                      iconColor="text-pink-500"
                      title="Nominee Details"
                    >
                      <div className="space-y-4">
                        <InputField
                          control={form.control}
                          name="nominee_name"
                          label="Nominee Name"
                          placeholder="Full name"
                          isUpper={true}
                        />
                        {/* <InputField
                      control={form.control}
                      name="nominee_relation"
                      label="Relation"
                      placeholder="e.g. Spouse, Son"
                    /> */}
                        {/* TODO: Add dropdown for nominee relation */}
                        <DropdownField
                          control={form.control}
                          name="nominee_relation"
                          label="Relation"
                          options={NomRelation}
                          optionLabelKey="Opt_Description"
                          optionValueKey="Opt_Code"
                          sortValue="Opt_Code"
                          isSearch
                        />
                        <InputField
                          control={form.control}
                          name="nominee_mobile"
                          label="Nominee Mobile"
                          placeholder="10-digit mobile"
                          isUpper={true}
                        />
                      </div>
                    </SectionCard>
                  </div>

                  {/* Banking Details */}
                  <SectionCard
                    icon={<Landmark size={18} />}
                    iconBg="bg-emerald-50"
                    iconColor="text-emerald-500"
                    title="Banking Details"
                    subtitle="Disbursement & Settlement Info"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <InputField
                        control={form.control}
                        name="bank_ifsc"
                        label="IFSC Code"
                        placeholder="SBIN0001234"
                        isUpper={true}
                        // debounce={500}
                        // onInput={getBankDetailsApiCALL}
                        isBlurUpdate
                      />
                      <InputField
                        control={form.control}
                        name="bank_name"
                        label="Bank Name"
                        placeholder="Bank name"
                        disabled
                        isUpper={true}
                      />
                      <InputField
                        control={form.control}
                        name="branch_name"
                        label="Branch Name"
                        placeholder="Branch name"
                        disabled
                        isUpper={true}
                      />
                      <InputField
                        control={form.control}
                        name="account_no"
                        label="Account Number"
                        placeholder="Account number"
                        isUpper={true}
                      />
                      <div className="lg:col-span-2">
                        <InputField
                          control={form.control}
                          name="holder_name"
                          label="Account Holder"
                          placeholder="Holder name"
                          isUpper={true}
                        />
                      </div>
                    </div>
                  </SectionCard>

                  {/* Transaction Details */}
                  <SectionCard
                    icon={<Landmark size={18} />}
                    iconBg="bg-amber-50"
                    iconColor="text-amber-500"
                    title="Transaction Details"
                  >
                    {/* Hidden input for memfees to store the value */}
                    <input type="hidden" {...form.register("memfees")} />

                    <div className="overflow-hidden rounded-xl border border-slate-200">
                      {/* Header */}
                      <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                          Fees Details
                        </span>
                        <span className="text-right text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                          Amount
                        </span>
                      </div>

                      {/* Fee rows — one row per key */}
                      {ChargeDetails?.flatMap((charge: any, i: number) => [
                        {
                          label: "Registration",
                          value: parseFloat(charge.Registration || "0"),
                          fieldName: "registration_fee",
                        },
                        {
                          label: "Share",
                          value: parseFloat(charge.Share || "0"),
                          fieldName: "share_fee",
                        },
                        {
                          label: "Misc Charge",
                          value: parseFloat(charge.Misc_Charge || "0"),
                          fieldName: "misc_fee",
                        },
                      ])
                        .filter((row: any) => row.value > 0) // Only show rows with value > 0
                        .map((row: any, idx: number) => (
                          <div
                            key={idx}
                            className="border-b border-slate-100 px-4 py-3 transition-colors hover:bg-slate-50"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-slate-700">
                                {row.label}
                              </span>
                              <div className="w-32">
                                <InputField
                                  control={form.control}
                                  name={row.fieldName}
                                  type="number"
                                  placeholder="0.00"
                                  className="text-right"
                                />
                              </div>
                            </div>
                          </div>
                        ))}

                      {/* Total */}
                      <div className="grid grid-cols-2 bg-slate-50 px-4 py-3.5">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                          Total
                        </span>
                        <span className="text-right text-sm font-bold text-slate-800">
                          ₹{" "}
                          {(() => {
                            const registration = parseFloat(
                              form.watch("registration_fee") || "0",
                            );
                            const share = parseFloat(
                              form.watch("share_fee") || "0",
                            );
                            const misc = parseFloat(
                              form.watch("misc_fee") || "0",
                            );
                            const total = registration + share + misc;
                            return total.toFixed(2);
                          })()}
                        </span>
                      </div>
                    </div>
                  </SectionCard>

                  {/* Payment Mode */}

                  <SectionCard
                    title="Payment Mode"
                    icon={<Landmark size={18} />}
                    iconBg="bg-amber-50"
                    iconColor="text-amber-500"
                  >
                    <RadioField
                      control={form.control}
                      name="paidMode"
                      label="Payment Mode"
                      options={[
                        { value: "UPI", label: "UPI" },
                        { value: "Cash", label: "Cash" },
                      ]}
                      orientation="horizontal"
                      isRequired={true}
                      disabled={Number(memfees) === 0}
                    />

                    {/* UPI QR Code toggle */}
                    {watchedPaymentMode === "UPI" && (
                      <div className="space-y-3 my-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setShowQrCode((p) => !p)}
                        >
                          <QrCode />
                          {showQrCode ? "Hide" : "Show"} QR Code
                        </Button>


                        {showQrCode && (
                          <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                            <img
                              src="/upiimg.jpeg"
                              alt="YES Bank UPI QR Code – Scan & Pay"
                              className="w-56 rounded-xl border border-slate-200 bg-white object-contain shadow-sm"
                            />
                            <div className="text-center space-y-0.5">
                              <p className="text-xs font-semibold text-slate-700">
                                Scan & Pay via UPI
                              </p>
                              <p className="font-mono text-[11px] text-slate-500">
                                yespay.bizsbiz166482@yesbankltd
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Transaction Number */}
                    {isPaymentModeUpi && (
                      <InputField
                        control={form.control}
                        name="transNo"
                        label="Transaction No"
                        placeholder="Enter transaction number"
                        rules={{
                          required:
                            "Transaction number is required when payment mode is UPI",
                        }}
                      />
                    )}
                  </SectionCard>
                </div>
              </form>
            </Form>

        <SuccessMessage
          setShowSuccessMessage={setOpenSuccessMessage}
          showSuccessMessage={openSuccessMessage}
          successMessage={successMessage}
          showNextButton={false}
        />
      </PageShellContent>
    </PageShell>
  );
};

export default AddNewComponents;