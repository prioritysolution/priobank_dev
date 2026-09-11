import * as React from "react";
import { cn } from "@/src/lib/utils";

interface PageToolbarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  children: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  compact?: boolean;
}

export function PageToolbar({ children, title, description, actions, compact = false, className, ...props }: PageToolbarProps) {
  return (
    <section className={cn("rounded-xl border border-slate-200 bg-white shadow-sm", className)} {...props}>
      {(title || description || actions) && (
        <div className="flex flex-col gap-2 border-b border-slate-100 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            {title && <h2 className="text-xs font-bold text-slate-800">{title}</h2>}
            {description && <p className="mt-0.5 text-[10px] text-slate-400">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={cn("grid items-end gap-3", compact ? "p-3" : "p-3 sm:p-4")}>{children}</div>
    </section>
  );
}

export function PageToolbarActions({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement> & { children: React.ReactNode }) {
  return <div className={cn("flex flex-wrap items-center justify-end gap-2", className)} {...props}>{children}</div>;
}
