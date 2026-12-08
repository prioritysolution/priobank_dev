"use client";

import { useState } from "react";
import { ImageOff, Loader2, Maximize2, RefreshCcw } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/src/components/ui/dialog";
import type { SpecimenState } from "@/src/hooks/use-specimen-image";

type Props = {
  specimen: SpecimenState;
  accountNo?: string;
  onRetry: () => void;
};

const Placeholder = ({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) => (
  <div className="flex h-44 w-full flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/60 px-4 text-center">
    <ImageOff className="h-8 w-8 text-slate-300" />
    <p className="text-sm font-semibold text-slate-500">{title}</p>
    <p className="text-xs text-slate-400">{subtitle}</p>
    {action}
  </div>
);

const SpecimenViewer = ({ specimen, accountNo, onRetry }: Props) => {
  const [previewOpen, setPreviewOpen] = useState(false);

  if (specimen.status === "loading") {
    return (
      <div className="flex h-44 w-full items-center justify-center gap-2 rounded-xl border border-slate-100 bg-slate-50/60 text-sm text-slate-400">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading specimen...
      </div>
    );
  }

  if (specimen.status === "error") {
    return (
      <Placeholder
        title="Could not load specimen"
        subtitle="Check the connection and try again."
        action={
          <button
            type="button"
            onClick={onRetry}
            className="mt-1 flex items-center gap-1.5 rounded-lg border border-[#d0e4f5] px-3 py-1.5 text-xs font-semibold text-[#1560bd] hover:bg-[#eaf3ff]"
          >
            <RefreshCcw className="h-3.5 w-3.5" />
            Retry
          </button>
        }
      />
    );
  }

  if (specimen.status !== "loaded" || !specimen.url) {
    return (
      <Placeholder
        title="No image"
        subtitle="No specimen signature uploaded for this account."
      />
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setPreviewOpen(true)}
        className="group relative flex h-44 w-full items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-2"
        title="View full size"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={specimen.url}
          alt="Specimen signature"
          className="h-full w-full object-contain"
        />
        <span className="absolute right-2 bottom-2 flex items-center gap-1 rounded-md bg-[#00264D]/80 px-2 py-1 text-[11px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
          <Maximize2 className="h-3 w-3" />
          View
        </span>
      </button>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="sm:max-w-3xl">
          <DialogTitle className="text-[15px] font-black text-[#00264D]">
            Specimen Signature{accountNo ? ` — A/c ${accountNo}` : ""}
          </DialogTitle>
          <div className="flex max-h-[75vh] items-center justify-center overflow-auto rounded-lg bg-slate-50 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={specimen.url}
              alt="Specimen signature full size"
              className="max-h-[70vh] w-auto object-contain"
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SpecimenViewer;
