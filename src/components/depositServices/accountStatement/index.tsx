"use client";

import InputField from "@/src/common/formFields/InputField";
import { Form, FormMessage } from "@/src/components/ui/form";
import { PageHeader } from "@/src/components/shared";
import { Button } from "@/src/components/ui/button";
import {
  Loader2,
  RefreshCcw,
  Search,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { IoSearch } from "react-icons/io5";
import AccountSearchDialog, {
  type DepositAccountRow,
} from "@/src/components/depositServices/AccountSearchDialog";
import { useSelector } from "react-redux";
import AccountStatementTable from "./AccountStatementTable";

const SectionCard = ({
  icon,
  iconBg,
  iconColor,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) => (
  <div className="w-full bg-white rounded-xl sm:rounded-2xl border border-[#e8f0f8] shadow-[0_2px_12px_rgba(21,96,189,0.06)] overflow-hidden">
    <div className="px-3 sm:px-5 pt-4 pb-3 border-b border-[#f0f6fc]">
      <div className="flex items-center gap-2.5 sm:gap-3">
        <div
          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}
        >
          <span className={iconColor}>{icon}</span>
        </div>
        <div className="min-w-0">
          <h3 className="text-[13px] sm:text-[15px] font-black text-[#00264D] tracking-tight leading-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[9px] sm:text-[10.5px] font-bold text-[#7a9bb5] uppercase tracking-widest mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
    <div className="px-3 sm:px-5 py-3 sm:py-4">{children}</div>
  </div>
);

const AccountStatementComponent = ({
  form,
  resetForm,
  fetchStatement,
  onSelectAccount,
}: {
  form: any;
  resetForm: () => void;
  fetchStatement: () => void;
  onSelectAccount: (row: DepositAccountRow) => void;
}) => {
  const [openAcSearch, setOpenAcSearch] = useState(false);
  const memberInfo = useSelector(
    (state: any) => state.accountStatementSlice.memberInfo,
  );
  const statementData = useSelector(
    (state: any) => state.accountStatementSlice.statementData,
  );
  const loading = useSelector(
    (state: any) => state.accountStatementSlice.loading,
  );
  const detailsVisible = useSelector(
    (state: any) => state.accountStatementSlice.detailsVisible,
  );

  return (
    <div className="w-full min-w-0 rounded-lg border border-[#e2eaf3] bg-[#fefefe] p-2 sm:p-3">
      <PageHeader
        className="mb-3 "
        title="Account Statement"
        description="View deposit and withdrawal ledger"
        action={
          <button
            type="button"
            onClick={resetForm}
            className="shrink-0 rounded-xl border border-[#d0e4f5] p-2 text-[#6b90b5] transition-all hover:border-[#1560bd] hover:bg-[#eaf3ff] hover:text-[#1560bd] active:scale-95 sm:p-2.5"
            title="Reset form"
          >
            <RefreshCcw size={15} />
          </button>
        }
      />

      <div className="space-y-3 sm:space-y-4">
        <Form {...form}>
          {form.formState.errors.root && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3">
              <FormMessage className="text-sm text-red-600" />
            </div>
          )}

          <SectionCard
            icon={<Search size={16} />}
            iconBg="bg-[#eaf3ff]"
            iconColor="text-[#1560bd]"
            title="Account Lookup"
            subtitle="Search Statement"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="min-w-0 flex-1 sm:max-w-sm">
                <div className="grid grid-cols-1 items-end gap-2 sm:grid-cols-[1fr_auto]">
                  <InputField
                    control={form.control}
                    name="accountNo"
                    label="Account No."
                    placeholder="Enter account number"
                    isRequired={true}
                    digitsOnly
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpenAcSearch(true)}
                    className="flex h-10 w-full shrink-0 items-center justify-center gap-2 px-4 sm:w-auto"
                  >
                    <IoSearch className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
              <button
                type="button"
                onClick={fetchStatement}
                disabled={loading}
                className="flex h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#00264D] px-4 text-[12px] font-bold text-white shadow-[0_4px_14px_rgba(0,38,77,0.25)] transition-all hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:px-5 sm:text-[13px]"
              >
                {loading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Search size={14} />
                )}
                Show Statement
              </button>
            </div>
          </SectionCard>
        </Form>

        {detailsVisible && memberInfo && (
          <div className="flex w-full items-center gap-3 rounded-xl border border-[#e8f0f8] bg-white px-3 py-3 shadow-[0_2px_12px_rgba(21,96,189,0.06)] sm:rounded-2xl sm:px-5 sm:py-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
              <UserRound className="text-emerald-600" size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#7a9bb5]">
                Member Code & Name
              </p>
              <p className="mt-0.5 truncate text-[13px] font-black text-[#00264D] sm:text-[15px]">
                {memberInfo.memberCode} — {memberInfo.memberName}
              </p>
            </div>
          </div>
        )}

        {detailsVisible && (
          <AccountStatementTable data={statementData || []} loading={loading} />
        )}
      </div>

      <AccountSearchDialog
        open={openAcSearch}
        setOpen={setOpenAcSearch}
        onSelect={onSelectAccount}
      />
    </div>
  );
};

export default AccountStatementComponent;
