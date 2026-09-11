import * as React from "react";
import { Crown } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import { Badge } from "@/src/components/ui/badge";
import {
  formatCurrency,
  formatPercentage,
  getSelfBusinessAmount,
  getTeamBusinessAmount,
  getTotalBusinessAmount,
} from "../utils";

interface AchievementAgentTableProps {
  agents: any[];
  fromDate?: string;
  toDate?: string;
  isBranchOverview: boolean;
}

export default function AchievementAgentTable({
  agents,
  fromDate,
  toDate,
  isBranchOverview,
}: AchievementAgentTableProps) {
  const sortedAgents = React.useMemo(
    () =>
      [...agents].sort(
        (a: any, b: any) =>
          getTotalBusinessAmount(b) - getTotalBusinessAmount(a),
      ),
    [agents],
  );

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
        <div>
          <h3 className="text-sm font-bold text-slate-700">
            {isBranchOverview ? "Branch Agents" : "Downline Agents"}
          </h3>
          <p className="mt-0.5 text-[10px] text-slate-400">
            {agents.length} agent{agents.length !== 1 ? "s" : ""}
          </p>
        </div>

        <Badge variant="outline" className="text-[10px]">
          {fromDate} → {toDate}
        </Badge>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-white">
              <TableHead rowSpan={2} className="w-16 align-middle">
                Sl No.
              </TableHead>
              <TableHead rowSpan={2} className="align-middle">
                Agent Name
              </TableHead>
              <TableHead rowSpan={2} className="align-middle">
                Agent Code
              </TableHead>
              <TableHead
                colSpan={2}
                className="border-b border-slate-200 text-center"
              >
                Business Amount
              </TableHead>
              <TableHead rowSpan={2} className="align-middle text-right">
                Contribution
              </TableHead>
              <TableHead rowSpan={2} className="align-middle text-center">
                Status
              </TableHead>
            </TableRow>
            <TableRow className="bg-white">
              <TableHead className="text-right text-[11px] font-semibold text-slate-500">
                Self
              </TableHead>
              <TableHead className="text-right text-[11px] font-semibold text-slate-500">
                Team
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {sortedAgents.length > 0 ? (
              sortedAgents.map((row: any, idx: number) => {
                const isTopPerformer = Number(row?.Is_Top_Performer) === 1;

                return (
                  <TableRow
                    key={row?.Assoc_Id ?? idx}
                    className={isTopPerformer ? "bg-amber-50/40" : ""}
                  >
                    <TableCell className="font-medium text-slate-500">
                      {idx + 1}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-700">
                          {row?.Name || "—"}
                        </span>
                        {isTopPerformer && (
                          <Badge className="flex items-center gap-1 border-amber-200 bg-amber-100 text-[10px] uppercase tracking-wider text-amber-700 hover:bg-amber-100">
                            <Crown className="h-3 w-3" />
                            Top Performer
                          </Badge>
                        )}
                      </div>
                    </TableCell>

                    <TableCell className="font-mono text-slate-500">
                      {row?.Agent_Code || "—"}
                    </TableCell>

                    <TableCell className="text-right font-bold text-slate-800">
                      {formatCurrency(getSelfBusinessAmount(row))}
                    </TableCell>

                    <TableCell className="text-right font-bold text-slate-800">
                      {formatCurrency(getTeamBusinessAmount(row))}
                    </TableCell>

                    <TableCell className="text-right font-mono font-bold text-slate-600">
                      {formatPercentage(row?.Share_Percentage)}
                    </TableCell>

                    <TableCell className="text-center">
                      {isTopPerformer ? (
                        <Badge
                          variant="outline"
                          className="border-amber-200 bg-amber-50 text-[10px] text-amber-700"
                        >
                          Top
                        </Badge>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-10 text-center text-slate-400"
                >
                  No agents found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
