import { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { ClipboardCheck, Search, Printer } from "lucide-react";
import JoinigRegisterForm from "./JoinigRegisterForm";
import JoiningRegisterTable, { MemberRow } from "./JoiningRegisterTable";
import PreviewReport from "./PreviewReport";
import { PageHeader } from "@/src/components/shared";

const JoiningRegisterComponent = ({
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
  const [sortKey, setSortKey] = useState("Adm_Date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [openPreview, setOpenPreview] = useState(false);

  const raw: MemberRow[] = useSelector(
    (state: any) => state?.joinigRegisterSlice?.JoiningRegisterData ?? [],
  );

  // ── Filter + Sort (client-side) ─────────────────────────────────────────────
  const filtered = useMemo(() => {
    let result = [...raw];

    if (search) {
      const q = search.toLowerCase().trim();
      result = result.filter(
        (r) =>
          r.Name?.toLowerCase().includes(q) ||
          r.Member_Code?.toLowerCase().includes(q) ||
          r.Mobile?.includes(q) ||
          r.Guardian_Name?.toLowerCase().includes(q) ||
          r.Village?.toLowerCase().includes(q) ||
          r.Member_type?.toLowerCase().includes(q) ||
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
        .joining-root { font-family: 'Sora', sans-serif; }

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
      <div className="w-full flex justify-between bg-[#fefefe] rounded-lg joining-root max-w-full">
        <div className="flex flex-col justify-start rounded-lg border-2 p-2 w-full gap-5 min-w-0 max-w-full">
          <PageHeader
            eyebrow="MIS Reports"
            title="Joining Register"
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
                      Total Joined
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
                <JoinigRegisterForm
                  form={form}
                  onSubmit={onSubmit}
                  resetForm={resetForm}
                  orgBranchId={orgBranchId}
                />
              </div>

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

                {/* Toolbar / Search Box */}
                {/* {raw.length > 0 && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-slate-100">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                      <input
                        className="search-input"
                        type="text"
                        placeholder="Search within results..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                    <p className="text-xs text-slate-400 font-medium whitespace-nowrap font-sans">
                      {filtered.length} result{filtered.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                )} */}

                {/* Table */}
                <JoiningRegisterTable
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

export default JoiningRegisterComponent;
