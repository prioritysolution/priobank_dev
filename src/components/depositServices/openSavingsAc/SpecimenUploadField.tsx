"use client";

import { useEffect, useRef, useState } from "react";
import { Control, FieldValues, Path, useController } from "react-hook-form";
import { ImageIcon, RefreshCcw, Upload, X } from "lucide-react";
import { cn } from "@/src/lib/utils";

type Props<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  accept: string;
  maxSizeMb: number;
  validateFile: (file: File) => string;
  isRequired?: boolean;
  disabled?: boolean;
};

const fmtSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const SpecimenUploadField = <T extends FieldValues>({
  control,
  name,
  label = "Specimen Signature",
  accept,
  maxSizeMb,
  validateFile,
  isRequired = false,
  disabled = false,
}: Props<T>) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [pickError, setPickError] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const { field, fieldState } = useController({ control, name });
  const value: unknown = field.value;
  const file: File | null = value instanceof File ? value : null;

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const selectFile = (list: FileList | null) => {
    const next = list?.[0];
    if (!next) return;
    const message = validateFile(next);
    if (message) {
      setPickError(message);
      return;
    }
    setPickError("");
    field.onChange(next);
  };

  const removeFile = () => {
    setPickError("");
    field.onChange(null);
  };

  const openPicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  const errorMessage = pickError || fieldState.error?.message;

  return (
    <div className="flex w-full flex-col gap-1.5">
      <p className="text-sm font-medium text-foreground">
        {label}
        {isRequired && <span className="ml-1 text-red-500">*</span>}
      </p>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        disabled={disabled}
        className="hidden"
        onChange={(e) => {
          selectFile(e.target.files);
          e.target.value = "";
        }}
      />

      {file ? (
        <div
          className={cn(
            "flex flex-col gap-3 rounded-xl border bg-white p-3 sm:flex-row sm:items-center",
            errorMessage ? "border-red-300" : "border-slate-200",
          )}
        >
          <div className="flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-100 bg-slate-50 sm:w-44">
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Specimen preview"
                className="h-full w-full object-contain"
              />
            ) : (
              <ImageIcon className="h-6 w-6 text-slate-300" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-700">
              {file.name}
            </p>
            <p className="text-[11px] text-slate-400">{fmtSize(file.size)}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={openPicker}
                disabled={disabled}
                className="flex items-center gap-1.5 rounded-lg border border-[#d0e4f5] px-3 py-1.5 text-xs font-semibold text-[#1560bd] hover:bg-[#eaf3ff] disabled:opacity-60"
              >
                <RefreshCcw className="h-3.5 w-3.5" />
                Change
              </button>
              <button
                type="button"
                onClick={removeFile}
                disabled={disabled}
                className="flex items-center gap-1.5 rounded-lg border border-red-100 px-3 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50 disabled:opacity-60"
              >
                <X className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          onClick={openPicker}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openPicker();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (!disabled) selectFile(e.dataTransfer.files);
          }}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors",
            dragging
              ? "border-[#1560bd] bg-[#eaf3ff]"
              : "border-slate-200 bg-slate-50/60 hover:border-[#1560bd]/50 hover:bg-[#f3f8fd]",
            errorMessage && "border-red-300",
            disabled && "cursor-not-allowed opacity-60",
          )}
        >
          <Upload className="h-5 w-5 text-[#1560bd]" />
          <p className="text-sm font-semibold text-slate-700">
            Click to choose an image or drag & drop
          </p>
          <p className="text-xs text-slate-400">
            JPG, JPEG, PNG, WEBP or GIF · up to {maxSizeMb} MB
          </p>
        </div>
      )}

      {errorMessage && (
        <p className="mt-0.5 text-xs font-medium text-red-500">
          {errorMessage}
        </p>
      )}
    </div>
  );
};

export default SpecimenUploadField;
