"use client";

import { useRef, useState } from "react";
import { Control, FieldValues, Path, useController } from "react-hook-form";
import { FileText, Paperclip, Upload, X } from "lucide-react";
import { cn } from "@/src/lib/utils";

type Props<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  accept?: string;
  maxFiles?: number;
  maxSizeMb?: number;
  disabled?: boolean;
};

const fmtSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const fileKey = (file: File) => `${file.name}-${file.size}-${file.lastModified}`;

const AttachmentField = <T extends FieldValues>({
  control,
  name,
  label = "Attach File",
  accept,
  maxFiles,
  maxSizeMb,
  disabled = false,
}: Props<T>) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const { field, fieldState } = useController({ control, name });
  const files: File[] = Array.isArray(field.value) ? field.value : [];

  const addFiles = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const existing = new Set(files.map(fileKey));
    const next = [...files];
    Array.from(list).forEach((file) => {
      if (!existing.has(fileKey(file))) next.push(file);
    });
    field.onChange(next);
  };

  const removeFile = (index: number) => {
    field.onChange(files.filter((_, i) => i !== index));
  };

  const errorMessage = fieldState.error?.message;
  const hint = [
    maxFiles ? `Up to ${maxFiles} files` : "",
    maxSizeMb ? `${maxSizeMb} MB each` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex w-full flex-col gap-1.5">
      <p className="text-sm font-medium text-foreground">{label}</p>

      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (!disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            inputRef.current?.click();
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
          if (!disabled) addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-5 text-center transition-colors",
          dragging
            ? "border-[#1560bd] bg-[#eaf3ff]"
            : "border-slate-200 bg-slate-50/60 hover:border-[#1560bd]/50 hover:bg-[#f3f8fd]",
          errorMessage && "border-red-300",
          disabled && "cursor-not-allowed opacity-60",
        )}
      >
        <Upload className="h-5 w-5 text-[#1560bd]" />
        <p className="text-sm font-semibold text-slate-700">
          Click to choose files or drag & drop
        </p>
        {hint && <p className="text-xs text-slate-400">{hint}</p>}
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={accept}
          disabled={disabled}
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {files.length > 0 && (
        <ul className="mt-1 space-y-1.5">
          {files.map((file, index) => {
            const tooLarge =
              !!maxSizeMb && file.size > maxSizeMb * 1024 * 1024;
            return (
              <li
                key={fileKey(file)}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg border bg-white px-3 py-2",
                  tooLarge ? "border-red-200 bg-red-50/50" : "border-slate-200",
                )}
              >
                {file.type.startsWith("image/") ? (
                  <Paperclip className="h-4 w-4 shrink-0 text-slate-400" />
                ) : (
                  <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-slate-700">
                    {file.name}
                  </span>
                  <span
                    className={cn(
                      "block text-[11px]",
                      tooLarge ? "text-red-500" : "text-slate-400",
                    )}
                  >
                    {fmtSize(file.size)}
                    {tooLarge ? ` · exceeds ${maxSizeMb} MB` : ""}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  disabled={disabled}
                  aria-label={`Remove ${file.name}`}
                  className="shrink-0 rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-500"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {errorMessage && (
        <p className="mt-0.5 text-xs font-medium text-red-500">
          {errorMessage}
        </p>
      )}
    </div>
  );
};

export default AttachmentField;
