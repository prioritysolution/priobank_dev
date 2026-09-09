import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import RadioField from "@/src/common/formFields/RadioFields";
import { Form, FormMessage } from "@/src/components/ui/form";
import {  
  Calendar,
  CreditCard,
  Landmark,
  RefreshCcw,
  Save,
  FileText,
} from "lucide-react";
import { useSelector } from "react-redux";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import { PageHeader } from "@/src/components/shared";

// Reusable section card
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

const OtherVoucherComponent = ({
  form,
  onSubmit,
}: {
  form: any;
  onSubmit: any;
}) => {
  const vouchType = useSelector(
    (state: any) => state.otherVoucherSlice.vouchType,
  );
  const purpose = useSelector((state: any) => state.otherVoucherSlice.purpose);

  const handleRefresh = () => {
    form.reset();
  };

  const { transMode } = form.watch();

  return (
    <div className="w-full h-full flex justify-between bg-[#fefefe] rounded-lg">
      <div className="flex flex-col justify-start  rounded-lg border-2 p-2 w-full gap-5 overflow-hidden">
        <PageHeader
          title="Other Voucher"
          description="Create and manage payment vouchers"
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
                type="submit"
                form="otherVoucherForm"
                className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 h-9 sm:h-10 bg-[#00264D] text-white rounded-xl text-[12px] sm:text-[13px] font-bold shadow-[0_4px_14px_rgba(0,38,77,0.25)] hover:brightness-110 transition-all active:scale-95"
              >
                <Save size={14} />
                <span>Save</span>
              </button>
            </div>
          }
        />

        {/* Page body */}
        <ScrollArea className="w-full">
          <div>
            <Form {...form}>
              {/* Root error message */}
              {form.formState.errors.root && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <FormMessage className="text-red-600 text-sm" />
                </div>
              )}
              <form
                id="otherVoucherForm"
                onSubmit={form.handleSubmit(onSubmit)}
                className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6"
              >
                {/* LEFT COLUMN */}
                <div className="space-y-4 sm:space-y-5">
                  {/* Voucher Details */}
                  <SectionCard
                    icon={<FileText size={18} />}
                    iconBg="bg-[#eaf3ff]"
                    iconColor="text-[#1560bd]"
                    title="Voucher Details"
                    subtitle="Basic Information"
                  >
                    <div className="space-y-4">
                      <DatePicker
                        control={form.control}
                        name="voucherData"
                        label="Voucher Date"
                        placeholder="Select voucher date"
                        isRequired={true}
                        disableFuture={true}
                        showCurrentDate={true}
                      />
                      <DropdownField
                        control={form.control}
                        name="vocherType"
                        label="Voucher Type"
                        options={vouchType}
                        optionLabelKey="Opt_Description"
                        optionValueKey="Opt_Code"
                        isSearch
                        sortValue="Opt_Code"
                        isRequired={true}
                      />
                      <DropdownField
                        control={form.control}
                        name="purpose"
                        label="Purpose"
                        options={purpose}
                        optionLabelKey="Purp_Name"
                        optionValueKey="Purp_Id"
                        isSearch
                        sortValue="Purp_Id"
                        isRequired={true}
                      />
                    </div>
                  </SectionCard>

                  {/* Transaction Details */}
                </div>

                {/* RIGHT COLUMN - Can be used for additional sections or future features */}
                <div className="space-y-4 sm:space-y-5">
                  <SectionCard
                    icon={<CreditCard size={18} />}
                    iconBg="bg-purple-50"
                    iconColor="text-purple-500"
                    title="Transaction Details"
                    subtitle="Payment Information"
                  >
                    <div className="space-y-4">
                      <InputField
                        control={form.control}
                        name="particular"
                        label="Particular"
                        placeholder="Enter particulars"
                        isRequired={true}
                      />
                      <InputField
                        control={form.control}
                        name="amount"
                        label="Amount"
                        placeholder="Enter amount"
                        type="number"
                        isRequired={true}
                      />
                      <RadioField
                        control={form.control}
                        name="transMode"
                        label="Transaction Mode"
                        options={[
                          { value: "Cash", label: "Cash" },
                          { value: "Online", label: "Online" },
                        ]}
                        orientation="horizontal"
                        isRequired={true}
                      />
                      {transMode === "Online" && (
                        <InputField
                          control={form.control}
                          name="tranNo"
                          label="Transaction No"
                          placeholder="Enter transaction number"
                          isRequired={true}
                        />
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

export default OtherVoucherComponent;
