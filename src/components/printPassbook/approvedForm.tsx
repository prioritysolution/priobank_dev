import { Form } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";
import { PendingFormProps } from "@/src/container/members/pending/PendingTypes";
import { ArrowRight, Search } from "lucide-react";
import PolicySearchFormInput from "@/src/common/form/policySearchForm";
import { useState, useEffect } from "react";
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

  useEffect(() => {
    if (typeof window !== undefined) {
      const cookieBranchId = getCookieData<number | null>("PriBrCert_Print");

      setPriBrCertPrint(cookieBranchId);
    }
  }, []);

  // Custom submit handler to trigger validation
  // The form submission is now handled directly by form.handleSubmit(onSubmit) in the render section

  // Watch for type changes and clear policy number when type changes
  useEffect(() => {
    const subscription = form.watch(
      (
        value: Record<string, any>,
        { name, type }: { name: string; type: string },
      ) => {
        if (name === "type") {
          // Clear Redux data when type changes
          dispatch(clearPassbookData());
          dispatch(clearCertificateData());

          // Clear policy number when type changes
          form.setValue("poliNo", "");

          // Clear any errors on poliNo field with a small delay to ensure
          // it runs after the automatic validation triggered by the 'type' change
          setTimeout(() => {
            form.clearErrors("poliNo");
          }, 0);

          // Clear other form fields
          form.setValue("poliDate", "");
          form.setValue("poliId", "");
          form.setValue("lineNo", "");
          form.setValue("Last_Trans_Sl", "");
        }
      },
    );
    return () => subscription.unsubscribe();
  }, [form, dispatch]);

  console.log("poliNo=", form.watch("poliNo"));


  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(
          (data: any) => {
            onSubmit(data);
          }
        )}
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
                  }
                ]}
                isRequired
                orientation="horizontal"
                className="flex gap-2"
              />
            </div>

            {/* Policy Number */}
            <div className="space-y-1.5">
              <PolicySearchFormInput
                formMethod={form}
                name="poliNo"
                onOpenModal={isSearchDialogOpen}
                setonOpenModal={setIsSearchDialogOpen}
                isRequired
              />
            </div>

            {/* Search Button */}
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
