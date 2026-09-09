"use client";

import { useSelector } from "react-redux";
import { RootState } from "@/src/app/redux/configureStore";
import { Printer } from "lucide-react";
import React from "react";
import { TeamNode } from "@/src/container/collectors/team/TeamReducer";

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

const CollectorDownline = () => {
  const teamData = useSelector(
    (state: RootState) => state.TeamSlice.teamData,
  );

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

  const today = new Date().toLocaleDateString("en-GB").replace(/\//g, "-");

  if (!parentData) {
    return (
      <div className="flex items-center justify-center h-48 text-sm text-muted-foreground">
        Search for a collector to view the downline.
      </div>
    );
  }

  return (
    <div className="w-full border border-border rounded-xl overflow-hidden bg-background text-sm">
      {/* Header Meta Row */}
      <div className="flex flex-wrap items-start justify-between gap-2 px-5 py-4 border-b border-border">
        <div className="space-y-1">
          <p className="text-muted-foreground">
            <span className="font-medium text-foreground">Collector Code:</span>{" "}
            {parentData.agent_code}
          </p>
          <p className="text-muted-foreground">
            <span className="font-medium text-foreground">Collector Name:</span>{" "}
            {parentData.name}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-border rounded-lg text-xs font-medium hover:bg-muted transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
          <p className="text-muted-foreground text-xs">
            <span className="font-medium text-foreground">Date:</span> {today}
          </p>
          <p className="text-muted-foreground text-xs">
            <span className="font-medium text-foreground">Collector Rank:</span>{" "}
            {parentData.rank}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse table-fixed">
          <colgroup>
            <col className="w-40" />
            <col />
            <col className="w-28" />
          </colgroup>
          <thead>
            <tr className="bg-[#2e3a4e] text-white">
              <th className="px-4 py-2.5 text-left text-xs font-medium tracking-wide">
                Collector Code
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-medium tracking-wide">
                Collector Name
              </th>
              <th className="px-4 py-2.5 text-right text-xs font-medium tracking-wide">
                Rank
              </th>
            </tr>
          </thead>
          <tbody>
            {childrenData.map((group) => (
              <>
                {/* Sponsor row */}
                <tr
                  key={`sponsor-${group.sponsor_id}`}
                  className="bg-muted/60 border-b border-border"
                >
                  <td className="px-4 py-2 font-mono text-xs font-medium text-foreground">
                    Sponsor Code: {group.sponsor_code}
                  </td>
                  <td className="px-4 py-2 font-medium text-foreground">
                    Sponsor Name: {group.sponsor_name}
                  </td>
                  <td className="px-4 py-2 text-right font-medium text-foreground text-xs">
                    {group.sponsor_rank}
                  </td>
                </tr>

                {/* Member rows */}
                {group.members.map((member) => (
                  <tr
                    key={member.assoc_id}
                    className="border-b border-border hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-4 py-2 font-mono text-xs text-muted-foreground">
                      {member.agent_code}
                    </td>
                    <td className="px-4 py-2 text-foreground">{member.name}</td>
                    <td className="px-4 py-2 text-right text-xs text-muted-foreground">
                      {member.rank}
                    </td>
                  </tr>
                ))}
              </>
            ))}

            {childrenData.length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  No downline members found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CollectorDownline;
