import { ScrollArea } from "@/src/components/ui/scroll-area";
import React, { useEffect } from "react";
import ReceiptPaymentForm from "./receiptPaymentForm";
import ReceiptPaymentTable from "./receiptPaymentTable";

import { ReceiptPaymentTypes } from "@/src/container/accountingReports/receiptPayment/ReceiptPaymentTypes";
import { useDispatch, useSelector } from "react-redux";
import { setReceiptPayment } from "@/src/container/accountingReports/receiptPayment/ReceiptPaymentReducer";
import { RootState } from "@/src/app/redux/configureStore";
import { PageHeader } from "@/src/components/shared";
// import { RootState } from "@/src/app/redux/configureStore";

const AccountingReportsComponent = ({
  form,
  onSubmit,
}: ReceiptPaymentTypes) => {
  const dispatch = useDispatch();
  const receiptPayment = useSelector((state: any) => {
    return state.receiptPaymentSlice?.receiptPayment;
  });

  const { date, branch } = form.watch();

  const operateBranch = useSelector(
    (state: RootState) => state.receiptPaymentSlice.operateBranch,
  );

  const currentBranch = operateBranch?.find(
    (item: any) =>
      item.Branch_Id === branch || item.Branch_Id === Number(branch),
  );

  console.log("receiptPayment", receiptPayment);

  return (
    <div className="w-full h-full flex justify-between bg-[#fefefe] rounded-lg">
      <div className="flex flex-col justify-start rounded-lg border-2 p-2 w-full gap-5 overflow-hidden">
        <PageHeader
          eyebrow="Accounting Reports"
          title="Receipt Payment"
        />

        <ScrollArea className="w-full ">
          <div className="flex flex-col flex-1  gap-4">
            <div>
              <ReceiptPaymentForm form={form} onSubmit={onSubmit} />
            </div>

            <div
              className="bg-white rounded-2xl border border-slate-100 overflow-hidden flex flex-col"
              style={{ boxShadow: "0 2px 16px #0000000d" }}
            >
              <ReceiptPaymentTable
                apiData={receiptPayment || []}
                openingBalance={0}
                closingBalance={0}
                onPrint={() => console.log("Print clicked")}
                onExport={() => console.log("Export clicked")}
                branchName={currentBranch?.Branch_Name || ""}
                date={
                  date
                    ? date instanceof Date
                      ? date.toLocaleDateString("en-IN")
                      : date
                    : ""
                }
              />
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

export default AccountingReportsComponent;
