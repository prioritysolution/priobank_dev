"use client";

import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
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

import { Form, FormMessage } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";
import { AddNewCollectorProps } from "@/src/container/collectors/addNew/AddNewTypes";

import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import RadioField from "@/src/common/formFields/RadioFields";
import SuccessMessage from "@/src/common/SuccessMessage";
import getCookieData from "@/src/utils/getCookieData";
import IntroducerSearchFormInput from "@/src/common/form/IntroducerSearchForm";
import { DatePicker } from "@/src/common/formFields/DatePicker";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/components/ui/dialog";

import {
  PageHeader,
  PageSection,
  PageShell,
  PageShellContent,
} from "@/src/components/shared";

import CollectorPreviewReport from "./PreviewReport";

/* ============================================================
   SHARED SECTION STYLE
============================================================ */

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
    className="min-w-0 max-w-full"
  >
    {children}
  </PageSection>
);

/* ============================================================
   MAIN COMPONENT
============================================================ */

const AddNewCollectorComponents = ({
  form,
  onSubmit,
  resetForm,
  openSuccessMessage,
  setOpenSuccessMessage,
  successMessage,
  showEyes,
  loading,
}: AddNewCollectorProps) => {
  const [isDialogOpen, setIsDialogOpen] =
    useState(false);

  const [isPrintDialogOpen, setIsPrintDialogOpen] =
    useState(false);

  const OperateBranch = useSelector(
    (state: any) =>
      state.addNewCollectorSlice.OperateBranch,
  );

  const StateList = useSelector(
    (state: any) =>
      state.addNewCollectorSlice.StateList,
  );

  const DistList = useSelector(
    (state: any) =>
      state.addNewCollectorSlice.DistList,
  );

  const ChargeDetails = useSelector(
    (state: any) =>
      state.addNewCollectorSlice.ChargeDetails,
  );

  const Rank = useSelector(
    (state: any) =>
      state.addNewCollectorSlice.Rank,
  );

  const NomRelation = useSelector(
    (state: any) =>
      state.addNewCollectorSlice.NomRelation,
  );

  const CollectorChain = useSelector(
    (state: any) =>
      state.addNewCollectorSlice.CollectorChain,
  );

  const [photoPreview, setPhotoPreview] =
    useState<string | null>(null);

  const [showQrCode, setShowQrCode] =
    useState(false);

  const watchedPaymentMode =
    form.watch("paidMode");

  const isPaymentModeUpi =
    watchedPaymentMode === "UPI";

  const handleFormSubmit = () => {
    form.handleSubmit(onSubmit)();
    setPhotoPreview(null);
  };

  /* Calculate age */
  useEffect(() => {
    const dob = form.watch("dob");

    if (!dob) return;

    const birthDate = new Date(dob);
    const today = new Date();

    let calculatedAge =
      today.getFullYear() -
      birthDate.getFullYear();

    const monthDiff =
      today.getMonth() -
      birthDate.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 &&
        today.getDate() < birthDate.getDate())
    ) {
      calculatedAge--;
    }

    form.setValue(
      "age",
      calculatedAge.toString(),
    );
  }, [form.watch("dob")]);

  /* Initialize fee values */
  useEffect(() => {
    if (
      ChargeDetails &&
      ChargeDetails.length > 0
    ) {
      const charge = ChargeDetails[0];

      form.setValue(
        "joinfees",
        charge.Registration?.toString() || "0",
      );

      form.setValue(
        "registration_fee",
        charge.Registration || "0",
      );

      form.setValue(
        "share_fee",
        charge.Share || "0",
      );

      form.setValue(
        "misc_fee",
        charge.Misc_Charge || "0",
      );
    }
  }, [ChargeDetails, form]);

  /* Calculate total fees */
  useEffect(() => {
    const subscription = form.watch(
      (
        value: any,
        { name }: { name: string | undefined },
      ) => {
        if (
          name === "registration_fee" ||
          name === "share_fee" ||
          name === "misc_fee"
        ) {
          const registration =
            parseFloat(
              value.registration_fee || "0",
            );

          const share =
            parseFloat(
              value.share_fee || "0",
            );

          const misc =
            parseFloat(
              value.misc_fee || "0",
            );

          form.setValue(
            "memfees",
            (
              registration +
              share +
              misc
            ).toString(),
          );
        }
      },
    );

    return () =>
      subscription.unsubscribe();
  }, [form]);

  const handleRefresh = () => {
    const preservedValues = {
      registration_fee:
        form.watch("registration_fee"),
      share_fee:
        form.watch("share_fee"),
      misc_fee:
        form.watch("misc_fee"),
      memfees:
        form.watch("memfees"),
    };

    resetForm();

    setTimeout(() => {
      form.setValue(
        "registration_fee",
        preservedValues.registration_fee || "0",
      );

      form.setValue(
        "share_fee",
        preservedValues.share_fee || "0",
      );

      form.setValue(
        "misc_fee",
        preservedValues.misc_fee || "0",
      );

      form.setValue(
        "memfees",
        preservedValues.memfees || "0",
      );
    }, 0);

    setPhotoPreview(null);
  };

  const memfees = form.watch("memfees");

  const handlePhotoChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = () => {
      const result =
        reader.result as string;

      setPhotoPreview(result);
      form.setValue(
        "specimage",
        file,
      );
    };

    reader.readAsDataURL(file);
  };

  const [orgBranchId, setOrgBranchId] =
    useState<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const cookieBranchId =
      getCookieData<number | null>(
        "PrioBankBranchId",
      );

    setOrgBranchId(cookieBranchId);
  }, []);

  const [onOpenModal, setonOpenModal] =
    useState(false);

  return (
    <PageShell className="min-w-0 max-w-full overflow-hidden">
      <PageHeader
        // eyebrow="Collectors Management"
        title="Add New Collector"
        description="Register a new collector and capture membership, KYC, banking and payment details."
        action={
          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="default"
              onClick={handleRefresh}
              title="Reset form"
              aria-label="Reset form"
            >
              <RefreshCcw />
              <span className="hidden sm:inline">
                Reset
              </span>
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
          </div>
        }
      />

      <PageShellContent className="min-w-0 max-w-full overflow-x-hidden">
        {form.formState.errors.root && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5">
            <FormMessage className="text-sm text-red-600" />
          </div>
        )}

        <Form {...form}>
          <form
            onSubmit={handleFormSubmit}
            className="grid min-w-0 grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-[280px_minmax(0,1fr)]"
          >
            {/* LEFT COLUMN */}
            <div className="min-w-0 space-y-4 sm:space-y-5">
              <SectionCard
                icon={<ShieldCheck size={18} />}
                iconBg="bg-blue-50"
                iconColor="text-blue-600"
                title="Admission Info"
              >
                <div className="space-y-4">
                  <DatePicker
                    control={form.control}
                    name="adm_date"
                    label="Membership Date"
                    placeholder="Enter membership date"
                    isRequired
                    disableBeforeStartDate
                    disableFuture
                    showCurrentDate
                  />

                  <DropdownField
                    control={form.control}
                    name="branchId"
                    label="Branch"
                    options={OperateBranch}
                    optionLabelKey="Branch_Name"
                    optionValueKey="Branch_Id"
                    isSearch
                    isRequired
                    defaultValue={
                      orgBranchId?.toString() || ""
                    }
                    sortValue="Branch_Id"
                  />
                </div>
              </SectionCard>

              <SectionCard
                icon={<User size={18} />}
                iconBg="bg-blue-50"
                iconColor="text-blue-600"
                title="Introducer Details"
              >
                <div className="space-y-4">
                  <IntroducerSearchFormInput
                    formMethod={form}
                    name="introducer_code"
                    onOpenModal={onOpenModal}
                    setonOpenModal={
                      setonOpenModal
                    }
                    isRequired
                  />

                  <InputField
                    control={form.control}
                    name="introducer_name"
                    label="Introducer Name"
                    placeholder="Enter introducer name"
                    disabled
                    isUpper
                    isRequired
                  />

                  <DropdownField
                    control={form.control}
                    name="rankId"
                    label="Rank"
                    options={Rank}
                    optionLabelKey="Name"
                    optionValueKey="Rank_Id"
                    isSearch
                    isRequired
                    sortValue="Rank_Id"
                  />
                </div>
              </SectionCard>

              <PageSection
                title="Member Photo"
                description="Upload the collector profile photo."
                padding="md"
                className="min-w-0 max-w-full"
              >
                <div className="flex flex-col items-center text-center">
                  <input
                    type="file"
                    id="photo-upload"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />

                  <div
                    onClick={() =>
                      document
                        .getElementById(
                          "photo-upload",
                        )
                        ?.click()
                    }
                    className="
                      flex
                      h-32
                      w-32
                      cursor-pointer
                      flex-col
                      items-center
                      justify-center
                      gap-2
                      overflow-hidden
                      rounded-xl
                      border-2
                      border-dashed
                      border-slate-300
                      bg-slate-50
                      text-slate-400
                      transition-colors
                      hover:border-primary/60
                      hover:bg-primary/5
                      sm:h-36
                      sm:w-36
                    "
                  >
                    {photoPreview ? (
                      <img
                        src={photoPreview}
                        alt="Collector photo"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <>
                        <ImageIcon
                          size={30}
                          className="opacity-50"
                        />

                        <span className="text-[9px] font-semibold uppercase tracking-widest opacity-60">
                          Collector Photo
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
                      document
                        .getElementById(
                          "photo-upload",
                        )
                        ?.click()
                    }
                  >
                    <Upload />
                    Upload Photo
                  </Button>

                  <p className="mt-2 text-[9.5px] italic text-slate-400">
                    JPG, PNG • Max 2MB
                  </p>
                </div>
              </PageSection>
            </div>

            {/* RIGHT COLUMN */}
            <div className="min-w-0 space-y-4 sm:space-y-5">
              <SectionCard
                icon={<User size={18} />}
                iconBg="bg-orange-50"
                iconColor="text-orange-500"
                title="Personal Information"
                subtitle="Physical & Social Identity"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <InputField
                    control={form.control}
                    name="mem_name"
                    label="Full Name"
                    placeholder="Enter member name"
                    isUpper
                    isRequired
                  />

                  <InputField
                    control={form.control}
                    name="guradianName"
                    label="Guardian Name"
                    placeholder="Father / Husband name"
                    isUpper
                    isRequired
                  />

                  <DatePicker
                    control={form.control}
                    name="dob"
                    label="Date of Birth"
                    disableFuture
                    isManualInput
                  />

                  <InputField
                    control={form.control}
                    name="age"
                    label="Age"
                    placeholder="Calculated automatically"
                    isUpper
                  />

                  <RadioField
                    control={form.control}
                    name="gender"
                    label="Gender"
                    options={[
                      {
                        value: "1",
                        label: "Male",
                      },
                      {
                        value: "2",
                        label: "Female",
                      },
                      {
                        value: "3",
                        label: "Other",
                      },
                    ]}
                    isRequired
                    orientation="horizontal"
                  />

                  <InputField
                    control={form.control}
                    name="occupation"
                    label="Occupation"
                    placeholder="e.g. Farmer, Teacher"
                  />

                  <InputField
                    control={form.control}
                    name="annualIncome"
                    label="Annual Income"
                    type="number"
                    placeholder="₹ 0.00"
                    isUpper
                  />
                </div>
              </SectionCard>

              <SectionCard
                icon={<MapPin size={18} />}
                iconBg="bg-purple-50"
                iconColor="text-purple-500"
                title="Residential Details"
                subtitle="Permanent Communication Address"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <InputField
                    control={form.control}
                    name="village"
                    label="Village"
                    placeholder="Village"
                    isUpper
                    isRequired
                  />

                  <InputField
                    control={form.control}
                    name="post"
                    label="Post Office"
                    placeholder="Post office"
                    isUpper
                  />

                  <InputField
                    control={form.control}
                    name="pin"
                    label="Pin Code"
                    placeholder="6-digit pin"
                    isUpper
                  />

                  <DropdownField
                    control={form.control}
                    name="stateId"
                    label="State"
                    options={StateList}
                    optionLabelKey="State_Name"
                    isSearch
                    isRequired
                  />

                  <DropdownField
                    control={form.control}
                    name="distId"
                    label="District"
                    options={DistList}
                    optionLabelKey="Dist_Name"
                    isSearch
                    isRequired
                  />
                </div>
              </SectionCard>

              <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
                <SectionCard
                  icon={<ShieldCheck size={18} />}
                  iconBg="bg-blue-50"
                  iconColor="text-blue-600"
                  title="Contact & KYC"
                >
                  <div className="space-y-4">
                    <InputField
                      control={form.control}
                      name="mobile"
                      label="Mobile Number"
                      placeholder="10-digit mobile"
                      isUpper
                      isRequired
                    />

                    <InputField
                      control={form.control}
                      name="email"
                      label="Email Address"
                      placeholder="example@email.com"
                    />

                    <InputField
                      control={form.control}
                      name="pan_no"
                      label="PAN Card Number"
                      placeholder="ABCDE1234F"
                      isUpper
                    />

                    <InputField
                      control={form.control}
                      name="aadhar_no"
                      label="Aadhar Card Number"
                      placeholder="XXXX XXXX XXXX"
                      isUpper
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
                      isUpper
                    />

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
                      isUpper
                    />
                  </div>
                </SectionCard>
              </div>

              <SectionCard
                icon={<Landmark size={18} />}
                iconBg="bg-emerald-50"
                iconColor="text-emerald-600"
                title="Banking Details"
                subtitle="Disbursement & Settlement Info"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <InputField
                    control={form.control}
                    name="bank_ifsc"
                    label="IFSC Code"
                    placeholder="SBIN0001234"
                    isUpper
                    isBlurUpdate
                  />

                  <InputField
                    control={form.control}
                    name="bank_name"
                    label="Bank Name"
                    placeholder="Bank name"
                    isUpper
                    disabled
                  />

                  <InputField
                    control={form.control}
                    name="branch_name"
                    label="Branch Name"
                    placeholder="Branch name"
                    isUpper
                    disabled
                  />

                  <InputField
                    control={form.control}
                    name="account_no"
                    label="Account Number"
                    placeholder="Account number"
                    isUpper
                  />

                  <div className="lg:col-span-2">
                    <InputField
                      control={form.control}
                      name="holder_name"
                      label="Account Holder"
                      placeholder="Holder name"
                      isUpper
                    />
                  </div>
                </div>
              </SectionCard>

              <SectionCard
                icon={<Landmark size={18} />}
                iconBg="bg-amber-50"
                iconColor="text-amber-600"
                title="Transaction Details"
              >
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Fees Details
                    </span>

                    <span className="text-right text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Amount
                    </span>
                  </div>

                  {ChargeDetails?.flatMap(
                    (charge: any) => [
                      {
                        label: "Registration",
                        value: parseFloat(
                          charge.Registration ||
                            "0",
                        ),
                        fieldName:
                          "registration_fee",
                      },
                      {
                        label: "Share",
                        value: parseFloat(
                          charge.Share ||
                            "0",
                        ),
                        fieldName:
                          "share_fee",
                      },
                      {
                        label: "Misc Charge",
                        value: parseFloat(
                          charge.Misc_Charge ||
                            "0",
                        ),
                        fieldName:
                          "misc_fee",
                      },
                    ],
                  )
                    .filter(
                      (row: any) =>
                        row.value > 0,
                    )
                    .map(
                      (
                        row: any,
                        index: number,
                      ) => (
                        <div
                          key={index}
                          className="border-b border-slate-100 px-4 py-3 transition-colors hover:bg-slate-50"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-[12px] font-medium text-slate-700">
                              {row.label}
                            </span>

                            <div className="w-32 shrink-0">
                              <InputField
                                control={
                                  form.control
                                }
                                name={
                                  row.fieldName
                                }
                                type="number"
                                placeholder="0.00"
                                className="text-right"
                              />
                            </div>
                          </div>
                        </div>
                      ),
                    )}

                  <div className="grid grid-cols-2 bg-blue-50 px-4 py-3.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                      Total
                    </span>

                    <span className="text-right text-sm font-bold text-slate-800">
                      ₹{" "}
                      {(() => {
                        const registration =
                          parseFloat(
                            form.watch(
                              "registration_fee",
                            ) || "0",
                          );

                        const share =
                          parseFloat(
                            form.watch(
                              "share_fee",
                            ) || "0",
                          );

                        const misc =
                          parseFloat(
                            form.watch(
                              "misc_fee",
                            ) || "0",
                          );

                        return (
                          registration +
                          share +
                          misc
                        ).toFixed(2);
                      })()}
                    </span>
                  </div>
                </div>
              </SectionCard>

              <SectionCard
                title="Payment Mode"
                icon={<Landmark size={18} />}
                iconBg="bg-amber-50"
                iconColor="text-amber-600"
              >
                <RadioField
                  control={form.control}
                  name="paidMode"
                  label="Payment Mode"
                  options={[
                    {
                      value: "UPI",
                      label: "UPI",
                    },
                    {
                      value: "Cash",
                      label: "Cash",
                    },
                  ]}
                  orientation="horizontal"
                  isRequired
                  disabled={
                    Number(memfees) === 0
                  }
                />

                {watchedPaymentMode ===
                  "UPI" && (
                  <div className="mt-3 space-y-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setShowQrCode(
                          (current) =>
                            !current,
                        )
                      }
                    >
                      <QrCode />
                      {showQrCode
                        ? "Hide"
                        : "Show"}{" "}
                      QR Code
                    </Button>

                    {showQrCode && (
                      <div className="flex flex-col items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
                        <img
                          src="/upiimg.jpeg"
                          alt="YES Bank UPI QR Code – Scan & Pay"
                          className="w-56 rounded-xl border border-blue-100 object-contain shadow-sm"
                        />

                        <div className="text-center">
                          <p className="text-xs font-semibold text-blue-800">
                            Scan & Pay via UPI
                          </p>

                          <p className="font-mono text-[11px] text-blue-600">
                            yespay.bizsbiz166482@yesbankltd
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {isPaymentModeUpi && (
                  <div className="mt-3">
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
                  </div>
                )}
              </SectionCard>
            </div>
          </form>
        </Form>

        <SuccessMessage
          setShowSuccessMessage={
            setOpenSuccessMessage
          }
          showSuccessMessage={
            openSuccessMessage
          }
          successMessage={successMessage}
          showNextButton={false}
        />
      </PageShellContent>

      <CollectorPreviewReport
        openDialog={isPrintDialogOpen}
        setOpenDialog={
          setIsPrintDialogOpen
        }
        data={{
          receiptData:
            CollectorChain?.map(
              (
                member: any,
                index: number,
              ) => ({
                id: member.Assoc_Id,
                particulars: `Level ${
                  index + 1
                }: ${member.Name}`,
                cash: 0,
                transfer: 0,
                type: "receipt" as const,
              }),
            ) || [],
          paymentData: [],
          openingBalance: 0,
          closingBalance: 0,
          date: new Date()
            .toISOString()
            .split("T")[0],
          reportNumber: `CHAIN-${Date.now()}`,
        }}
        branchName={
          form.watch("branch_name") ||
          "Head Office"
        }
        date={
          form.watch("date") ||
          new Date().toLocaleDateString(
            "en-IN",
          )
        }
      />
    </PageShell>
  );
};

export default AddNewCollectorComponents;