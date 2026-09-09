"use client";

import { FileText, Loader2 } from "lucide-react";

export type ReportColumn = {
  key: string;
  label: string;
  align?: "left" | "right";
  primary?: boolean;
  secondary?: boolean;
};

type Props = {
  title: string;
  subtitle: string;
  columns: ReportColumn[];
  data: Array<Record<string, string>>;
  loading?: boolean;
  minWidthClass?: string;
};

const cell = (value?: string) => (value?.trim() ? value.trim() : "—");

const ReportTableBase = ({
  title,
  subtitle,
  columns,
  data,
  loading = false,
  minWidthClass = "min-w-[1100px]",
}: Props) => {
  const primaryCol = columns.find((c) => c.primary) || columns[0];
  const secondaryCol = columns.find((c) => c.secondary) || columns[1];
  const otherCols = columns.filter(
    (c) => c.key !== primaryCol?.key && c.key !== secondaryCol?.key,
  );

  return (
    <div className="w-full min-w-0 max-w-full rounded-xl border border-slate-200 bg-white shadow-sm sm:rounded-2xl">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-3 py-3 sm:px-5 sm:py-4">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold text-slate-800 sm:text-[15px]">
            {title}
          </h3>
          <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            {subtitle}
          </p>
        </div>
        {!loading && data.length > 0 && (
          <span className="shrink-0 text-[11px] font-bold text-slate-400">
            {data.length} record{data.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Mobile / tablet cards */}
      <div className="space-y-3 p-3 lg:hidden">
        {loading ? (
          <div className="flex flex-col items-center gap-2 py-12">
            <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
            <p className="text-sm text-slate-400">Loading report...</p>
          </div>
        ) : data.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-12">
            <FileText className="h-8 w-8 text-slate-300" />
            <p className="text-sm font-medium text-slate-700">No records found</p>
            <p className="text-xs text-slate-400">Apply filters and search.</p>
          </div>
        ) : (
          data.map((row) => (
            <div
              key={row.id}
              className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    {primaryCol?.label}
                  </p>
                  <p className="mt-0.5 wrap-break-word text-[13px] font-bold text-slate-800">
                    {cell(row[primaryCol.key])}
                  </p>
                </div>
                {secondaryCol && (
                  <div className="max-w-[45%] text-right">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      {secondaryCol.label}
                    </p>
                    <p className="mt-0.5 wrap-break-word text-[13px] font-semibold text-slate-800">
                      {cell(row[secondaryCol.key])}
                    </p>
                  </div>
                )}
              </div>
              {otherCols.map((col) => (
                <div key={col.key}>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    {col.label}
                  </p>
                  <p className="mt-0.5 wrap-break-word text-[13px] font-semibold text-slate-800">
                    {cell(row[col.key])}
                  </p>
                </div>
              ))}
            </div>
          ))
        )}
      </div>

      {/* Desktop table — native horizontal scroll (same pattern as other app tables) */}
      <div className="hidden w-full min-w-0 max-w-full overflow-x-auto lg:block">
        <table
          className={`w-full border-collapse text-left text-sm ${minWidthClass}`}
        >
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`whitespace-nowrap px-4 py-3 ${
                    col.align === "right" ? "text-right" : ""
                  }`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                    <p className="text-sm text-slate-400">Loading report...</p>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <FileText className="h-8 w-8 text-slate-300" />
                    <p className="text-sm font-medium text-slate-700">
                      No records found
                    </p>
                    <p className="text-xs text-slate-400">
                      Apply filters and search.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr
                  key={row.id}
                  className="text-[13px] text-slate-700 transition-colors hover:bg-slate-50"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`whitespace-nowrap px-4 py-3 ${
                        col.align === "right" ? "text-right font-medium" : ""
                      } ${col.primary ? "font-semibold text-slate-800" : ""}`}
                    >
                      {cell(row[col.key])}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReportTableBase;
