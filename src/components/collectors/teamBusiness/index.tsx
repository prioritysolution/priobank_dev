"use client";

import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import {
  BriefcaseBusiness,
  CalendarDays,
  FileDown,
  FolderTree,
  Loader2,
  Printer,
  Users,
} from "lucide-react";

import {
  Button,
} from "@/src/components/ui/button";
import { PageHeader } from "@/src/components/shared";

import TeamBusinessForm from "./TeamBusinessForm";
import TeamBusinessTree from "./TeamBusinessTree";
import TeamBusinessDetails from "./TeamBusinessDetails";
import PreviewReport from "./PreviewReport";

import {
  clearTeamBusinessData,
  setSelectedAgent,
} from "@/src/container/collectors/teamBusiness/TeamBusinessReducer";

/* ============================================================
   PROPS
============================================================ */

interface TeamBusinessComponentProps {
  form: any;

  onSubmit: (
    data: any,
  ) => void;

  loading: boolean;

  detailsLoading: boolean;

  /*
   * IMPORTANT:
   * Hook now accepts the complete selected agent.
   */
  loadAgentBusiness: (
    agent: any,
  ) => Promise<void> | void;

  onAgentSelect?: (
    agent: any,
  ) => void;
}

/* ============================================================
   FORMAT CURRENCY
============================================================ */

const formatCurrency = (
  value: any,
): string => {
  const amount =
    Number(value) || 0;

  return `₹${amount.toLocaleString(
    "en-IN",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  )}`;
};

/* ============================================================
   FORMAT DATE
============================================================ */

const formatDate = (
  value: any,
): string => {
  if (!value) {
    return "—";
  }

  try {
    const date =
      new Date(value);

    if (
      Number.isNaN(
        date.getTime(),
      )
    ) {
      return "—";
    }

    return date.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      },
    );
  } catch {
    return "—";
  }
};

/* ============================================================
   KPI CARD
============================================================ */

const OverviewCard = ({
  label,
  value,
  icon,
  accent = "blue",
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  accent?:
  | "blue"
  | "emerald"
  | "indigo"
  | "amber";
}) => {
  const styles = {
    blue: {
      bg: "bg-blue-50",
      icon: "text-blue-600",
      value: "text-blue-700",
    },

    emerald: {
      bg: "bg-emerald-50",
      icon: "text-emerald-600",
      value: "text-emerald-700",
    },

    indigo: {
      bg: "bg-indigo-50",
      icon: "text-indigo-600",
      value: "text-indigo-700",
    },

    amber: {
      bg: "bg-amber-50",
      icon: "text-amber-600",
      value: "text-amber-700",
    },
  }[accent];

  return (
    <div
      className="
        rounded-xl
        border border-slate-200
        bg-white
        p-4
        shadow-sm
        transition
        hover:shadow-md
      "
    >
      <div
        className="
          flex
          items-start
          justify-between
          gap-3
        "
      >
        <div className="min-w-0">
          <p
            className="
              text-[10px]
              font-semibold
              uppercase
              tracking-wider
              text-slate-400
            "
          >
            {label}
          </p>

          <p
            className={`
              mt-1
              truncate
              text-lg
              font-bold
              ${styles.value}
            `}
          >
            {value}
          </p>
        </div>

        <div
          className={`
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-lg
            ${styles.bg}
            ${styles.icon}
          `}
        >
          {icon}
        </div>
      </div>
    </div>
  );
};

/* ============================================================
   MAIN COMPONENT
============================================================ */

