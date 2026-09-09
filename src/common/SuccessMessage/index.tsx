"use client";

import { Dispatch, FC, SetStateAction } from "react";
import { CheckCircle2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Button } from "@/src/components/ui/button";

interface SuccessMessageProps {
  showSuccessMessage: boolean;
  setShowSuccessMessage: Dispatch<SetStateAction<boolean>>;
  successMessage: string;
  showNextButton?: boolean;
  handleNextClick?: () => void;
  nextLabel?: string;
  closeLabel?: string;
}

const SuccessMessage: FC<SuccessMessageProps> = ({
  showSuccessMessage,
  setShowSuccessMessage,
  successMessage,
  showNextButton = true,
  handleNextClick,
  nextLabel = "Generate PDF",
  closeLabel = "Close",
}) => {
  const handleClose = () => setShowSuccessMessage(false);

  const handleNext = () => {
    handleNextClick?.();
    setShowSuccessMessage(false);
  };

  return (
    <Dialog open={showSuccessMessage} onOpenChange={setShowSuccessMessage}>
      <DialogContent
        showCloseButton={false}
        className="
          w-[calc(100%-1.5rem)]
          max-w-88
          sm:max-w-sm
          md:max-w-md
          max-h-[min(90dvh,36rem)]
          rounded-2xl
          sm:rounded-3xl
          border border-emerald-100/70
          bg-white
          p-0
          gap-0
          shadow-[0_20px_60px_-20px_rgba(16,24,40,0.28)]
          overflow-hidden
        "
      >
        <div className="relative flex max-h-[min(90dvh,36rem)] flex-col">
          <div className="h-1.5 w-full shrink-0 bg-linear-to-r from-emerald-500 via-green-500 to-teal-500" />

          <DialogHeader className="shrink-0 px-4 pt-6 sm:px-6 sm:pt-8 md:px-8">
            <div
              className="
                mx-auto mb-3 sm:mb-5
                flex h-14 w-14 sm:h-16 sm:w-16 md:h-18 md:w-18
                items-center justify-center
                rounded-full bg-emerald-50
                ring-4 sm:ring-8 ring-emerald-50/60
              "
            >
              <CheckCircle2 className="h-7 w-7 sm:h-8 sm:w-8 md:h-9 md:w-9 text-emerald-500" />
            </div>

            <DialogTitle className="text-center text-lg sm:text-xl md:text-2xl font-semibold text-gray-900">
              Success
            </DialogTitle>

            <DialogDescription
              className="
                mx-auto mt-2
                max-w-full
                max-h-[28dvh] sm:max-h-[32dvh] md:max-h-none
                overflow-y-auto
                wrap-break-word
                text-center text-[13px] sm:text-sm md:text-base
                leading-5 sm:leading-6
                text-gray-500
                px-0.5
              "
            >
              {successMessage}
            </DialogDescription>

            {showNextButton && (
              <p className="mt-2 text-center text-xs sm:text-sm text-gray-400 px-1">
                Click on Generate PDF to Print
              </p>
            )}
          </DialogHeader>

          <DialogFooter
            className="
              mt-auto shrink-0
              flex flex-col-reverse gap-2.5 sm:gap-3
              px-4 pb-4 pt-5
              sm:flex-row sm:px-6 sm:pb-6 sm:pt-6
              md:px-8
            "
          >
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="
                h-10 sm:h-11 w-full rounded-xl border-gray-300
                text-sm sm:text-base text-gray-700 hover:bg-gray-50
                sm:flex-1 cursor-pointer
              "
            >
              {closeLabel}
            </Button>

            {showNextButton && (
              <Button
                type="button"
                onClick={handleNext}
                className="
                  h-10 sm:h-11 w-full rounded-xl
                  text-sm sm:text-base
                  bg-emerald-600 text-white
                  hover:bg-emerald-700
                  sm:flex-1 cursor-pointer
                "
              >
                {nextLabel}
              </Button>
            )}
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SuccessMessage;
