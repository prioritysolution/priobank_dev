

"use client";

import React, {
  useState,
  useEffect,
  useCallback,
} from "react";

import {
  User,
  Plus,
  Minus,
  Search,
  ChevronDown,
  ChevronRight,
  Users,
  Wallet,
  X,
  Network,
  Loader2,
  CheckCircle2,
} from "lucide-react";

/* ============================================================
   TYPES
============================================================ */

interface TeamBusinessTreeProps {
  teamBusinessData: any;
  selectedAgent: any;
  setSelectedAgent: (agent: any) => void;

  fromDate: string;
  toDate: string;

  /**
   * Parent handles the API request.
   *
   * IMPORTANT:
   * Tree passes the selected agent object.
   * Parent/hook extracts agent_code.
   */
  loadAgentBusiness: (agent: any) => Promise<void> | void;

  detailsLoading?: boolean;
}

/* ============================================================
   FORMATTERS
============================================================ */

const formatAmount = (
  amount: string | number | undefined | null,
) => {
  if (
    amount === undefined ||
    amount === null ||
    amount === ""
  ) {
    return "₹0";
  }

  const num =
    typeof amount === "string"
      ? Number(amount)
      : amount;

  if (!Number.isFinite(num)) {
    return "₹0";
  }

  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
};

/* ============================================================
   TREE THEME
============================================================ */

const DEPTH_THEMES = [
  {
    accent: "#2563EB",
    light: "#EFF6FF",
    mid: "#BFDBFE",
    dark: "#1D4ED8",
    gradient: "from-blue-500 to-blue-600",
    connector: "#93C5FD",
  },
  {
    accent: "#059669",
    light: "#ECFDF5",
    mid: "#A7F3D0",
    dark: "#047857",
    gradient: "from-emerald-500 to-teal-500",
    connector: "#6EE7B7",
  },
  {
    accent: "#D97706",
    light: "#FFFBEB",
    mid: "#FDE68A",
    dark: "#B45309",
    gradient: "from-amber-400 to-orange-500",
    connector: "#FCD34D",
  },
  {
    accent: "#7C3AED",
    light: "#F5F3FF",
    mid: "#DDD6FE",
    dark: "#6D28D9",
    gradient: "from-violet-500 to-purple-600",
    connector: "#C4B5FD",
  },
  {
    accent: "#DB2777",
    light: "#FDF2F8",
    mid: "#FBCFE8",
    dark: "#BE185D",
    gradient: "from-pink-500 to-rose-500",
    connector: "#F9A8D4",
  },
];

const getTheme = (depth: number) =>
  DEPTH_THEMES[
    Math.min(
      depth,
      DEPTH_THEMES.length - 1,
    )
  ];

/* ============================================================
   FILTER TREE
============================================================ */

const filterTree = (
  node: any,
  query: string,
): any => {
  if (!node) {
    return null;
  }

  if (!query.trim()) {
    return node;
  }

  const q = query
    .toLowerCase()
    .trim();

  const selfMatch =
    node?.name
      ?.toLowerCase()
      .includes(q) ||
    node?.agent_code
      ?.toLowerCase()
      .includes(q);

  const filteredChildren = (
    node?.children ?? []
  )
    .map((child: any) =>
      filterTree(child, query),
    )
    .filter(Boolean);

  if (
    selfMatch ||
    filteredChildren.length > 0
  ) {
    return {
      ...node,
      children: filteredChildren,
    };
  }

  return null;
};

/* ============================================================
   COLLECT IDS
============================================================ */

const collectAllIds = (
  node: any,
  acc: Set<number> = new Set(),
) => {
  if (!node) {
    return acc;
  }

  if (node?.children?.length) {
    acc.add(node.assoc_id);

    node.children.forEach(
      (child: any) =>
        collectAllIds(child, acc),
    );
  }

  return acc;
};

/* ============================================================
   COUNT AGENTS
============================================================ */

const countAgents = (
  node: any,
): number => {
  if (!node) {
    return 0;
  }

  return (
    1 +
    (node.children ?? []).reduce(
      (
        total: number,
        child: any,
      ) =>
        total +
        countAgents(child),
      0,
    )
  );
};

