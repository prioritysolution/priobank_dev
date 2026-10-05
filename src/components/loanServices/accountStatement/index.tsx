"use client";

import InputField from "@/src/common/formFields/InputField";
import { Form, FormMessage } from "@/src/components/ui/form";
import { PageHeader } from "@/src/components/shared";
import { Button } from "@/src/components/ui/button";
import { Loader2, RefreshCcw, Search, UserRound } from "lucide-react";
import { useState } from "react";
import { IoSearch } from "react-icons/io5";
import { useSelector } from "react-redux";
import type { TransAccountRow } from "@/src/container/loanServices/accountStatement/AccountStatementReducer";
import LoanStatementTable from "./LoanStatementTable";
import TransAccountSearchDialog from "./TransAccountSearchDialog";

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
  <div className="w-full overflow-hidden rounded-xl border border-[#e8f0f8] bg-white shadow-[0_2px_12px_rgba(21,96,189,0.06)] sm:rounded-2xl">
    <div className="border-b border-[#f0f6fc] px-3 pb-3 pt-4 sm:px-5">
      <div className="flex items-center gap-2.5 sm:gap-3">
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9 sm:rounded-xl ${iconBg}`}
        >
          <span className={iconColor}>{icon}</span>
        </div>
        <div className="min-w-0">
          <h3 className="text-[13px] font-black leading-tight tracking-tight text-[#00264D] sm:text-[15px]">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-[9px] font-bold uppercase tracking-widest text-[#7a9bb5] sm:text-[10.5px]">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
    <div className="px-3 py-3 sm:px-5 sm:py-4">{children}</div>
  </div>
);

const AccountStatementComponent = ({
  form,
  resetForm,
  fetchStatement,
  onSelectAccount,
  onSearchAccounts,
  accountListLoading,
  loading,
}: {
  form: any;
  resetForm: () => void;
  fetchStatement: () => void;
  onSelectAccount: (row: TransAccountRow) => void;
  onSearchAccounts: (keyword: string) => void;
  accountListLoading: boolean;
  loading: boolean;
}) => {
  const [openAcSearch, setOpenAcSearch] = useState(false);
  const transAccountList = useSelector(
    (state: any) => state.loanAccountStatementSlice?.transAccountList || [],
  );
  const accountInfo = useSelector(
    (state: any) => state.loanAccountStatementSlice?.accountInfo || null,
  );
  const statementList = useSelector(
    (state: any) => state.loanAccountStatementSlice?.statementList || [],
  );

  const detailsVisible = !!accountInfo || statementList.length > 0;

  return (
    <div className="min-w-0 w-full rounded-lg border border-[#e2eaf3] bg-[#fefefe] p-2 sm:p-3">
      <PageHeader
        className="mb-3"
        title="Loan Account Statement"
        description="View issue and collection ledger"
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
            {/* Loan Account Statement Form */}
            <div className="rounded-xl p-3 sm:p-4">
              <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[minmax(0,1.6fr)_auto] md:gap-4">
                <div className="flex min-w-0 w-full items-end gap-2">
                  <InputField
                    control={form.control}
                    name="accountNo"
                    label="Account No."
                    placeholder="Enter account number"
                    digitsOnly
                    isRequired
                    formItemClassName="min-w-0 flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpenAcSearch(true)}
                    title="Search accounts with repayments"
                    className="mb-0.5 h-10 w-10 shrink-0 border-[#d0e4f5] bg-white p-0 hover:border-[#1560bd] hover:bg-[#eaf3ff]"
                  >
                    <IoSearch className="h-4 w-4 text-[#1560bd]" />
                  </Button>
                </div>

                <button
                  type="button"
                  onClick={fetchStatement}
                  disabled={loading}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#00264D] px-5 text-[12px] font-bold text-white shadow-[0_4px_14px_rgba(0,38,77,0.2)] transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 md:w-auto md:whitespace-nowrap md:text-[13px]"
                >
                  {loading ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Search size={15} />
                  )}
                  Show Statement
                </button>
              </div>
            </div>
          </SectionCard>
        </Form>

        {detailsVisible && accountInfo && (
          <div className="flex w-full items-center gap-3 rounded-xl border border-[#e8f0f8] bg-white px-3 py-3 shadow-[0_2px_12px_rgba(21,96,189,0.06)] sm:rounded-2xl sm:px-5 sm:py-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
              <UserRound className="text-emerald-600" size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#7a9bb5]">
                Member / Product
              </p>
              <p className="mt-0.5 truncate text-[13px] font-black text-[#00264D] sm:text-[15px]">
                {accountInfo.Member_Code_Name || "—"}
              </p>
              <p className="truncate text-[11px] text-[#7a9bb5]">
                {accountInfo.Loan_Product_Name || "—"} ·{" "}
                {accountInfo.Duration_RoI || accountInfo.Duration_Rol || "—"} ·
                Outs ₹ {accountInfo.Amount_Outs ?? "—"}
              </p>
            </div>
          </div>
        )}

        {detailsVisible && (
          <LoanStatementTable data={statementList || []} loading={loading} />
        )}
      </div>

      <TransAccountSearchDialog
        open={openAcSearch}
        setOpen={setOpenAcSearch}
        rows={transAccountList}
        loading={accountListLoading}
        onSearch={onSearchAccounts}
        onSelect={onSelectAccount}
      />
    </div>
  );
};

export default AccountStatementComponent;
