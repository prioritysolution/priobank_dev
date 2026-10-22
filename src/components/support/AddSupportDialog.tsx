"use client";

import type { UseFormReturn } from "react-hook-form";
import { Loader2, RefreshCcw, Send } from "lucide-react";
import InputField from "@/src/common/formFields/InputField";
import TextareaField from "@/src/common/formFields/TextareaField";
import DropdownField from "@/src/common/formFields/DropdownField";
import { Form } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import {
  ATTACHMENT_ACCEPT,
  MAX_ATTACHMENTS,
  MAX_ATTACHMENT_SIZE_MB,
  SUPPORT_PRIORITIES,
  type SupportFormValues,
} from "@/src/container/support/Hooks";
import AttachmentField from "./AttachmentField";

type Props = {
  open: boolean;
  form: UseFormReturn<SupportFormValues>;
  submitting: boolean;
  onClose: () => void;
  onReset: () => void;
  onSubmit: (data: SupportFormValues) => Promise<void>;
};

const priorityOptions = SUPPORT_PRIORITIES.map((p) => ({
  Id: p,
  Option_Value: p,
}));

const AddSupportDialog = ({
  open,
  form,
  submitting,
  onClose,
  onReset,
  onSubmit,
}: Props) => {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !submitting) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[92vh] w-[calc(100vw-24px)] max-w-lg flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
      >
        <DialogHeader className="shrink-0 border-b px-4 py-4 sm:px-6">
          <DialogTitle className="text-base font-bold text-[#00264D] sm:text-lg">
            Add Support Ticket
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Describe the issue and our team will get back to you.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
          <Form {...form}>
            <form
              id="supportTicketForm"
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4"
            >
              <InputField
                control={form.control}
                name="subject"
                label="Subject"
                placeholder="Short summary of the issue"
                maxLength={150}
                isRequired
              />
              <TextareaField
                control={form.control}
                name="issue"
                label="Issue"
                placeholder="Describe what happened, the screen you were on, and the steps to reproduce"
                rows={4}
                isRequired
              />
              <DropdownField
                control={form.control}
                name="priority"
                label="Priority"
                options={priorityOptions}
                disableSorting
                isRequired
              />
              <AttachmentField
                control={form.control}
                name="attachments"
                label="Attach File"
                accept={ATTACHMENT_ACCEPT}
                maxFiles={MAX_ATTACHMENTS}
                maxSizeMb={MAX_ATTACHMENT_SIZE_MB}
                disabled={submitting}
              />
            </form>
          </Form>
        </div>

        <DialogFooter className="mb-2 shrink-0 flex-col-reverse gap-2 border-t px-4 py-3 sm:flex-row sm:justify-end sm:px-6">
          <Button
            type="button"
            variant="outline"
            className="w-full sm:w-auto"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full sm:w-auto"
            onClick={onReset}
            disabled={submitting}
          >
            <RefreshCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
          <Button
            type="submit"
            form="supportTicketForm"
            disabled={submitting}
            className="w-full bg-[#00264D] text-white hover:brightness-110 sm:w-auto"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            Submit Ticket
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddSupportDialog;
