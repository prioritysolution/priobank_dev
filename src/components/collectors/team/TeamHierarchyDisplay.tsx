"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/src/app/redux/configureStore";
import {
  Users,
  User,
  Plus,
  Minus,
  Search,
  ChevronDown,
  ChevronRight,
  Printer,
  Network,
  X,
} from "lucide-react";
import { Button } from "@/src/components/ui/button";
import MembershipReceipt from "./PreviewReport";
import { clearTeamData, TeamNode } from "@/src/container/collectors/team/TeamReducer";

interface Member {
  name: string;
  rank: string;
  assoc_id: number;
  agent_code: string;
}

interface ChildGroup {
  members: Member[];
  sponsor_id: number;
  sponsor_code: string;
  sponsor_name: string;
  sponsor_rank: string;
}

const DEPTH_THEMES = [
  {
    accent: "#3B82F6",
    light: "#EFF6FF",
    mid: "#BFDBFE",
    dark: "#1D4ED8",
    label: "Root",
    gradient: "from-blue-500 to-blue-600",
    ring: "ring-blue-400",
    dot: "bg-blue-500",
    connector: "#93C5FD",
  },
  {
    accent: "#10B981",
    light: "#ECFDF5",
    mid: "#A7F3D0",
    dark: "#047857",
    label: "L1",
    gradient: "from-emerald-500 to-teal-500",
    ring: "ring-emerald-400",
    dot: "bg-emerald-500",
    connector: "#6EE7B7",
  },
  {
    accent: "#F59E0B",
    light: "#FFFBEB",
    mid: "#FDE68A",
    dark: "#B45309",
    label: "L2",
    gradient: "from-amber-400 to-orange-500",
    ring: "ring-amber-400",
    dot: "bg-amber-500",
    connector: "#FCD34D",
  },
  {
    accent: "#8B5CF6",
    light: "#F5F3FF",
    mid: "#DDD6FE",
    dark: "#6D28D9",
    label: "L3",
    gradient: "from-violet-500 to-purple-600",
    ring: "ring-violet-400",
    dot: "bg-violet-500",
    connector: "#C4B5FD",
  },
  {
    accent: "#EC4899",
    light: "#FDF2F8",
    mid: "#FBCFE8",
    dark: "#BE185D",
    label: "L4",
    gradient: "from-pink-500 to-rose-500",
    ring: "ring-pink-400",
    dot: "bg-pink-500",
    connector: "#F9A8D4",
  },
];

const getTheme = (depth: number) =>
  DEPTH_THEMES[Math.min(depth, DEPTH_THEMES.length - 1)];

const filterTree = (node: any, query: string): any => {
  if (!query.trim()) return node;
  const q = query.toLowerCase();
  const self =
    node.name?.toLowerCase().includes(q) ||
    node.agent_code?.toLowerCase().includes(q);
  const filteredChildren = (node.children ?? [])
    .map((c: any) => filterTree(c, query))
    .filter(Boolean);
  return self || filteredChildren.length > 0
    ? { ...node, children: filteredChildren }
    : null;
};

const collectAllIds = (node: any, acc: Set<number> = new Set()) => {
  if (node.children?.length) {
    acc.add(node.assoc_id);
    node.children.forEach((c: any) => collectAllIds(c, acc));
  }
  return acc;
};

