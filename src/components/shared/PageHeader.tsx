import * as React from "react";
import { cn } from "@/src/lib/utils";

interface PageHeaderProps {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  meta?: React.ReactNode;
  className?: string;
  titleClassName?: string;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
  meta,
  className,
  titleClassName,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1.5",
        "border-b border-slate-200 bg-white px-3 py-1.5 sm:px-4 sm:py-2",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        {/* {eyebrow && (
          <p className="mb-0.5 text-[10px] font-bold uppercase tracking-widest text-emerald-600">
            {eyebrow}
          </p>
        )} */}
        <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
          <h1
            className={cn(
              "max-w-full truncate text-lg font-bold leading-none text-slate-800 sm:text-xl md:text-2xl",
              titleClassName,
            )}
          >
            {title}
          </h1>
          {meta}
        </div>
        {description && (
          <p className="mt-0.5 line-clamp-1 text-[10px] leading-tight text-slate-400 sm:text-[11px]">
            {description}
          </p>
        )}
      </div>

      {action && (
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
          {action}
        </div>
      )}
    </header>
  );
}
