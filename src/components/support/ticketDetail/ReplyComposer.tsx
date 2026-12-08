"use client";

import { useRef } from "react";
import { useController, type UseFormReturn } from "react-hook-form";
import { ImagePlus, Loader2, Lock, Send, X } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { Form } from "@/src/components/ui/form";
import TextareaField from "@/src/common/formFields/TextareaField";
import {
  ATTACHMENT_ACCEPT,
  MAX_ATTACHMENTS,
  type SupportReplyValues,
} from "@/src/container/support/Hooks";

type Props = {
  form: UseFormReturn<SupportReplyValues>;
  sending: boolean;
  closed: boolean;
  onSubmit: (data: SupportReplyValues) => Promise<void>;
};

const fmtSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(0)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const fileKey = (file: File) => `${file.name}-${file.size}-${file.lastModified}`;

const ReplyComposer = ({ form, sending, closed, onSubmit }: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const { field, fieldState } = useController({
    control: form.control,
    name: "attachments",
  });
  const files: File[] = Array.isArray(field.value) ? field.value : [];

  if (closed) {
    return (
      <div className="flex items-center gap-2.5 border-t border-slate-100 bg-slate-50 px-4 py-3.5 text-sm text-slate-500">
        <Lock className="h-4 w-4 shrink-0" />
        This ticket is closed. You can read the conversation, but replies are disabled.
      </div>
    );
  }

  const addFiles = (list: FileList | null) => {
    if (!list?.length) return;
    const existing = new Set(files.map(fileKey));
    const next = [...files];
    Array.from(list).forEach((file) => {
      if (!existing.has(fileKey(file))) next.push(file);
    });
    field.onChange(next);
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-2.5 border-t border-slate-100 bg-white px-3 py-3 sm:px-4"
      >
        <TextareaField
          control={form.control}
          name="message"
          placeholder="Write a reply to the support team..."
          rows={2}
          maxRows={6}
          disabled={sending}
        />

        {files.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {files.map((file, index) => (
              <span
                key={fileKey(file)}
                className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 py-1 pr-1 pl-2.5 text-xs text-slate-600"
              >
                <span className="max-w-[160px] truncate font-medium">{file.name}</span>
                <span className="text-slate-400">{fmtSize(file.size)}</span>
                <button
                  type="button"
                  onClick={() => field.onChange(files.filter((_, i) => i !== index))}
                  disabled={sending}
                  aria-label={`Remove ${file.name}`}
                  className="rounded p-0.5 text-slate-400 hover:bg-red-50 hover:text-red-500"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}

        {fieldState.error?.message && (
          <p className="text-xs font-medium text-red-500">
            {fieldState.error.message}
          </p>
        )}

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={sending || files.length >= MAX_ATTACHMENTS}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-[#00264D]/30 hover:bg-[#f3f8fd] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ImagePlus className="h-4 w-4" />
              Attach image
            </button>
            <span className="hidden text-[11px] text-slate-400 sm:inline">
              Up to {MAX_ATTACHMENTS} images
            </span>
            <input
              ref={inputRef}
              type="file"
              multiple
              accept={ATTACHMENT_ACCEPT}
              className="hidden"
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </div>

          <Button
            type="submit"
            disabled={sending}
            className="h-9 gap-2 bg-[#00264D] px-4 text-sm font-semibold text-white hover:brightness-110"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Send
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default ReplyComposer;
