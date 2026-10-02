"use client";

import { Divider } from "@heroui/react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Form } from "@/src/components/ui/form";
// import { useMemberSearchForm } from "./Hooks";
import { FC, useEffect, useState } from "react";
import { PolicyData } from "./types";
import MemberSearchForm from "./PolicySearchForm";
import MemberSearchFormTable from "./PolicySearchFormTable";
import { useDispatch } from "react-redux";
import { setActivePolList, setPagination } from "./PolicySearchFormReducer";
import { PolicySearchMode, usePolicySearchForm } from "./Hooks";

interface PolicySearchProps {
  isMemberModalOpen: boolean;
  setIsMemberModalOpen: (open: boolean) => void;
  handleSelectData: (data: PolicyData) => void;
  searchMode?: PolicySearchMode;
}

const PolicySearchDialog: FC<PolicySearchProps> = ({
  isMemberModalOpen,
  setIsMemberModalOpen,
  handleSelectData,
  searchMode = "active",
}) => {
  const dispatch = useDispatch();
  const { form, onSubmitgetActivePolListApiCall, orgBranchId, loading } =
    usePolicySearchForm(searchMode);

  // Reset data when dialog opens
  useEffect(() => {
    if (isMemberModalOpen) {
      // Clear previous search results
      dispatch(setActivePolList([]));
      dispatch(setPagination(null));
      // Reset form
      form.reset();
    }
  }, [isMemberModalOpen, dispatch, form]);

  const handleSubmit = async (data?: any) => {
    // console.log("currentPage=", data?.currentPage);

    try {
      const payload = {
        ...data,
      };
      const pageToUse = data?.currentPage || "1";
      await onSubmitgetActivePolListApiCall(payload, pageToUse.toString());
    } catch (error) {
      console.error("Search error:", error);
    }
  };

  // useEffect(() => {
  //   if (isMemberModalOpen) {
  //     form.reset();
  //     handleSubmit();
  //   }
  // }, [isMemberModalOpen]);

  return (
    <Dialog open={isMemberModalOpen} onOpenChange={setIsMemberModalOpen}>
      <DialogContent
        className="
          w-[calc(100vw-24px)] max-w-[96vw]
          sm:max-w-2xl
          lg:max-w-4xl
          max-h-[92vh]
          overflow-y-auto
          p-4 sm:p-5 lg:p-6
          rounded-xl
        "
      >
        <DialogHeader>
          <DialogTitle className="text-center text-lg sm:text-xl lg:text-2xl font-medium">
            {searchMode === "maturity"
              ? "Maturity Policy Search"
              : "Policy Search"}
          </DialogTitle>
        </DialogHeader>

        <Divider className="my-2" />

        <div className="w-full flex flex-col gap-4 sm:gap-5 py-2 sm:py-3">
          <Form {...form}>
            <MemberSearchForm form={form} handleSubmit={handleSubmit} />
          </Form>
          <Divider />
          <MemberSearchFormTable
            handleSelectData={handleSelectData}
            setIsBookingModalOpen={setIsMemberModalOpen}
            handleSubmit={handleSubmit}
            form={form}
            loading={loading}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PolicySearchDialog;
