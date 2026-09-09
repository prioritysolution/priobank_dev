import { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { ClipboardCheck, Printer } from "lucide-react";
import NewPolRegisterForm from "./NewPolRegisterForm";
import NewPolRegisterTable, { PolicyRow } from "./NewPolRegisterTable";
import PreviewReport from "./PreviewReport";
import { PageHeader } from "@/src/components/shared";

const NewPoliciesRegisterComponent = ({
  form,
  onSubmit,
  loading,
  resetForm,
  orgBranchId,
}: {
  form: any;
  onSubmit: any;
  loading: boolean;
  resetForm: () => void;
  orgBranchId: number | null;
}) => {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("Policy_Date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [openPreview, setOpenPreview] = useState(false);

  const raw: PolicyRow[] = useSelector(
    (state: any) => state?.newPolRegisterSlice?.NewPolRegisterData ?? [],
  );

  // ── Filter + Sort (client-side) ─────────────────────────────────────────────
  const filtered = useMemo(() => {
    let result = [...raw];

    if (search) {
      const q = search.toLowerCase().trim();
      result = result.filter(
        (r) =>
          r.Name?.toLowerCase().includes(q) ||
          r.Policy_No?.toLowerCase().includes(q) ||
          r.Pol_Type?.toLowerCase().includes(q) ||
          r.Plan_Name?.toLowerCase().includes(q) ||
          r.Branch_Name?.toLowerCase().includes(q),
      );
    }

    if (sortKey) {
      result.sort((a: any, b: any) => {
        const valA = a[sortKey] ?? "";
        const valB = b[sortKey] ?? "";
        if (valA < valB) return sortDir === "asc" ? -1 : 1;
        if (valA > valB) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [raw, search, sortKey, sortDir]);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const { formDate, toDate } = form.watch();

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        .policies-root { font-family: 'Sora', sans-serif; }

        .search-input {
          padding: 8px 12px 8px 36px;
          border: 1.5px solid #e2e8f0;
          border-radius: 10px;
          font-size: 13px;
          font-family: 'Sora', sans-serif;
          color: #1e293b;
          background: #fafafa;
          outline: none;
          transition: border-color 150ms, box-shadow 150ms;
          width: 100%;
        }
        .search-input:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px #3b82f630;
          background: white;
        }
        .search-input::placeholder { color: #94a3b8; }
      `}</style>

      {/* ── Outermost wrapper: NO overflow-hidden ── */}
      <div className="w-full flex justify-between bg-[#fefefe] rounded-lg policies-root max-w-full">
        <div className="flex flex-col justify-start rounded-lg border-2 p-2 w-full gap-5 min-w-0 max-w-full">
          <PageHeader
            eyebrow="MIS Reports"
            title="New Policies Register"
            action={
              <div className="flex items-center gap-3 shrink-0">
                {raw.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setOpenPreview(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-bold cursor-pointer shadow-sm transition-all duration-100 hover:-translate-y-px active:translate-y-0"
                  >
                    <Printer className="h-4 w-4" />
                    <span>Print Report</span>
                  </button>
                )}

                <div className="flex items-center gap-2.5 bg-blue-50 border border-blue-200 rounded-xl px-3.5 py-2.5">
                  <ClipboardCheck className="h-4 w-4 text-blue-500" />
                  <div className="text-right">
                    <p className="text-[9px] text-blue-600 font-bold uppercase tracking-widest">
                      Total Policies
                    </p>
                    <p className="text-base font-bold text-blue-700 leading-none font-mono">
                      {raw.length}
                    </p>
                  </div>
                </div>
              </div>
            }
          />

          {/* ── Body: plain div, no ScrollArea ── */}
          <div className="w-full max-w-full min-w-0">
            <div className="flex flex-col gap-4 w-full max-w-full min-w-0">
              {/* Filter Form */}
              <div className="w-full">
                <NewPolRegisterForm
                  form={form}
                  onSubmit={onSubmit}
                  resetForm={resetForm}
                  orgBranchId={orgBranchId}
                />
              </div>

              {/* Search Bar / Table Filter */}
              {/* <div className="relative w-full sm:w-72">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                  🔍
                </span>
                <input
                  type="text"
                  placeholder="Search policies..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="search-input"
                />
              </div> */}

              {/* Table Card */}
              <div
                className="bg-white rounded-2xl border border-slate-100 flex flex-col relative w-full max-w-full min-w-0"
                style={{ boxShadow: "0 2px 16px #0000000d" }}
              >
                {/* Loader Overlay */}
                {loading && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center rounded-2xl">
                    <div className="flex flex-col items-center gap-3">
                      <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-300 border-t-blue-600"></div>
                      <p className="text-sm text-slate-600 font-medium font-sans">
                        Loading...
                      </p>
                    </div>
                  </div>
                )}

                {/* Table */}
                <NewPolRegisterTable
                  rows={filtered}
                  sortKey={sortKey}
                  sortDir={sortDir}
                  onSort={toggleSort}
                  search={search}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      {openPreview && (
        <PreviewReport
          openDialog={openPreview}
          setOpenDialog={setOpenPreview}
          rows={filtered}
          formDate={formDate}
          toDate={toDate}
        />
      )}
    </>
  );
};

export default NewPoliciesRegisterComponent;
