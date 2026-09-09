"use client";

import { Divider } from "@heroui/react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Form } from "@/src/components/ui/form";
import { useIntroducerSearchForm } from "./Hooks";
import { FC, useEffect, useState } from "react";

import { useDispatch } from "react-redux";
import {
  setIntroducersData,
  setPagination,
} from "./IntroducerSearchFormReducer";

import IntroducerSearchForm from "./IntroducerSearchForm";
import IntroducerSearchFormTable from "./IntroducerSearchFormTable";

interface IntroducerSearchDialogProps {
  isMemberModalOpen: boolean;
  setIsMemberModalOpen: (open: boolean) => void;
  handleSelectData: (data: any) => void;
}

const IntroducerSearchDialog: FC<IntroducerSearchDialogProps> = ({
  isMemberModalOpen,
  setIsMemberModalOpen,
  handleSelectData,
}) => {
  const dispatch = useDispatch();
  const { form, onSubmit, loading } = useIntroducerSearchForm();
  const [hasSearched, setHasSearched] = useState(false);

  // Reset data when dialog opens
  useEffect(() => {
    if (isMemberModalOpen) {
      setHasSearched(false);
      // Clear previous search results
      dispatch(setIntroducersData([]));
      dispatch(setPagination(null));
      // Reset form
      form.reset();
    }
  }, [isMemberModalOpen, dispatch, form]);

  const handleSubmit = async (data?: any) => {
    console.log("currentPage=", data);

    setHasSearched(true);
    try {
      const payload = {
        ...data,
      };
      const pageToUse = data?.currentPage || "1";
      await onSubmit(payload, pageToUse.toString());
    } catch (error) {
      console.error("Search error:", error);
    }
  };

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
            Introducer Search
          </DialogTitle>
        </DialogHeader>

        <Divider className="my-2" />

        <div className="w-full flex flex-col gap-4 sm:gap-5 py-2 sm:py-3">
          <Form {...form}>
            <IntroducerSearchForm form={form} handleSubmit={handleSubmit} />
          </Form>
          <Divider />
          <IntroducerSearchFormTable
            handleSelectData={handleSelectData}
            setIsBookingModalOpen={setIsMemberModalOpen}
            handleSubmit={handleSubmit}
            form={form}
            loading={loading}
            hasSearched={hasSearched}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default IntroducerSearchDialog;