/* ============================================================
   TREE NODE PROPS
============================================================ */

interface TreeNodeProps {
  node: any;
  depth: number;

  expandedNodes: Set<number>;
  toggleNode: (id: number) => void;

  selectedAgent: any;
  setSelectedAgent: (
    agent: any,
  ) => void;

  loadAgentBusiness: (
    agent: any,
  ) => Promise<void> | void;

  isLast: boolean;

  detailsLoading?: boolean;
}

/* ============================================================
   TREE NODE
============================================================ */

const TreeNode = ({
  node,
  depth,
  expandedNodes,
  toggleNode,
  selectedAgent,
  setSelectedAgent,
  loadAgentBusiness,
  isLast,
  detailsLoading,
}: TreeNodeProps) => {
  const theme = getTheme(depth);

  const isExpanded =
    expandedNodes.has(
      node?.assoc_id,
    );

  const hasChildren =
    Array.isArray(node?.children) &&
    node.children.length > 0;

  const isSelected =
    selectedAgent?.assoc_id ===
    node?.assoc_id;

  const selfBusiness =
    Number(node?.self_business) || 0;

  const teamBusiness =
    Number(node?.team_business) || 0;

  const total =
    node?.grand_total !== undefined
      ? Number(node.grand_total) || 0
      : selfBusiness + teamBusiness;

  /* ==========================================================
     SELECT AGENT
  ========================================================== */

  const handleSelect = async (
    event?: React.MouseEvent,
  ) => {
    event?.stopPropagation();

    if (!node?.agent_code) {
      return;
    }

    /*
     * Update UI immediately.
     */
    setSelectedAgent(node);

    /*
     * IMPORTANT:
     * Pass the NODE to the parent.
     *
     * Parent extracts:
     * node.agent_code
     */
    await loadAgentBusiness(node);
  };

  return (
    <div className="relative flex flex-col">
      {/* ======================================================
          CONNECTOR
      ====================================================== */}

      {depth > 0 && (
        <div
          className="
            absolute
            -left-5
            top-7
            h-px
            w-5
          "
          style={{
            background:
              theme.connector,
          }}
        />
      )}

      {/* ======================================================
          AGENT CARD
      ====================================================== */}

      <div
        onClick={handleSelect}
        style={
          isSelected
            ? {
                borderColor:
                  theme.accent,
                boxShadow: `0 0 0 2px ${theme.accent}22, 0 4px 18px ${theme.accent}18`,
                background:
                  theme.light,
              }
            : undefined
        }
        className={`
          group
          relative
          w-full
          max-w-none
          cursor-pointer
          rounded-xl
          border
          transition-all
          duration-200
          ${
            isSelected
              ? "border-current"
              : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-md"
          }
        `}
      >
        {/* Depth Accent */}

        <div
          className={`
            absolute
            bottom-3
            left-0
            top-3
            w-[3px]
            rounded-full
            bg-gradient-to-b
            ${theme.gradient}
          `}
        />

        <div className="py-2.5 pl-3.5 pr-3">
          {/* ==================================================
              TOP ROW
          ================================================== */}

          <div className="flex items-start gap-3">
            {/* Avatar */}

            <div
              className={`
                relative
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-gradient-to-br
                ${theme.gradient}
                shadow-sm
              `}
            >
              <User className="h-4 w-4 text-white" />

              <span
                className="
                  absolute
                  -right-1.5
                  -top-1.5
                  rounded-full
                  px-1
                  py-0.5
                  text-[8px]
                  font-black
                  leading-none
                  text-white
                "
                style={{
                  background:
                    theme.dark,
                }}
              >
                {depth === 0
                  ? "★"
                  : `L${depth}`}
              </span>
            </div>

            {/* Name */}

            <div className="min-w-0 flex-1">
              <p
                className="
                  truncate
                  text-[13px]
                  font-bold
                  leading-tight
                  text-slate-800
                "
              >
                {node?.name ||
                  "Unknown Agent"}
              </p>

              <p
                className="
                  mt-0.5
                  truncate
                  font-mono
                  text-[11px]
                  text-slate-400
                "
              >
                {node?.agent_code ||
                  "—"}

                {node?.rank && (
                  <span className="ml-2 font-sans text-slate-500">
                    · {node.rank}
                  </span>
                )}
              </p>
            </div>

            {/* Self Business */}

            <div className="shrink-0 text-right">
              <p
                className="
                  font-mono
                  text-[13px]
                  font-black
                "
                style={{
                  color:
                    theme.accent,
                }}
              >
                {formatAmount(
                  selfBusiness,
                )}
              </p>

              <p
                className="
                  mt-0.5
                  text-[9px]
                  uppercase
                  tracking-widest
                  text-slate-400
                "
              >
                Self
              </p>
            </div>
          </div>

          {/* ==================================================
              STATS
          ================================================== */}

          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {/* Team */}

            <div
              className="
                flex
                items-center
                gap-2
                rounded-lg
                px-3
                py-2
              "
              style={{
                background:
                  theme.light,
              }}
            >
              <Users
                className="h-3.5 w-3.5 shrink-0"
                style={{
                  color:
                    theme.accent,
                }}
              />

              <div className="min-w-0">
                <p
                  className="
                    text-[9px]
                    uppercase
                    tracking-wider
                    leading-none
                    text-slate-400
                  "
                >
                  Team
                </p>

                <p
                  className="
                    mt-0.5
                    truncate
                    font-mono
                    text-[12px]
                    font-bold
                  "
                  style={{
                    color:
                      theme.dark,
                  }}
                >
                  {formatAmount(
                    teamBusiness,
                  )}
                </p>
              </div>
            </div>

            {/* Total */}

            <div
              className="
                flex
                items-center
                gap-2
                rounded-lg
                px-3
                py-2
              "
              style={{
                background:
                  theme.light,
              }}
            >
              <Wallet
                className="h-3.5 w-3.5 shrink-0"
                style={{
                  color:
                    theme.accent,
                }}
              />

              <div className="min-w-0">
                <p
                  className="
                    text-[9px]
                    uppercase
                    tracking-wider
                    leading-none
                    text-slate-400
                  "
                >
                  Total
                </p>

                <p
                  className="
                    mt-0.5
                    truncate
                    font-mono
                    text-[12px]
                    font-bold
                    text-slate-800
                  "
                >
                  {formatAmount(total)}
                </p>
              </div>
            </div>
          </div>

          {/* ==================================================
              MEMBER COUNT
          ================================================== */}

          <div
            className="
              mt-2
              flex
              items-center
              justify-between
              text-[10px]
              text-slate-400
            "
          >
            <span>
              Direct members:{" "}
              <strong className="text-slate-600">
                {node?.direct_member_count ??
                  0}
              </strong>
            </span>

            <span>
              Team members:{" "}
              <strong className="text-slate-600">
                {node?.team_member_count ??
                  0}
              </strong>
            </span>
          </div>

          {/* ==================================================
              SELECTED STATUS
          ================================================== */}

          {isSelected && (
            <div
              className="
                mt-3
                flex
                items-center
                justify-between
                rounded-lg
                border
                border-blue-100
                bg-white/80
                px-2.5
                py-1.5
              "
            >
              <div className="flex items-center gap-1.5">
                {detailsLoading ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin text-blue-600" />

                    <span
                      className="
                        text-[10px]
                        font-semibold
                        text-blue-600
                      "
                    >
                      Loading business details...
                    </span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3 w-3 text-emerald-600" />

                    <span
                      className="
                        text-[10px]
                        font-semibold
                        text-emerald-600
                      "
                    >
                      Agent selected
                    </span>
                  </>
                )}
              </div>

              <span className="text-[9px] text-slate-400">
                Click another agent
              </span>
            </div>
          )}
        </div>

        {/* ======================================================
            EXPAND / COLLAPSE
        ====================================================== */}

        {hasChildren && (
          <button
            type="button"
            aria-label={
              isExpanded
                ? "Collapse agent"
                : "Expand agent"
            }
            onClick={(event) => {
              event.stopPropagation();

              toggleNode(
                node.assoc_id,
              );
            }}
            className="
              absolute
              -left-3.5
              top-6
              z-10
              flex
              h-7
              w-7
              items-center
              justify-center
              rounded-full
              border-2
              bg-white
              shadow-sm
              transition-all
              hover:scale-110
              active:scale-95
            "
            style={{
              borderColor:
                theme.connector,
            }}
          >
            {isExpanded ? (
              <Minus
                className="h-3 w-3"
                style={{
                  color:
                    theme.accent,
                }}
              />
            ) : (
              <Plus
                className="h-3 w-3"
                style={{
                  color:
                    theme.accent,
                }}
              />
            )}
          </button>
        )}
      </div>

      {/* ======================================================
          CHILDREN
      ====================================================== */}

      {hasChildren &&
        isExpanded && (
          <div
            className="
              relative
              mt-3
              flex
              flex-col
              gap-3
              pl-9
            "
          >
            <div
              className="
                absolute
                left-[10px]
                top-0
                w-[2px]
                rounded-full
              "
              style={{
                background:
                  `linear-gradient(to bottom, ${theme.connector}, transparent)`,
                height: isLast
                  ? "calc(100% - 28px)"
                  : "100%",
              }}
            />

            {node.children.map(
              (
                child: any,
                index: number,
              ) => (
                <TreeNode
                  key={
                    child.assoc_id ??
                    child.agent_code ??
                    index
                  }
                  node={child}
                  depth={
                    depth + 1
                  }
                  expandedNodes={
                    expandedNodes
                  }
                  toggleNode={
                    toggleNode
                  }
                  selectedAgent={
                    selectedAgent
                  }
                  setSelectedAgent={
                    setSelectedAgent
                  }
                  loadAgentBusiness={
                    loadAgentBusiness
                  }
                  isLast={
                    index ===
                    node.children
                      .length -
                      1
                  }
                  detailsLoading={
                    detailsLoading
                  }
                />
              ),
            )}
          </div>
        )}
    </div>
  );
};

