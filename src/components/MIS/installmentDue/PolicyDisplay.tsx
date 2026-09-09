import PolicySearchFormInput from "@/src/common/form/policySearchForm";
import InputField from "@/src/common/formFields/InputField";
import React, { useState } from "react";
import { Form } from "@/src/components/ui/form";
import { FileText, UserCircle, BadgeCheck } from "lucide-react";

const PolicyDisplay = ({ form }: any) => {
  const [isSearchDialogOpen, setIsSearchDialogOpen] = useState(false);

  return (
    <Form {...form}>
      {/* <div className="bg-background border border-border rounded-xl overflow-hidden w-full shadow-sm"> */}
      <div className="border border-border rounded-xl overflow-hidden w-full ">
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950">
            <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">
              Policy Details
            </p>
            {/* <p className="text-xs text-muted-foreground">
              Search and review policy information
            </p> */}
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* Policy Search */}
          <PolicySearchFormInput
            formMethod={form}
            name="polNo"
            onOpenModal={isSearchDialogOpen}
            setonOpenModal={setIsSearchDialogOpen}
            isRequired={true}
          />

          {/* Policy Info Row */}
          <div className="bg-muted/40 rounded-lg p-4 space-y-3">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">
              Policy Info
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <InputField
                control={form.control}
                name="openingDate"
                label="Opening Date"
                disabled
              />
              <InputField
                control={form.control}
                name="policyAmount"
                label="Policy Amount"
                disabled
              />
              <InputField
                control={form.control}
                name="branchName"
                label="Branch Name"
                disabled
              />
            </div>
          </div>

          {/* Member + Collector Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Member Card */}
            <div className="bg-muted/40 rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-2">
                <UserCircle className="w-4 h-4 text-blue-500" />
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">
                  Member
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2  gap-2">
                <InputField
                  control={form.control}
                  name="memberCode"
                  label="Code"
                  disabled
                />
                <InputField
                  control={form.control}
                  name="memberName"
                  label="Name"
                  disabled
                />
                <InputField
                  control={form.control}
                  name="memberMobile"
                  label="Mobile"
                  disabled
                />
              </div>
            </div>

            {/* Collector Card */}
            <div className="bg-muted/40 rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-2">
                <BadgeCheck className="w-4 h-4 text-green-500" />
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">
                  Collector
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2  gap-2">
                <InputField
                  control={form.control}
                  name="collectorId"
                  label="ID"
                  disabled
                />
                <InputField
                  control={form.control}
                  name="collectorName"
                  label="Name"
                  disabled
                />
                <InputField
                  control={form.control}
                  name="collectorMobile"
                  label="Mobile"
                  disabled
                />
                <InputField
                  control={form.control}
                  name="collectorRank"
                  label="Rank"
                  disabled
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Form>
  );
};

export default PolicyDisplay;
