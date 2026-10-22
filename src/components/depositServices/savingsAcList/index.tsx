"use client";

import { useSelector } from "react-redux";
import { Wallet } from "lucide-react";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { PageHeader } from "@/src/components/shared";
import SavingsAcListTable from "./SavingsAcListTable";
import ConfirmDeleteDialog from "@/src/common/ConfirmDeleteDialog";
import { useDeleteConfirm } from "@/src/hooks/use-delete-confirm";
import type { SavingsAcListRow } from "@/src/container/depositServices/savingsAcList/savingsAcListTypes";

const SavingsAcListComponent = ({
  deleteSavingsAccountApiCall,
}: {
  deleteSavingsAccountApiCall: (row: SavingsAcListRow) => Promise<boolean>;
}) => {
  const accountDelete = useDeleteConfirm<SavingsAcListRow>(
    deleteSavingsAccountApiCall,
  );
  const accountList = useSelector(
    (state: any) => state.savingsAcListSlice?.accountList || [],
  );
  const loading = useSelector(
    (state: any) => state.savingsAcListSlice?.loading || false,
  );

  return (
    <div className="flex h-full w-full justify-between rounded-lg bg-[#fefefe]">
      <div className="flex w-full flex-col justify-start gap-5 overflow-hidden rounded-lg border-2 p-2 sm:p-3">
        <PageHeader
          title="Savings A/c List"
          description="View savings account holders"
          action={
            <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5">
              <Wallet className="h-4 w-4 text-blue-500" />
              <div className="text-right">
                <p className="text-[9px] font-bold uppercase tracking-widest text-blue-600">
                  Total
                </p>
                <p className="font-mono text-base font-bold leading-none text-blue-700">
                  {accountList.length}
                </p>
              </div>
            </div>
          }
        />

        <ScrollArea className="w-full">
          <div
            className="overflow-hidden rounded-2xl border border-slate-100 bg-white"
            style={{ boxShadow: "0 2px 16px #0000000d" }}
          >
            <SavingsAcListTable
              rows={accountList}
              loading={loading}
              onDelete={accountDelete.requestDelete}
            />
          </div>
        </ScrollArea>
      </div>

      <ConfirmDeleteDialog
        open={accountDelete.open}
        onOpenChange={accountDelete.onOpenChange}
        onConfirm={accountDelete.confirmDelete}
        loading={accountDelete.deleting}
        title="Delete savings account?"
        description="This savings account will be permanently removed."
        details={[
          { label: "Account No", value: accountDelete.target?.Account_No },
          {
            label: "Type",
            value:
              accountDelete.target?.Prod_Name ||
              accountDelete.target?.Short_Name,
          },
          {
            label: "Holder",
            value:
              accountDelete.target?.Member_Code_Name ||
              accountDelete.target?.Member_Name,
          },
          { label: "Balance", value: accountDelete.target?.Cur_Balance },
        ]}
      />
    </div>
  );
};

export default SavingsAcListComponent;
