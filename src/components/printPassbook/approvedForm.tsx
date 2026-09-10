import { Form } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";
import { PendingFormProps } from "@/src/container/members/pending/PendingTypes";
import { ArrowRight } from "lucide-react";
import PolicySearchFormInput from "@/src/common/form/policySearchForm";
import AccountSearchFormInput from "@/src/common/form/AccountSearchFormInput";
import { useState, useEffect } from "react";
import { useWatch } from "react-hook-form";
import RadioField from "@/src/common/formFields/RadioFields";
import { cn } from "@/src/lib/utils";
import { useDispatch } from "react-redux";
import {
  clearPassbookData,
  clearCertificateData,
} from "@/src/container/printPassbook/printPassbookReducer";
import getCookieData from "@/src/utils/getCookieData";

const ApprovedForm = ({ form, onSubmit }: PendingFormProps) => {
  const [isSearchDialogOpen, setIsSearchDialogOpen] = useState(false);
  const dispatch = useDispatch();

  const [priBrCertPrint, setPriBrCertPrint] = useState<number | null>(null);

  const type = useWatch({
    control: form.control,
    name: "type",
    defaultValue: "",
  });

  const isSbCurrent = String(type) === "3";

  useEffect(() => {
    if (typeof window !== undefined) {
      const cookieBranchId = getCookieData<number | null>("PriBrCert_Print");

      setPriBrCertPrint(cookieBranchId);
    }
  }, []);

  useEffect(() => {
    const subscription = form.watch(
      (
        value: Record<string, any>,
        { name }: { name?: string; type?: string },
      ) => {
        if (name === "type") {
          dispatch(clearPassbookData());
          dispatch(clearCertificateData());

          form.setValue("poliNo", "");
          form.setValue("accountNo", "");
          form.setValue("poliDate", "");
          form.setValue("poliId", "");
          form.setValue("lineNo", "");
          form.setValue("Last_Trans_Sl", "");

          setTimeout(() => {
            form.clearErrors("poliNo");
            form.clearErrors("accountNo");
          }, 0);
        }
      },
    );
    return () => subscription.unsubscribe();
  }, [form, dispatch]);

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((data: any) => {
          onSubmit(data);
        })}
        className="w-full"
        autoComplete="off"
      >
        <div className="w-full bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 shadow-sm">
          <div
            className={cn(
              "grid gap-4 items-end",
              "grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]",
            )}
          >
            {/* Print Type */}
            <div className="space-y-1.5">
              <RadioField
                control={form.control}
                name="type"
                options={[
                  { value: "1", label: "Passbook" },
                  {
                    value: "2",
                    label: "Certificate",
                    disabled: priBrCertPrint === 0,
                  },
                  {
                    value: "3",
                    label: "SB / Current Passbook",
                  },
                ]}
                isRequired
                orientation="horizontal"
                className="flex gap-2"
              />
            </div>

            {isSbCurrent ? (
              <AccountSearchFormInput formMethod={form} isRequired />
            ) : (
              <div className="space-y-1.5">
                <PolicySearchFormInput
                  formMethod={form}
                  name="poliNo"
                  onOpenModal={isSearchDialogOpen}
                  setonOpenModal={setIsSearchDialogOpen}
                  isRequired
                />
              </div>
            )}

            {/* Next Button */}
            <div className="flex items-end sm:col-span-2 lg:col-span-1">
              <Button
                type="submit"
                className={cn(
                  "h-9 px-5 gap-2 text-sm font-semibold rounded-lg",
                  "bg-blue-500 hover:bg-blue-600 text-white",
                  "transition-colors w-full lg:w-auto",
                )}
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? (
                  "Processing..."
                ) : (
                  <>
                    Next
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
};

export default ApprovedForm;
