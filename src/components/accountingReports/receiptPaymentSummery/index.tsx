"use client";

import {
  useSelector,
} from "react-redux";

import {
  CalendarRange,
} from "lucide-react";

import {
  ScrollArea,
} from "@/src/components/ui/scroll-area";

import ReceiptPaymentSummeryForm
  from "./receiptPaymentForm";

import ReceiptPaymentTable
  from "./receiptPaymentTable";

import { PageHeader } from "@/src/components/shared";


const ReceiptPaymentSummeryComponent = ({
  form,
  onSubmit,
  loading,
  resetForm,
}: any) => {

  const summaryData =
    useSelector(
      (state: any) =>
        state
          .receiptPaymentSummerySlice
          ?.summaryData ||
        null
    );


  return (

    <div
      className="
        flex
        h-full
        w-full
        flex-col
        overflow-hidden
        rounded-xl
        bg-slate-50
      "
    >

      <PageHeader
        title="Receipt Payment Summary"
        description="Review receipts and payments by branch and period"
        action={
          <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex">
            <CalendarRange className="h-4 w-4" />
            Financial Report
          </div>
        }
      />


      {/* ==================================================
          CONTENT
      =================================================== */}

      <ScrollArea className="flex-1">

        <div
          className="
            space-y-4
            p-3
            sm:p-4
            lg:p-5
          "
        >

          {/* FILTER */}

          <ReceiptPaymentSummeryForm
            form={form}
            onSubmit={onSubmit}
            loading={loading}
            resetForm={resetForm}
          />


          {/* REPORT */}

          <ReceiptPaymentTable
            summaryData={summaryData}
            loading={loading}
          />

        </div>

      </ScrollArea>

    </div>
  );
};


export default ReceiptPaymentSummeryComponent;