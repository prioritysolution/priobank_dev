import { ScrollArea } from "@/src/components/ui/scroll-area";
import { LayoutList, EyeOff, Eye, Printer } from "lucide-react";
import React, { useState } from "react";
import PolicyDisplay from "./PolicyDisplay";
import { Form } from "@/src/components/ui/form";
import RadioField from "@/src/common/formFields/RadioFields";
import { useSelector } from "react-redux";
import InstallmentTable from "./InstallmentTable";
import PreviewReport from "./PreviewReport";
import { PageHeader } from "@/src/components/shared";

const InstallmentDueComponent = ({ form, eyeOpen, seteyeOpen }: any) => {
  const [openPreview, setOpenPreview] = useState(false);
  const InstallmentData = useSelector(
    (state: any) => state.installmentDueSlice.InstallmentData,
  );

  return (
    <div className="w-full h-full flex bg-[#fefefe] rounded-lg">
      <div className="flex flex-col rounded-lg border-2 p-2 w-full gap-4 overflow-hidden">
        <PageHeader
          title="Installment Due Report"
          description="Display installment due report"
          action={
            InstallmentData && InstallmentData.length > 0 ? (
              <button
                type="button"
                onClick={() => setOpenPreview(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-semibold cursor-pointer shadow-sm transition-all duration-100 hover:-translate-y-px active:translate-y-0"
              >
                <Printer className="h-4 w-4" />
                <span>Print Report</span>
              </button>
            ) : undefined
          }
        />

        {/* ── Body ── */}
        <ScrollArea className="flex-1 w-full">
          <div className="p-4 sm:p-5 flex flex-col gap-4">
            {/* Policy display */}
            <PolicyDisplay form={form} />

            {/* View Type */}
            <div className="bg-muted/40 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <LayoutList size={14} className="text-muted-foreground" />
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">
                  View Type <span className="text-destructive">*</span>
                </p>
              </div>

              <div className="flex items-center gap-4">
                <Form {...form}>
                  <form>
                    <RadioField
                      control={form.control}
                      name="viewType"
                      options={[
                        { value: "duelist", label: "Due List" },
                        { value: "paidlist", label: "Paid List" },
                      ]}
                      orientation="horizontal"
                      isRequired
                      label=""
                    />
                  </form>
                </Form>
                <button
                  type="button"
                  onClick={() => seteyeOpen(!eyeOpen)}
                  className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-full transition-colors cursor-pointer"
                  title={
                    eyeOpen ? "Hide Policy Details" : "Show Policy Details"
                  }
                >
                  {eyeOpen ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>
            </div>

            {/* Installment Table */}
            {eyeOpen && <InstallmentTable data={InstallmentData} form={form} />}
          </div>
        </ScrollArea>
      </div>

      {openPreview && (
        <PreviewReport
          openDialog={openPreview}
          setOpenDialog={setOpenPreview}
          memberInfo={form.getValues()}
          installments={InstallmentData}
        />
      )}
    </div>
  );
};

export default InstallmentDueComponent;
