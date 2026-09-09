import { useState, useMemo, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  FileText,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Plus,
  CheckSquare,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Filter,
  IndianRupee,
  Calendar,
  GitBranch,
  BadgeCheck,
  SlidersHorizontal,
  Printer,
} from "lucide-react";
import MisVoucherTable from "./misVoucherTable";
import { RootState } from "@/src/app/redux/configureStore";
import MisVoucherForm from "./misVoucherForm";
import { Form } from "@/src/components/ui/form";
import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { PageHeader } from "@/src/components/shared";
import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "@/src/components/ui/button";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import PreviewReport from "./PreviewReport";
import { DatePicker } from "@/src/common/formFields/DatePicker";

/* ─── TYPES ─────────────────────────────────────────────────────── */
interface MisVoucherRow {
  Schl_Id: number;
  EMI_No: number;
  Policy_Amount: string;
  Due_Date: string;
  Policy_No: string;
  Name: string;
  Member_Code: string;
  Branch_Name: string;
  Branch_Code: string;
  Total_Rows?: number;
  Total_Pages?: number;
  Page_No?: number;
  Page_Size?: number;
  isActive?: boolean;
}

/* ─── MAIN COMPONENT ─────────────────────────────────────────────── */
export default function MisVoucherComponent({
  form,
  onSubmit,
  handlePayoutMIS,
}: any) {
  const [filterBranch, setFilterBranch] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState("Due_Date");
  const [sortDir, setSortDir] = useState("desc");
  const [selected, setSelected] = useState(new Set());
  const [search, setSearch] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  const voucherData: MisVoucherRow[] = useSelector(
    (state: any) => state?.misVoucherSlice?.voucherData ?? [],
  );
  const pagination = useSelector(
    (state: any) => state?.misVoucherSlice?.pagination,
  );

  const PAGE_SIZE = pagination?.page_size || 50;
  const operateBranch = useSelector(
    (state: RootState) => state.misVoucherSlice.operateBranch,
  );
  const misPayListAll = useSelector(
    (state: RootState) => state.misVoucherSlice.misPayListAll,
  );

  useEffect(() => {
    const { formData, toDate, branch } = form.getValues();
    const formattedFormDate = formData
      ? new Date(formData).toISOString().split("T")[0]
      : "";
    const formattedToDate = toDate
      ? new Date(toDate).toISOString().split("T")[0]
      : "";
    onSubmit(
      {
        formDate: formattedFormDate,
        toDate: formattedToDate,
        branch: branch || "",
      },
      page.toString(),
    );
  }, [page]);

  const filtered = useMemo(() => {
    let rows = [...voucherData];
    // Only apply branch filter if needed, let server handle pagination and sorting
    if (filterBranch) rows = rows.filter((r) => r.Branch_Name === filterBranch);
    return rows;
  }, [voucherData, filterBranch]);

  const totalPages = pagination?.total_pages || 1;
  const pageSize = pagination?.page_size || PAGE_SIZE;
  const total = pagination?.total || filtered.length;
  const currentPage = page; // Use local page state since we control pagination

  const pageNums = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => Math.abs(n - currentPage) <= 2,
  );

  // Since API handles pagination, use filtered data directly
  const paged = filtered;

  const totalAmt = useMemo(
    () =>
      filtered
        .filter((r) => selected.has(r.Schl_Id))
        .reduce((s, r) => s + parseFloat(r.Policy_Amount || "0"), 0),
    [filtered, selected],
  );

  const toggleSort = (k: any) => {
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(k);
      setSortDir("asc");
    }
    setPage(1);
  };

  const toggleRow = (id: any, on: any) =>
    setSelected((prev) => {
      const s = new Set(prev);
      on ? s.add(id) : s.delete(id);
      return s;
    });

  const formSchema = yup.object({
    totalAmount: yup.string(),
    date: yup.string(),
    branch: yup.string(),
    transactionNumber: yup.string().required("Transaction number is required"),
  });

  const formMethod = useForm<any>({
    resolver: yupResolver(formSchema),
    defaultValues: {
      totalAmount: "0",
      date: "",
      branch: "",
      transactionNumber: "",
    },
  });

  // Handle Add to MIS button click
  const handleAddToMIS = formMethod.handleSubmit(async (formValues) => {
    // Get full data of selected/toggled rows
    const selectedRowsData = filtered
      .filter((row) => selected.has(row.Schl_Id))
      .map((row) => ({
        sch_id: row.Schl_Id,

        amount: row.Policy_Amount,
      }));

    const payload = {
      ...formValues,
      formDate: form.watch("formData"),
      toDate: form.watch("toDate"),
      selectedRows: selectedRowsData,
    };

    // console.log("Add to MIS payload:", payload);
    await handlePayoutMIS(payload);
    // Clear selected rows after successful API call
    setSelected(new Set());
    formMethod.reset({
      totalAmount: "",
      date: "",
      branch: "",
      transactionNumber: "",
    });
    // TODO: Call API or pass data to parent component
    // onSubmit(payload);
  });

  // Update totalAmount field when selected rows change
  useEffect(() => {
    formMethod.setValue("totalAmount", totalAmt.toFixed(2));
  }, [totalAmt, formMethod]);

  /* ── Stat Card ─────────────────────────────────────────────────── */
  const StatCard = ({
    icon: Icon,
    label,
    value,
    accent = false,
  }: {
    icon: any;
    label: string;
    value: string | number;
    accent?: boolean;
  }) => (
    <div
      className={[
        "flex items-center gap-2 rounded-lg px-3 py-1.5 transition-all duration-200",
        accent
          ? "bg-indigo-600 shadow-md shadow-indigo-200"
          : "border border-slate-200 bg-white shadow-sm",
      ].join(" ")}
    >
      <span
        className={[
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-md",
          accent ? "bg-white/20" : "bg-indigo-50",
        ].join(" ")}
      >
        <Icon size={14} className={accent ? "text-white" : "text-indigo-600"} />
      </span>
      <div>
        <p
          className={[
            "text-[10px] font-bold uppercase tracking-widest leading-none mb-0.5",
            accent ? "text-indigo-200" : "text-slate-400",
          ].join(" ")}
        >
          {label}
        </p>
        <p
          className={[
            "text-sm font-bold leading-none",
            accent ? "text-white" : "text-slate-800",
          ].join(" ")}
        >
          {value}
        </p>
      </div>
    </div>
  );

  /* ── render ────────────────────────────────────────────────────── */
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');

        /* Scrollbar */
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-thumb { background: #c7d2fe; border-radius: 8px; }
        ::-webkit-scrollbar-track { background: transparent; }

        /* Fade-in keyframe */
        @keyframes mis-fadein {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .mis-fadein { animation: mis-fadein 0.3s ease both; }

        /* Pagination buttons */
        .pg-btn {
          width: 32px; height: 32px;
          border-radius: 8px; border: 1.5px solid #e2e8f0;
          background: white;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; color: #64748b;
          transition: all 120ms;
          font-size: 12px; font-weight: 600;
        }
        .pg-btn:hover:not(:disabled) { background: #f8fafc; border-color: #cbd5e1; color: #1e293b; }
        .pg-btn:disabled { opacity: .35; cursor: not-allowed; }
        .pg-btn.active { background: #6366f1; border-color: #6366f1; color: white; font-weight: 700; }
      `}</style>

      {/* <div className="mx-auto w-full max-w-[1400px] flex flex-col gap-3 px-4 py-4 pb-48 sm:px-6">
        <div className="flex flex-col gap-3"> */}
      <div className="w-full h-full flex justify-between bg-[#fefefe] rounded-lg">
        <div className="flex flex-col justify-start rounded-lg border-2 p-2 w-full gap-3 overflow-hidden">
          {/* Desktop View */}
          <div className="hidden md:flex md:flex-col md:h-full md:min-h-0 md:gap-3">
            <PageHeader
              eyebrow="Payments Management"
              title="MIS Voucher"
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <StatCard icon={FileText} label="Total Records" value={total} />
                  {selected.size > 0 && (
                    <StatCard
                      icon={BadgeCheck}
                      label="Selected"
                      value={`${selected.size} rows`}
                      accent
                    />
                  )}
                  {misPayListAll && misPayListAll.length > 0 && (
                    <Button
                      onClick={() => setShowPreview(true)}
                      className="gap-1.5 h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-200 hover:shadow-md hover:shadow-blue-200 hover:-translate-y-px transition-all duration-200"
                    >
                      <Printer size={14} strokeWidth={2.5} />
                      Print Report
                    </Button>
                  )}
                </div>
              }
            />

            <ScrollArea className="flex-1 min-h-0 w-full">
              {/* ── FILTER BAR ──────────────────────────────────────────── */}
              <div className="mb-2" style={{ animationDelay: "0.05s" }}>
                <MisVoucherForm form={form} onSubmit={onSubmit} />
              </div>

              {/* ── TABLE CARD ──────────────────────────────────────────── */}
              <div
                className="mis-fadein overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                style={{ animationDelay: "0.10s" }}
              >
                {/* Horizontal-scroll table wrapper */}
                <div className="overflow-x-auto">
                  <MisVoucherTable
                    rows={paged.map((r) => ({
                      ...r,
                      isActive: selected.has(r.Schl_Id),
                    }))}
                    page={currentPage}
                    PAGE_SIZE={pageSize}
                    sortKey={sortKey}
                    sortDir={sortDir as "asc" | "desc"}
                    onSort={toggleSort}
                    onToggleActive={toggleRow}
                    search={search}
                  />
                </div>

                {/* ── PAGINATION ────────────────────────────────────────── */}
                {pagination && total > pageSize && (
                  <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4 border-t border-slate-100 flex-wrap">
                    <p className="text-xs text-slate-400 font-medium whitespace-nowrap">
                      Showing{" "}
                      <span className="text-slate-700 font-bold">
                        {(currentPage - 1) * pageSize + 1}–
                        {Math.min(currentPage * pageSize, total)}
                      </span>{" "}
                      of{" "}
                      <span className="text-slate-700 font-bold">{total}</span>
                    </p>

                    <div className="flex items-center gap-1.5">
                      <button
                        className="pg-btn"
                        disabled={currentPage === 1}
                        onClick={() => setPage(1)}
                      >
                        <ChevronsLeft size={14} />
                      </button>
                      <button
                        className="pg-btn"
                        disabled={currentPage === 1}
                        onClick={() => setPage((p) => p - 1)}
                      >
                        <ChevronLeft size={14} />
                      </button>

                      {pageNums.map((n) => (
                        <button
                          key={n}
                          className={`pg-btn ${n === currentPage ? "active" : ""}`}
                          onClick={() => setPage(n)}
                        >
                          {n}
                        </button>
                      ))}

                      <button
                        className="pg-btn"
                        disabled={currentPage === totalPages}
                        onClick={() => setPage((p) => p + 1)}
                      >
                        <ChevronRight size={14} />
                      </button>
                      <button
                        className="pg-btn"
                        disabled={currentPage === totalPages}
                        onClick={() => setPage(totalPages)}
                      >
                        <ChevronsRight size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>

          <ScrollArea className="md:hidden">
            <PageHeader
              className="mb-2"
              eyebrow="Payments Management"
              title="MIS Voucher"
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <StatCard icon={FileText} label="Total Records" value={total} />
                  {selected.size > 0 && (
                    <StatCard
                      icon={BadgeCheck}
                      label="Selected"
                      value={`${selected.size} rows`}
                      accent
                    />
                  )}
                  {misPayListAll && misPayListAll.length > 0 && (
                    <Button
                      onClick={() => setShowPreview(true)}
                      className="gap-1.5 h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-200 hover:shadow-md hover:shadow-blue-200 hover:-translate-y-px transition-all duration-200"
                    >
                      <Printer size={14} strokeWidth={2.5} />
                      Print Report
                    </Button>
                  )}
                </div>
              }
            />

            <ScrollArea className="flex-1 min-h-0 w-full">
              {/* ── FILTER BAR ──────────────────────────────────────────── */}
              <div className="mb-2" style={{ animationDelay: "0.05s" }}>
                <MisVoucherForm form={form} onSubmit={onSubmit} />
              </div>

              {/* ── TABLE CARD ──────────────────────────────────────────── */}
              <div
                className="mis-fadein overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                style={{ animationDelay: "0.10s" }}
              >
                {/* Horizontal-scroll table wrapper */}
                <div className="overflow-x-auto">
                  <MisVoucherTable
                    rows={paged.map((r) => ({
                      ...r,
                      isActive: selected.has(r.Schl_Id),
                    }))}
                    page={currentPage}
                    PAGE_SIZE={pageSize}
                    sortKey={sortKey}
                    sortDir={sortDir as "asc" | "desc"}
                    onSort={toggleSort}
                    onToggleActive={toggleRow}
                    search={search}
                  />
                </div>

                {/* ── PAGINATION ────────────────────────────────────────── */}
                {pagination && total > pageSize && (
                  <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4 border-t border-slate-100 flex-wrap">
                    <p className="text-xs text-slate-400 font-medium whitespace-nowrap">
                      Showing{" "}
                      <span className="text-slate-700 font-bold">
                        {(currentPage - 1) * pageSize + 1}–
                        {Math.min(currentPage * pageSize, total)}
                      </span>{" "}
                      of{" "}
                      <span className="text-slate-700 font-bold">{total}</span>
                    </p>

                    <div className="flex items-center gap-1.5">
                      <button
                        className="pg-btn"
                        disabled={currentPage === 1}
                        onClick={() => setPage(1)}
                      >
                        <ChevronsLeft size={14} />
                      </button>
                      <button
                        className="pg-btn"
                        disabled={currentPage === 1}
                        onClick={() => setPage((p) => p - 1)}
                      >
                        <ChevronLeft size={14} />
                      </button>

                      {pageNums.map((n) => (
                        <button
                          key={n}
                          className={`pg-btn ${n === currentPage ? "active" : ""}`}
                          onClick={() => setPage(n)}
                        >
                          {n}
                        </button>
                      ))}

                      <button
                        className="pg-btn"
                        disabled={currentPage === totalPages}
                        onClick={() => setPage((p) => p + 1)}
                      >
                        <ChevronRight size={14} />
                      </button>
                      <button
                        className="pg-btn"
                        disabled={currentPage === totalPages}
                        onClick={() => setPage(totalPages)}
                      >
                        <ChevronsRight size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </ScrollArea>

          {voucherData && voucherData.length > 0 && (
            <div className="sticky bottom-0 z-20  ">
              {/* className="mx-auto w-full max-w-[1400px] px-4 py-3 sm:px-6" */}
              <div>
                <div
                  className={[
                    "rounded-xl border bg-white px-4 py-3.5 transition-all duration-300",
                    selected.size > 0
                      ? "border-indigo-300 shadow-md shadow-indigo-100 ring-1 ring-indigo-200"
                      : "border-slate-200 shadow-sm",
                  ].join(" ")}
                >
                  {/* Form fields */}
                  <Form {...formMethod}>
                    <form>
                      <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-3 lg:grid-cols-[1fr_1.3fr_1fr_1fr_auto]">
                        {/* Voucher Date */}
                        <div className="flex min-w-0 flex-col gap-1">
                          <DatePicker
                            control={formMethod.control}
                            name="date"
                            label="Voucher Date"
                            placeholder="Select date"
                            isRequired={true}
                            disableFuture={true}
                            showCurrentDate={true}
                          />
                        </div>

                        {/* Branch */}
                        <div className="flex min-w-0 flex-col gap-1">
                          <DropdownField
                            control={formMethod.control}
                            name="branch"
                            label="Branch"
                            options={operateBranch}
                            optionLabelKey="Branch_Name"
                            sortValue="Branch_Id"
                            isSearch={true}
                          />
                        </div>
                        <div className="flex min-w-0 flex-col gap-1">
                          <InputField
                            control={formMethod.control}
                            name="transactionNumber"
                            label="Transaction Number"
                            placeholder="Enter transaction number"
                          />
                        </div>

                        {/* Total Amount (read-only) */}
                        <div className="flex min-w-0 flex-col gap-1">
                          <InputField
                            control={formMethod.control}
                            name="totalAmount"
                            label="Total Amount (₹)"
                            placeholder="0"
                            disabled={true}
                            className="font-bold text-indigo-600 whitespace-nowrap"
                          />
                        </div>

                        {/* Add Button */}
                        <div className="flex items-end">
                          <Button
                            type="button"
                            disabled={selected.size === 0}
                            onClick={handleAddToMIS}
                            className={[
                              "w-full lg:w-auto h-9 px-5",
                              "flex items-center justify-center gap-1.5",
                              "rounded-lg text-[13px] font-semibold transition-all duration-200",
                              selected.size > 0
                                ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm shadow-indigo-200 hover:shadow-md hover:shadow-indigo-200 hover:-translate-y-px"
                                : "bg-slate-100 text-slate-400 cursor-not-allowed",
                            ].join(" ")}
                          >
                            <Plus size={14} strokeWidth={2.5} />
                            Add to MIS
                          </Button>
                        </div>
                      </div>
                    </form>
                  </Form>
                </div>
                {/* /STICKY PANEL CARD */}
              </div>
            </div>
          )}
          {/* /STICKY PANEL */}
        </div>
      </div>

      {/* Preview Report Dialog */}
      <PreviewReport
        openDialog={showPreview}
        setOpenDialog={setShowPreview}
        data={misPayListAll}
      />
    </>
  );
}
