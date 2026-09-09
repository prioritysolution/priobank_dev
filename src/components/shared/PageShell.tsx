import * as React from "react";
import { cn } from "@/src/lib/utils";

interface PageShellProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function PageShell({
  children,
  className,
  ...props
}: PageShellProps) {
  return (
    <div
      className={cn(
        "flex min-h-0 min-w-0 w-full max-w-full overflow-hidden bg-slate-50",
        className,
      )}
      {...props}
    >
      <div className="flex min-h-0 min-w-0 w-full max-w-full flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
        {children}
      </div>
    </div>
  );
}

export function PageShellContent({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto",
        className,
      )}
      {...props}
    >
      <div className="mx-auto flex w-full min-w-0 max-w-[1800px] flex-col gap-4 p-3 sm:p-4 lg:p-5">
        {children}
      </div>
    </div>
  );
}