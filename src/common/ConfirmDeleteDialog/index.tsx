"use client";

import { FC, ReactNode } from "react";
import { Loader2, Trash2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Button } from "@/src/components/ui/button";

export interface ConfirmDeleteDetail {
  label: string;
  value?: ReactNode;
}

interface ConfirmDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  loading?: boolean;
  title?: string;
  description?: ReactNode;
  details?: ConfirmDeleteDetail[];
  confirmLabel?: string;
  cancelLabel?: string;
}

const ConfirmDeleteDialog: FC<ConfirmDeleteDialogProps> = ({
  open,
  onOpenChange,
  onConfirm,
  loading = false,
  title = "Delete record?",
  description = "Are you sure you want to delete this record?",
  details = [],
  confirmLabel = "Yes, Delete",
  cancelLabel = "Cancel",
}) => {
  const visibleDetails = details.filter(
    (d) => d.value !== undefined && d.value !== null && d.value !== "",
  );

  // Keep the dialog pinned open while the delete request is in flight.
  const handleOpenChange = (next: boolean) => {
    if (loading && !next) return;
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        onEscapeKeyDown={(e) => loading && e.preventDefault()}
        onInteractOutside={(e) => loading && e.preventDefault()}
        className="
          w-[calc(100%-1.5rem)]
          max-w-88
          sm:max-w-md
          rounded-2xl
          sm:rounded-3xl
          border border-rose-100/70
          bg-white
          p-0
          gap-0
          shadow-[0_20px_60px_-20px_rgba(16,24,40,0.28)]
          overflow-hidden
        "
      >
        <div className="h-1.5 w-full shrink-0 bg-linear-to-r from-rose-500 via-red-500 to-orange-500" />

        <DialogHeader className="px-4 pt-6 sm:px-6 sm:pt-8">
          <div className="mx-auto mb-3 sm:mb-4 flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-rose-50 ring-4 sm:ring-8 ring-rose-50/60">
            <Trash2 className="h-7 w-7 sm:h-8 sm:w-8 text-rose-500" />
          </div>

          <DialogTitle className="text-center text-lg sm:text-xl font-semibold text-gray-900">
            {title}
          </DialogTitle>

          <DialogDescription className="mx-auto mt-1.5 text-center text-[13px] sm:text-sm leading-5 sm:leading-6 text-gray-500">
            {description}
          </DialogDescription>
        </DialogHeader>

        {visibleDetails.length > 0 && (
          <div className="mx-4 mt-4 sm:mx-6 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3">
            <dl className="grid grid-cols-1 gap-2">
              {visibleDetails.map(({ label, value }) => (
                <div
                  key={label}
                  className="flex items-start justify-between gap-3 text-xs sm:text-[13px]"
                >
                  <dt className="shrink-0 font-semibold uppercase tracking-wider text-[10px] sm:text-[11px] text-slate-400 pt-0.5">
                    {label}
                  </dt>
                  <dd className="text-right font-semibold text-slate-700 break-all">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <DialogFooter className="flex flex-col-reverse gap-2.5 sm:gap-3 px-4 pb-4 pt-5 sm:flex-row sm:px-6 sm:pb-6">
          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={() => onOpenChange(false)}
            className="h-10 sm:h-11 w-full rounded-xl border-gray-300 text-sm text-gray-700 hover:bg-gray-50 sm:flex-1 cursor-pointer"
          >
            {cancelLabel}
          </Button>

          <Button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="h-10 sm:h-11 w-full rounded-xl text-sm bg-rose-600 text-white hover:bg-rose-700 sm:flex-1 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4" />
                {confirmLabel}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmDeleteDialog;
