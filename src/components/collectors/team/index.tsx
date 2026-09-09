import React from "react";
import ApprovedForm from "./approvedForm";
import TeamHierarchyDisplay from "./TeamHierarchyDisplay";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { PageHeader } from "@/src/components/shared";

const TeamComponent = ({ form, onSubmit, loading }: any) => {
  return (
    <div className="w-full h-full flex justify-between bg-[#fefefe] rounded-lg">
      <div className="flex flex-col justify-start rounded-lg border-2 p-2 w-full gap-5 overflow-hidden">
        {loading && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center rounded-lg">
            <div className="flex flex-col items-center gap-3">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-300 border-t-blue-600"></div>
              <p className="text-sm text-slate-600 font-medium font-sans">
                Loading Team...
              </p>
            </div>
          </div>
        )}
        <PageHeader title="Team Members" />

        <ScrollArea className="w-full ">
          <div className="flex flex-col flex-1  gap-4">
            <ApprovedForm form={form} onSubmit={onSubmit} />
            <TeamHierarchyDisplay />
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

export default TeamComponent;