// ── Individual Tree Node ──────────────────────────────────────────────────────
const TreeNode = ({
  node,
  depth,
  expandedNodes,
  toggleNode,
  selectedAgent,
  setSelectedAgent,
  isLast,
}: {
  node: any;
  depth: number;
  expandedNodes: Set<number>;
  toggleNode: (id: number) => void;
  selectedAgent: any;
  setSelectedAgent: (a: any) => void;
  isLast: boolean;
}) => {
  const theme = getTheme(depth);
  const isExpanded = expandedNodes.has(node.assoc_id);
  const hasChildren = node.children?.length > 0;
  const isSelected = selectedAgent?.assoc_id === node.assoc_id;

  return (
    <div className="relative flex flex-col">
      {/* Connector lines */}
      {depth > 0 && (
        <>
          {/* Horizontal arm */}
          <div
            className="absolute top-[28px] left-[-20px] w-[20px] h-[2px]"
            style={{ background: theme.connector }}
          />
        </>
      )}

      {/* Card */}
      <div
        onClick={() => setSelectedAgent(node)}
        style={
          isSelected
            ? {
                borderColor: theme.accent,
                boxShadow: `0 0 0 2px ${theme.accent}33, 0 4px 20px ${theme.accent}22`,
                background: theme.light,
              }
            : {}
        }
        className={`
          group relative cursor-pointer rounded-2xl border transition-all duration-200
          ${
            isSelected
              ? "border-current"
              : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-md"
          }
        `}
      >
        {/* Depth accent strip */}
        <div
          className={`absolute left-0 top-3 bottom-3 w-[3px] rounded-full bg-gradient-to-b ${theme.gradient}`}
        />

        <div className="pl-4 pr-3 pt-3 pb-3">
          {/* Top row */}
          <div className="flex items-start gap-3">
            {/* Avatar */}
            <div
              className={`relative flex-shrink-0 h-9 w-9 rounded-xl flex items-center justify-center bg-gradient-to-br ${theme.gradient} shadow-sm`}
            >
              <User className="h-4 w-4 text-white" />
              {/* Depth badge */}
              <span
                className="absolute -top-1.5 -right-1.5 text-[8px] font-black px-1 py-0.5 rounded-full text-white leading-none"
                style={{ background: theme.dark }}
              >
                {depth === 0 ? "★" : `L${depth}`}
              </span>
            </div>

            {/* Name + code */}
            <div className="flex-1 min-w-0">
              <p className="font-bold text-slate-800 text-[13px] leading-tight truncate">
                {node.name}
              </p>
              <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                {node.agent_code}
                {node.rank && (
                  <span className="ml-2 text-slate-500 font-sans not-italic">
                    · {node.rank}
                  </span>
                )}
              </p>
            </div>

            {/* Direct Member count pill */}
            <div className="flex-shrink-0 text-right">
              <p
                className="text-[13px] font-black font-mono"
                style={{ color: theme.accent }}
              >
                {node.direct_member_count}
              </p>
              <p className="text-[9px] uppercase tracking-widest text-slate-400 mt-0.5">
                Direct
              </p>
            </div>
          </div>

          {/* Stats bar */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div
              className="rounded-xl px-3 py-2 flex items-center gap-2"
              style={{ background: theme.light }}
            >
              <Users
                className="h-3.5 w-3.5 flex-shrink-0"
                style={{ color: theme.accent }}
              />
              <div className="min-w-0">
                <p className="text-[9px] text-slate-400 uppercase tracking-wider leading-none">
                  Direct Members
                </p>
                <p
                  className="text-[12px] font-bold font-mono mt-0.5 truncate"
                  style={{ color: theme.dark }}
                >
                  {node.direct_member_count}
                </p>
              </div>
            </div>
            <div
              className="rounded-xl px-3 py-2 flex items-center gap-2"
              style={{ background: theme.light }}
            >
              <Network
                className="h-3.5 w-3.5 flex-shrink-0"
                style={{ color: theme.accent }}
              />
              <div className="min-w-0">
                <p className="text-[9px] text-slate-400 uppercase tracking-wider leading-none">
                  Total Downline
                </p>
                <p className="text-[12px] font-bold font-mono mt-0.5 truncate text-slate-800">
                  {node.team_member_count}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Expand / collapse button */}
        {hasChildren && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleNode(node.assoc_id);
            }}
            className={`
              absolute left-[-14px] top-6 h-7 w-7 rounded-full border-2 bg-white
              flex items-center justify-center shadow-sm transition-all duration-150
              hover:scale-110 active:scale-95 z-10
            `}
            style={{ borderColor: theme.connector }}
          >
            {isExpanded ? (
              <Minus className="h-3 w-3" style={{ color: theme.accent }} />
            ) : (
              <Plus className="h-3 w-3" style={{ color: theme.accent }} />
            )}
          </button>
        )}
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div className="relative pl-9 mt-3 flex flex-col gap-3">
          {/* Vertical connector line */}
          <div
            className="absolute left-[10px] top-0 w-[2px] rounded-full"
            style={{
              background: `linear-gradient(to bottom, ${theme.connector}, transparent)`,
              height: isLast ? "calc(100% - 28px)" : "100%",
              bottom: isLast ? "28px" : "0",
            }}
          />
          {node.children.map((child: any, idx: number) => (
            <TreeNode
              key={child.assoc_id}
              node={child}
              depth={depth + 1}
              expandedNodes={expandedNodes}
              toggleNode={toggleNode}
              selectedAgent={selectedAgent}
              setSelectedAgent={setSelectedAgent}
              isLast={idx === node.children.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────
const TeamHierarchyDisplay = () => {
  const dispatch = useDispatch();
  const teamData = useSelector(
    (state: RootState) => state.TeamSlice.teamData,
  );

  const [selectedAgent, setSelectedAgent] = useState<any>(null);
  const [expandedNodes, setExpandedNodes] = useState<Set<number>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [openPrintDialog, setOpenPrintDialog] = useState(false);

  // Initialize selectedAgent and expandedNodes when teamData changes
  useEffect(() => {
    if (teamData) {
      setSelectedAgent(teamData);
      setExpandedNodes(new Set([teamData.assoc_id]));
    } else {
      setSelectedAgent(null);
      setExpandedNodes(new Set());
    }
  }, [teamData]);

  // Clear Redux data when component unmounts
  useEffect(() => {
    return () => {
      dispatch(clearTeamData());
    };
  }, [dispatch]);

  // Auto-expand search matches
  useEffect(() => {
    if (!searchQuery.trim() || !teamData) return;
    const q = searchQuery.toLowerCase();
    const idsToExpand = new Set<number>();
    
    const scan = (node: any): boolean => {
      const self =
        node.name?.toLowerCase().includes(q) ||
        node.agent_code?.toLowerCase().includes(q);
      let childMatch = false;
      node.children?.forEach((c: any) => {
        if (scan(c)) childMatch = true;
      });
      if ((self || childMatch) && node.children?.length) {
        idsToExpand.add(node.assoc_id);
      }
      return self || childMatch;
    };
    
    scan(teamData);
    setExpandedNodes(idsToExpand);
  }, [searchQuery, teamData]);

  const toggleNode = useCallback((id: number) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const expandAll = () =>
    teamData && setExpandedNodes(collectAllIds(teamData));
  
  const collapseAll = () =>
    setExpandedNodes(
      teamData ? new Set([teamData.assoc_id]) : new Set(),
    );

  const filteredTree = teamData
    ? filterTree(teamData, searchQuery)
    : null;

  const childCount = teamData
    ? (function count(n: any): number {
        return (
          1 + (n.children ?? []).reduce((s: number, c: any) => s + count(c), 0)
        );
      })(teamData) - 1
    : 0;

  // Derive flat parent and children structures for the print MembershipReceipt report
  const parentData = React.useMemo(() => {
    if (!teamData) return null;
    return {
      name: teamData.name,
      rank: teamData.rank,
      assoc_id: teamData.assoc_id,
      agent_code: teamData.agent_code,
    };
  }, [teamData]);

  const childrenData = React.useMemo(() => {
    if (!teamData) return [];
    const groups: ChildGroup[] = [];
    
    const traverse = (node: TeamNode) => {
      if (node.children && node.children.length > 0) {
        groups.push({
          sponsor_id: node.assoc_id,
          sponsor_code: node.agent_code,
          sponsor_name: node.name,
          sponsor_rank: node.rank,
          members: node.children.map((c) => ({
            assoc_id: c.assoc_id,
            agent_code: c.agent_code,
            name: c.name,
            rank: c.rank,
          })),
        });
        node.children.forEach(traverse);
      }
    };
    
    traverse(teamData);
    return groups;
  }, [teamData]);

  if (!teamData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[280px] gap-4 rounded-2xl border border-dashed border-border bg-muted/20 p-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center">
          <Network className="w-7 h-7 text-muted-foreground opacity-50" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">
            No agent selected
          </p>
          <p className="text-xs text-muted-foreground max-w-xs">
            Search for a collector to view their team hierarchy and downline
            structure.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      {/* ── Header ── */}
      <div className="flex-shrink-0 bg-white border-b border-slate-100 px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Title */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-sm flex-shrink-0">
              <Network className="h-4 w-4 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-slate-800 leading-tight">
                Team Network Tree
              </p>
              <p className="text-[11px] text-slate-400 leading-none mt-0.5">
                {childCount} members in network
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 text-xs font-semibold rounded-lg border-slate-200 hover:bg-slate-50 cursor-pointer"
              onClick={() => setOpenPrintDialog(true)}
            >
              <Printer className="w-3.5 h-3.5 text-slate-600" />
              <span className="hidden sm:inline text-slate-700">Print Report</span>
              <span className="sm:hidden text-slate-700">Print</span>
            </Button>
            <button
              onClick={expandAll}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-all active:scale-95 border border-blue-100"
            >
              <ChevronDown className="h-3 w-3" />
              <span className="hidden sm:inline">Expand</span>
            </button>
            <button
              onClick={collapseAll}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-all active:scale-95 border border-rose-100"
            >
              <ChevronRight className="h-3 w-3" />
              <span className="hidden sm:inline">Collapse</span>
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative mt-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search downline by name or agent code…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-9 py-2 text-[12px] bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all placeholder-slate-400 text-slate-700"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 rounded-full bg-slate-300 hover:bg-slate-400 flex items-center justify-center transition-colors"
            >
              <X className="h-2.5 w-2.5 text-white" />
            </button>
          )}
        </div>
      </div>

      {/* ── Tree Area ── */}
      <div className="flex-1 overflow-auto p-4 min-h-0">
        {filteredTree ? (
          <div className="min-w-[480px]">
            <TreeNode
              node={filteredTree}
              depth={0}
              expandedNodes={expandedNodes}
              toggleNode={toggleNode}
              selectedAgent={selectedAgent}
              setSelectedAgent={setSelectedAgent}
              isLast={true}
            />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
            <div className="h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center">
              <Search className="h-5 w-5 text-slate-300" />
            </div>
            <p className="text-[13px] font-medium">
              No agents match your search
            </p>
            <button
              onClick={() => setSearchQuery("")}
              className="text-[11px] text-blue-500 hover:underline"
            >
              Clear search
            </button>
          </div>
        )}
      </div>

      {/* ── Selected Agent Detail Panel ── */}
      {selectedAgent && (
        <div className="flex-shrink-0 border-t border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center justify-between mb-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Selected Agent
            </p>
            <button
              onClick={() => setSelectedAgent(null)}
              className="h-5 w-5 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
            >
              <X className="h-3 w-3 text-slate-500" />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center flex-shrink-0 shadow-sm">
              <User className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-slate-800 text-[13px] truncate">
                {selectedAgent.name}
              </p>
              <p className="text-[11px] text-slate-400 font-mono">
                {selectedAgent.agent_code} · {selectedAgent.rank}
              </p>
            </div>
            <div className="hidden sm:grid grid-cols-3 gap-3 text-right">
              {[
                { label: "Direct", val: selectedAgent.direct_member_count },
                {
                  label: "Team",
                  val: selectedAgent.team_member_count - selectedAgent.direct_member_count,
                },
                { label: "Total", val: selectedAgent.team_member_count },
              ].map(({ label, val }) => (
                <div key={label}>
                  <p className="text-[9px] text-slate-400 uppercase tracking-wider">
                    {label}
                  </p>
                  <p className="text-[13px] font-bold font-mono text-slate-800">
                    {val}
                  </p>
                </div>
              ))}
            </div>
          </div>
          {/* Mobile stats */}
          <div className="sm:hidden mt-2.5 grid grid-cols-3 gap-2">
            {[
              { label: "Direct", val: selectedAgent.direct_member_count },
              {
                label: "Team",
                val: selectedAgent.team_member_count - selectedAgent.direct_member_count,
              },
              { label: "Total", val: selectedAgent.team_member_count },
            ].map(({ label, val }) => (
              <div
                key={label}
                className="bg-slate-50 rounded-xl px-3 py-2 text-center border border-slate-100"
              >
                <p className="text-[9px] text-slate-400 uppercase tracking-wider">
                  {label}
                </p>
                <p className="text-[12px] font-bold font-mono text-slate-800 mt-0.5">
                  {val}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Print Dialog */}
      {parentData && (
        <MembershipReceipt
          openDialog={openPrintDialog}
          setOpenDialog={setOpenPrintDialog}
          data={{
            parent: parentData,
            children: childrenData,
          }}
        />
      )}
    </div>
  );
};

export default TeamHierarchyDisplay;