const TeamBusinessComponent = ({
  form,
  onSubmit,
  loading,
  detailsLoading,
  loadAgentBusiness,
  onAgentSelect,
}: TeamBusinessComponentProps) => {
  const dispatch = useDispatch();

  /* ==========================================================
     REDUX
  ========================================================== */

  const treeData =
    useSelector(
      (state: any) =>
        state.teamBusinessSlice
          ?.treeData ?? null,
    );

  const selectedAgentBusiness =
    useSelector(
      (state: any) =>
        state.teamBusinessSlice
          ?.selectedAgentBusiness ??
        null,
    );

  const reduxSelectedAgent =
    useSelector(
      (state: any) =>
        state.teamBusinessSlice
          ?.selectedAgent ??
        null,
    );

  /* ==========================================================
     LOCAL STATE
  ========================================================== */

  const [
    selectedAgent,
    setLocalSelectedAgent,
  ] = useState<any>(null);

  const [
    previewOpen,
    setPreviewOpen,
  ] = useState(false);

  /*
   * Keeps the root/main person's detailed API response separate
   * from whichever agent is currently selected in the tree.
   */
  const [
    mainPersonBusinessData,
    setMainPersonBusinessData,
  ] = useState<any>(null);

  /* ==========================================================
     WORKSPACE PANEL RESIZE
  ========================================================== */

  const workspaceRef = useRef<HTMLDivElement>(null);
  const [treePanelWidth, setTreePanelWidth] = useState(360);
  const [isResizingWorkspace, setIsResizingWorkspace] = useState(false);
  const [isDesktopWorkspace, setIsDesktopWorkspace] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1280px)");
    const sync = () => setIsDesktopWorkspace(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!isResizingWorkspace) return;

    const handlePointerMove = (event: PointerEvent) => {
      const workspace = workspaceRef.current;
      if (!workspace) return;

      const rect = workspace.getBoundingClientRect();
      const minTreeWidth = 300;
      const minDetailsWidth = 460;
      const maxTreeWidth = Math.min(
        rect.width - minDetailsWidth,
        rect.width * 0.56,
      );

      if (maxTreeWidth <= minTreeWidth) return;

      const nextWidth = Math.round(event.clientX - rect.left);
      setTreePanelWidth(
        Math.max(minTreeWidth, Math.min(maxTreeWidth, nextWidth)),
      );
    };

    const stopResize = () => {
      setIsResizingWorkspace(false);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", stopResize, { once: true });
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", stopResize);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizingWorkspace]);

  const startWorkspaceResize = (
    event: React.PointerEvent<HTMLButtonElement>,
  ) => {
    event.preventDefault();
    setIsResizingWorkspace(true);
  };

  /* ==========================================================
     FORM DATES
  ========================================================== */

  const fromDate =
    form.watch("fromDate");

  const toDate =
    form.watch("toDate");

  /* ==========================================================
     ACTIVE AGENT
  ========================================================== */

  const activeAgent =
    selectedAgent ||
    reduxSelectedAgent;

  /* ==========================================================
     WHEN NEW TREE LOADS
     
     Automatically select root.
  ========================================================== */

  useEffect(() => {
    if (!treeData) {
      setLocalSelectedAgent(null);
      return;
    }

    setLocalSelectedAgent(
      treeData,
    );

    dispatch(
      setSelectedAgent(
        treeData,
      ),
    );
  }, [
    treeData,
    dispatch,
  ]);

  /*
   * Capture the detailed response only when it belongs to the root/main
   * person. This prevents clicking a child agent from replacing the
   * main-person New/Renewal data used by the report preview.
   */
  useEffect(() => {
    if (!treeData) {
      setMainPersonBusinessData(null);
      return;
    }

    const rootCode =
      treeData?.agent_code ??
      treeData?.Agent_Code ??
      treeData?.code ??
      null;

    const detailsCode =
      selectedAgentBusiness?.agent_code ??
      selectedAgentBusiness?.Agent_Code ??
      selectedAgentBusiness?.selected_agent?.agent_code ??
      selectedAgentBusiness?.selected_agent?.Agent_Code ??
      null;

    if (
      selectedAgentBusiness &&
      rootCode &&
      detailsCode &&
      String(rootCode) === String(detailsCode)
    ) {
      setMainPersonBusinessData(selectedAgentBusiness);
    }
  }, [
    treeData,
    selectedAgentBusiness,
  ]);

  /* ==========================================================
     CLEANUP
  ========================================================== */

  useEffect(() => {
    return () => {
      dispatch(
        clearTeamBusinessData(),
      );
    };
  }, [dispatch]);

  /* ==========================================================
     SELECT AGENT
     
     This only changes the selected tree node.
  ========================================================== */

  const handleSelectedAgent = (
    agent: any,
  ) => {
    if (!agent) {
      return;
    }

    setLocalSelectedAgent(
      agent,
    );

    dispatch(
      setSelectedAgent(
        agent,
      ),
    );
  };

  /* ==========================================================
     LOAD SELECTED AGENT BUSINESS
     
     IMPORTANT:
     Do NOT format dates here.

     The hook already gets:
       agent

     and internally reads:
       form.fromDate
       form.toDate

     This keeps API/date logic in one place.
  ========================================================== */

  const handleLoadAgentBusiness = async (
    agent: any,
  ) => {
    if (
      !agent?.agent_code
    ) {
      return;
    }

    /*
     * Update selected agent immediately.
     */
    handleSelectedAgent(
      agent,
    );

    /*
     * Hook handles:
     *
     * agent_code
     * from_date
     * to_date
     * API request
     * loading
     * error
     */
    await loadAgentBusiness(
      agent,
    );
  };

  /* ==========================================================
     SUMMARY
  ========================================================== */

  const totalSummary =
    selectedAgentBusiness
      ?.total_summary ?? {};

  const totalBusiness =
    totalSummary
      ?.Total_Business ??
    activeAgent
      ?.grand_total ??
    0;

  const teamBusiness =
    totalSummary
      ?.Total_Team_Business ??
    activeAgent
      ?.team_business ??
    0;

  const selfBusiness =
    totalSummary
      ?.Self_Business ??
    activeAgent
      ?.self_business ??
    0;

  const totalCommission =
    totalSummary
      ?.Total_Commission ??
    activeAgent
      ?.total_commission ??
    0;

  /* ==========================================================
     DATE DISPLAY
  ========================================================== */

  const displayFromDate =
    formatDate(
      selectedAgentBusiness
        ?.from_date ??
      fromDate,
    );

  const displayToDate =
    formatDate(
      selectedAgentBusiness
        ?.to_date ??
      toDate,
    );

  /* ==========================================================
     REPORT AVAILABLE
  ========================================================== */

  const hasReport =
    Boolean(treeData);

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <div
      className="
        flex
        min-h-full
        w-full
        flex-col
        rounded-xl
        bg-slate-50
      "
    >
      <div
        className="
          relative
          flex
          w-full
          flex-col
          rounded-xl
          border
          border-slate-200
          bg-white
        "
      >
        {/* ====================================================
            HEADER
        ==================================================== */}

        <PageHeader
          title="Team Business"
          description="Team hierarchy, business performance and commission"
          action={
            hasReport ? (
              <>
                {activeAgent && (
                  <div
                    className="
                      hidden
                      rounded-lg
                      border
                      border-blue-100
                      bg-blue-50
                      px-3
                      py-1.5
                      md:block
                    "
                  >
                    <p
                      className="
                        text-[9px]
                        font-semibold
                        uppercase
                        tracking-wider
                        text-blue-500
                      "
                    >
                      Selected Agent
                    </p>

                    <p
                      className="
                        font-mono
                        text-[11px]
                        font-bold
                        text-blue-700
                      "
                    >
                      {activeAgent.agent_code}
                    </p>
                  </div>
                )}

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPreviewOpen(true)}
                  disabled={!hasReport || loading}
                  className="
                    h-9
                    gap-2
                    border-slate-300
                    bg-white
                    px-3
                    text-xs
                    font-semibold
                    text-slate-700
                    hover:bg-slate-50
                  "
                >
                  <Printer className="h-3.5 w-3.5" />

                  <span className="hidden sm:inline">
                    Print Report
                  </span>
                </Button>
              </>
            ) : undefined
          }
        />

        {/* ====================================================
            INITIAL PAGE LOADER
        ==================================================== */}

        {loading && (
          <div
            className="
              absolute
              inset-0
              z-50
              flex
              items-center
              justify-center
              bg-white/75
              backdrop-blur-sm
            "
          >
            <div
              className="
                flex
                flex-col
                items-center
                gap-3
                rounded-xl
                border
                border-slate-200
                bg-white
                px-7
                py-6
                shadow-xl
              "
            >
              <Loader2
                className="
                  h-7
                  w-7
                  animate-spin
                  text-blue-600
                "
              />

              <div className="text-center">
                <p
                  className="
                    text-sm
                    font-semibold
                    text-slate-700
                  "
                >
                  Loading Team Business
                </p>

                <p
                  className="
                    mt-0.5
                    text-[11px]
                    text-slate-400
                  "
                >
                  Fetching team hierarchy...
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================
            CONTENT
            - No outer/page scrollbar
            - Header/filter/overview stay fixed
            - Only tree/details panels scroll
        ==================================================== */}

        <div className="w-full">
          <div
            className="
              mx-auto
              flex
              w-full
              max-w-[1800px]
              flex-col
              gap-4
              px-3
              pt-3
              pb-0
              sm:px-4
              sm:pt-4
              sm:pb-0
              lg:px-5
              lg:pt-5
              lg:pb-0
            "
          >
            {/* ==================================================
                FILTER
            ================================================== */}

            <section className="min-h-0">
              <TeamBusinessForm
                form={form}
                onSubmit={onSubmit}
                loading={loading}
                onAgentSelect={onAgentSelect}
              />
            </section>

            {/* ==================================================
                OVERVIEW
            ================================================== */}

            {hasReport ? (
              <section className="min-h-0">
                <div
                  className="
                    flex
                    flex-col
                    gap-1
                    sm:flex-row
                    sm:items-end
                    sm:justify-between
                  "
                >
                  <div>
                    <h2 className="text-sm font-bold text-slate-800">
                      Business Overview
                    </h2>

                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Current reporting period
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                    <CalendarDays className="h-3.5 w-3.5" />

                    <span>
                      {displayFromDate}
                      {" – "}
                      {displayToDate}
                    </span>
                  </div>
                </div>

                <div
                  className="
                    mt-3
                    grid
                    grid-cols-1
                    gap-3
                    sm:grid-cols-2
                    xl:grid-cols-4
                  "
                >
                  <OverviewCard
                    label="Self Business"
                    value={formatCurrency(selfBusiness)}
                    icon={<Users className="h-4 w-4" />}
                    accent="blue"
                  />

                  <OverviewCard
                    label="Team Business"
                    value={formatCurrency(teamBusiness)}
                    icon={<Users className="h-4 w-4" />}
                    accent="indigo"
                  />

                  <OverviewCard
                    label="Total Business"
                    value={formatCurrency(totalBusiness)}
                    icon={<BriefcaseBusiness className="h-4 w-4" />}
                    accent="emerald"
                  />

                  <OverviewCard
                    label="Total Commission"
                    value={formatCurrency(totalCommission)}
                    icon={<FileDown className="h-4 w-4" />}
                    accent="amber"
                  />
                </div>
              </section>
            ) : (
              /* keep grid row occupied before report exists */
              <div className="hidden" aria-hidden="true" />
            )}

            {/* ==================================================
                WORKSPACE
                This is the only area with internal scrolling.
            ================================================== */}

            {hasReport ? (
              <section className="min-w-0">
                <div
                  className="
                    mb-3
                    flex
                    shrink-0
                    flex-col
                    gap-2
                    sm:flex-row
                    sm:items-center
                    sm:justify-between
                  "
                >
                  <div className="flex min-w-0 w-full items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-slate-800">
                        Team Workspace
                      </h2>

                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Select an agent to view detailed business information
                      </p>
                    </div>

                    {activeAgent && (
                      <div
                        className="
                          hidden
                          shrink-0
                          items-center
                          gap-2
                          rounded-lg
                          border
                          border-slate-200
                          bg-white
                          px-3
                          py-1.5
                          sm:flex
                        "
                      >
                        <span className="text-[10px] font-medium text-slate-400">
                          Selected Agent Details
                        </span>

                        <span className="h-4 w-px bg-slate-200" />

                        <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-700 ring-1 ring-blue-100">
                          {activeAgent.agent_code}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* ==================================================
                    RESPONSIVE WORKSPACE
                    - Below XL: normal top-to-bottom cards, full content height
                    - XL+: original side-by-side cards with independent scrolling
                ================================================== */}

                <div
                  ref={workspaceRef}
                  className="
                    relative
                    grid
                    min-w-0
                    grid-cols-1
                    gap-3
                    overflow-visible
                    xl:h-[clamp(540px,calc(100dvh-420px),780px)]
                    xl:min-h-[540px]
                    xl:max-h-[780px]
                    xl:overflow-hidden
                  "
                  style={{
                    gridTemplateColumns: isDesktopWorkspace
                      ? `${treePanelWidth}px minmax(0, 1fr)`
                      : undefined,
                  }}
                >
                  {/* TREE SIDE */}
                  <div
                    className="
                      min-w-0
                      overflow-hidden
                      rounded-xl
                      border
                      border-slate-200
                      bg-white
                      shadow-sm
                      xl:min-h-0
                    "
                  >
                    <div
                      className="
                        h-auto
                        min-h-0
                        overflow-visible
                        xl:h-full
                        xl:overflow-y-auto
                        xl:overscroll-auto
                        xl:[scrollbar-gutter:stable]
                      "
                    >
                      <div className="pb-2">
                        <TeamBusinessTree
                          teamBusinessData={treeData}
                          selectedAgent={activeAgent}
                          setSelectedAgent={handleSelectedAgent}
                          fromDate={displayFromDate}
                          toDate={displayToDate}
                          loadAgentBusiness={handleLoadAgentBusiness}
                          detailsLoading={detailsLoading}
                        />
                      </div>
                    </div>
                  </div>

                  {/* RESIZE HANDLE */}
                  <button
                    type="button"
                    aria-label="Resize team hierarchy and details panels"
                    onPointerDown={startWorkspaceResize}
                    className="
                      pointer-events-none
                      absolute
                      hidden
                      xl:pointer-events-auto
                      xl:flex
                      xl:items-center
                      xl:justify-center
                      xl:cursor-col-resize
                    "
                    style={{
                      left: `${treePanelWidth - 8}px`,
                      top: 0,
                      bottom: 0,
                      width: 16,
                      zIndex: 10,
                    }}
                  >
                    <span
                      className={`flex h-12 w-1 rounded-full transition-colors ${
                        isResizingWorkspace
                          ? "bg-blue-500"
                          : "bg-slate-200 hover:bg-blue-400"
                      }`}
                    />
                  </button>

                  {/* DETAILS SIDE */}
                  <div
                    className="
                      min-w-0
                      overflow-hidden
                      rounded-xl
                      border
                      border-slate-200
                      bg-white
                      shadow-sm
                      xl:min-h-0
                    "
                  >
                    <div
                      className="
                        h-auto
                        min-h-0
                        overflow-visible
                        xl:h-full
                        xl:overflow-y-auto
                        xl:overscroll-auto
                        xl:[scrollbar-gutter:stable]
                      "
                    >
                      <div className="pb-2">
                        <TeamBusinessDetails
                          selectedAgent={activeAgent}
                          teamBusinessData={selectedAgentBusiness}
                          mainPersonBusinessData={mainPersonBusinessData}
                          detailsLoading={detailsLoading}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            ) : (
              /* ==================================================
                 EMPTY STATE
              ================================================== */

              <section
                className="
                  flex
                  min-h-0
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-dashed
                  border-slate-300
                  bg-slate-50
                  px-5
                  py-12
                "
              >
                <div className="max-w-sm text-center">
                  <div
                    className="
                      mx-auto
                      flex
                      h-14
                      w-14
                      items-center
                      justify-center
                      rounded-xl
                      bg-white
                      text-slate-300
                      shadow-sm
                      ring-1
                      ring-slate-200
                    "
                  >
                    <FolderTree className="h-7 w-7" />
                  </div>

                  <h3 className="mt-4 text-sm font-bold text-slate-700">
                    No Team Business Report
                  </h3>

                  <p className="mt-1.5 text-xs leading-5 text-slate-400">
                    Select an agent, choose the reporting period, and click
                    <span className="font-semibold text-slate-500">
                      {" "}View
                    </span>
                    {" "}to load the team hierarchy.
                  </p>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================
          PRINT / PDF PREVIEW
      ======================================================== */}

      {hasReport && (
        <PreviewReport
          openDialog={
            previewOpen
          }
          setOpenDialog={
            setPreviewOpen
          }
          data={treeData}
          fromDate={
            displayFromDate
          }
          toDate={
            displayToDate
          }
          mainPersonBusinessData={
            mainPersonBusinessData
          }
        />
      )}
    </div>
  );
};

export default TeamBusinessComponent;