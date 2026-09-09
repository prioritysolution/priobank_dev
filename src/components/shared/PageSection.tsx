import * as React from "react";
import { cn } from "@/src/lib/utils";

interface PageSectionProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  children: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  contentClassName?: string;
  headerClassName?: string;
  borderedHeader?: boolean;
  padding?: "none" | "sm" | "md";
}

export function PageSection({ children, title, description, action, className, contentClassName, headerClassName, borderedHeader = true, padding = "md", ...props }: PageSectionProps) {
  const paddingClasses = { none: "", sm: "p-3", md: "p-3.5 sm:p-4" };
  const hasHeader = Boolean(title || description || action);
  return (
    <section className={cn("overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm", className)} {...props}>
      {hasHeader && (
        <div className={cn("flex flex-col gap-2 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between", borderedHeader && "border-b border-slate-200", headerClassName)}>
          <div className="min-w-0">
            {title && <h2 className="text-sm font-bold text-slate-800">{title}</h2>}
            {description && <p className="mt-0.5 text-[10px] text-slate-400">{description}</p>}
          </div>
          {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
        </div>
      )}
      <div className={cn(paddingClasses[padding], contentClassName)}>{children}</div>
    </section>
  );
}