/* ============================================================
   MAIN TREE COMPONENT
============================================================ */

export default function TeamBusinessTree({
  teamBusinessData,
  selectedAgent,
  setSelectedAgent,
  fromDate,
  toDate,
  loadAgentBusiness,
  detailsLoading = false,
}: TeamBusinessTreeProps) {
  const [
    expandedNodes,
    setExpandedNodes,
  ] = useState<Set<number>>(
    new Set(),
  );

  const [
    searchQuery,
    setSearchQuery,
  ] = useState("");

  /* ==========================================================
     INITIAL ROOT EXPANSION
  ========================================================== */

  useEffect(() => {
    if (teamBusinessData) {
      setExpandedNodes(
        new Set([
          teamBusinessData.assoc_id,
        ]),
      );

      setSearchQuery("");
    } else {
      setExpandedNodes(
        new Set(),
      );
    }
  }, [teamBusinessData]);

  /* ==========================================================
     SEARCH AUTO EXPAND
  ========================================================== */

  useEffect(() => {
    if (
      !searchQuery.trim() ||
      !teamBusinessData
    ) {
      return;
    }

    const q =
      searchQuery
        .toLowerCase()
        .trim();

    const idsToExpand =
      new Set<number>();

    const scan = (
      node: any,
    ): boolean => {
      if (!node) {
        return false;
      }

      const self =
        node?.name
          ?.toLowerCase()
          .includes(q) ||
        node?.agent_code
          ?.toLowerCase()
          .includes(q);

      let childMatch = false;

      node?.children?.forEach(
        (child: any) => {
          if (scan(child)) {
            childMatch = true;
          }
        },
      );

      if (
        (self ||
          childMatch) &&
        node?.children?.length
      ) {
        idsToExpand.add(
          node.assoc_id,
        );
      }

      return (
        self ||
        childMatch
      );
    };

    scan(teamBusinessData);

    setExpandedNodes(
      idsToExpand,
    );
  }, [
    searchQuery,
    teamBusinessData,
  ]);

  /* ==========================================================
     TOGGLE NODE
  ========================================================== */

  const toggleNode =
    useCallback(
      (id: number) => {
        setExpandedNodes(
          (previous) => {
            const next =
              new Set(previous);

            if (next.has(id)) {
              next.delete(id);
            } else {
              next.add(id);
            }

            return next;
          },
        );
      },
      [],
    );

  /* ==========================================================
     EXPAND ALL
  ========================================================== */

  const expandAll = () => {
    if (!teamBusinessData) {
      return;
    }

    setExpandedNodes(
      collectAllIds(
        teamBusinessData,
      ),
    );
  };

  /* ==========================================================
     COLLAPSE ALL
  ========================================================== */

  const collapseAll = () => {
    if (!teamBusinessData) {
      return;
    }

    setExpandedNodes(
      new Set([
        teamBusinessData.assoc_id,
      ]),
    );
  };

  /* ==========================================================
     FILTER
  ========================================================== */

  const filteredTree =
    teamBusinessData
      ? filterTree(
          teamBusinessData,
          searchQuery,
        )
      : null;

  /* ==========================================================
     COUNT
  ========================================================== */

  const totalAgents =
    teamBusinessData
      ? countAgents(
          teamBusinessData,
        )
      : 0;

  const childCount =
    Math.max(
      0,
      totalAgents - 1,
    );

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <div
      className="
        flex
        h-full
        min-h-[520px] xl:min-h-[560px]
        flex-col
        overflow-hidden
        rounded-xl
        border
        border-slate-200
        bg-slate-50/70
      "
    >
      {/* ======================================================
          HEADER
      ====================================================== */}

      <div
        className="
          shrink-0
          border-b
          border-slate-200
          bg-white
          px-3
          py-2.5
        "
      >
        <div
          className="
            flex
            flex-wrap
            items-center
            justify-between
            gap-3
          "
        >
          {/* Title */}

          <div
            className="
              flex
              min-w-0
              items-center
              gap-2.5
            "
          >
            <div
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-lg
                bg-blue-600
                shadow-sm
              "
            >
              <Network className="h-4 w-4 text-white" />
            </div>

            <div className="min-w-0">
              <p
                className="
                  text-sm
                  font-bold
                  leading-tight
                  text-slate-800
                "
              >
                Team Hierarchy
              </p>

              <p
                className="
                  mt-0.5
                  text-[11px]
                  leading-none
                  text-slate-400
                "
              >
                {totalAgents} total{" "}
                {totalAgents === 1
                  ? "agent"
                  : "agents"}
                {" · "}
                {childCount} team{" "}
                {childCount === 1
                  ? "member"
                  : "members"}
              </p>
            </div>
          </div>

          {/* Controls */}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={expandAll}
              disabled={
                !teamBusinessData
              }
              className="
                flex
                items-center
                gap-1.5
                rounded-lg
                border
                border-blue-100
                bg-blue-50
                px-3
                py-1.5
                text-[11px]
                font-bold
                text-blue-700
                transition
                hover:bg-blue-100
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              <ChevronDown className="h-3 w-3" />

              <span className="hidden sm:inline">
                Expand
              </span>
            </button>

            <button
              type="button"
              onClick={collapseAll}
              disabled={
                !teamBusinessData
              }
              className="
                flex
                items-center
                gap-1.5
                rounded-lg
                border
                border-slate-200
                bg-slate-50
                px-3
                py-1.5
                text-[11px]
                font-bold
                text-slate-600
                transition
                hover:bg-slate-100
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              <ChevronRight className="h-3 w-3" />

              <span className="hidden sm:inline">
                Collapse
              </span>
            </button>
          </div>
        </div>

        {/* Search */}

        <div className="relative mt-2">
          <Search
            className="
              pointer-events-none
              absolute
              left-3
              top-1/2
              h-3.5
              w-3.5
              -translate-y-1/2
              text-slate-400
            "
          />

          <input
            type="text"
            value={searchQuery}
            onChange={(event) =>
              setSearchQuery(
                event.target.value,
              )
            }
            placeholder="Search agent name or code..."
            className="
              w-full
              rounded-lg
              border
              border-slate-200
              bg-slate-50
              py-2
              pl-9
              pr-9
              text-xs
              text-slate-700
              outline-none
              transition
              placeholder:text-slate-400
              focus:border-blue-400
              focus:bg-white
              focus:ring-2
              focus:ring-blue-100
            "
          />

          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() =>
                setSearchQuery("")
              }
              className="
                absolute
                right-3
                top-1/2
                flex
                h-5
                w-5
                -translate-y-1/2
                items-center
                justify-center
                rounded-full
                bg-slate-300
                transition
                hover:bg-slate-400
              "
            >
              <X className="h-2.5 w-2.5 text-white" />
            </button>
          )}
        </div>

        {/* Reporting period */}

        <div
          className="
            mt-2
            flex
            flex-wrap
            items-center
            gap-1.5
            text-[10px]
            text-slate-400
          "
        >
          <span className="font-semibold text-slate-500">
            Reporting period:
          </span>

          <span>
            {fromDate || "—"}
          </span>

          <span>→</span>

          <span>
            {toDate || "—"}
          </span>
        </div>
      </div>

      {/* ======================================================
          TREE AREA
      ====================================================== */}

      <div
        className="
          min-h-0
          flex-1
          overflow-auto
          p-3
          sm:p-4
        "
      >
        {filteredTree ? (
          <div className="min-w-[280px] w-max max-w-none pr-4">
            <TreeNode
              node={filteredTree}
              depth={0}
              expandedNodes={
                expandedNodes
              }
              toggleNode={
                toggleNode
              }
              selectedAgent={
                selectedAgent
              }
              setSelectedAgent={
                setSelectedAgent
              }
              loadAgentBusiness={
                loadAgentBusiness
              }
              isLast={true}
              detailsLoading={
                detailsLoading
              }
            />
          </div>
        ) : (
          <div
            className="
              flex
              flex-col
              items-center
              justify-center
              gap-3
              py-16
              text-slate-400
            "
          >
            <div
              className="
                flex
                h-12
                w-12
                items-center
                justify-center
                rounded-xl
                bg-slate-100
              "
            >
              <Search className="h-5 w-5 text-slate-300" />
            </div>

            <p
              className="
                text-sm
                font-medium
              "
            >
              No agents found
            </p>

            <button
              type="button"
              onClick={() =>
                setSearchQuery("")
              }
              className="
                text-xs
                font-medium
                text-blue-600
                hover:underline
              "
            >
              Clear search
            </button>
          </div>
        )}
      </div>

      {/* ======================================================
          SELECTED AGENT FOOTER
      ====================================================== */}

      {selectedAgent && (
        <div
          className="
            shrink-0
            border-t
            border-slate-200
            bg-white
            px-4
            py-3
          "
        >
          <div
            className="
              flex
              items-center
              justify-between
              gap-3
            "
          >
            <div
              className="
                flex
                min-w-0
                items-center
                gap-3
              "
            >
              <div
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  items-center
                  justify-center
                  rounded-lg
                  bg-blue-600
                "
              >
                <User className="h-4 w-4 text-white" />
              </div>

              <div className="min-w-0">
                <p
                  className="
                    truncate
                    text-xs
                    font-bold
                    text-slate-800
                  "
                >
                  {selectedAgent?.name ||
                    "Unknown Agent"}
                </p>

                <p
                  className="
                    truncate
                    font-mono
                    text-[10px]
                    text-slate-400
                  "
                >
                  {selectedAgent?.agent_code ||
                    "—"}

                  {selectedAgent?.rank
                    ? ` · ${selectedAgent.rank}`
                    : ""}
                </p>
              </div>
            </div>

            {detailsLoading ? (
              <div
                className="
                  flex
                  shrink-0
                  items-center
                  gap-1.5
                  rounded-lg
                  bg-blue-50
                  px-2.5
                  py-1.5
                "
              >
                <Loader2
                  className="
                    h-3
                    w-3
                    animate-spin
                    text-blue-600
                  "
                />

                <span
                  className="
                    hidden
                    text-[10px]
                    font-semibold
                    text-blue-600
                    sm:inline
                  "
                >
                  Loading details...
                </span>
              </div>
            ) : (
              <div
                className="
                  flex
                  shrink-0
                  items-center
                  gap-1.5
                  rounded-lg
                  bg-emerald-50
                  px-2.5
                  py-1.5
                "
              >
                <CheckCircle2
                  className="
                    h-3
                    w-3
                    text-emerald-600
                  "
                />

                <span
                  className="
                    hidden
                    text-[10px]
                    font-semibold
                    text-emerald-600
                    sm:inline
                  "
                >
                  Selected
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}