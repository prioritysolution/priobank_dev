"use client";
import { useSelector } from "react-redux";
import { useWatch } from "react-hook-form";
import { ScrollArea } from "../ui/scroll-area";
import ApprovedForm from "./approvedForm";
import PreviewReport from "./PreviewReport";
import PassBookForm from "./passBookForm";
import PassbookPrintDialog from "./PassbookPrintDialog";
import { PageHeader } from "@/src/components/shared";

const PrintPassbookComponent = ({
  form,
  onSubmit,
  certificateOpen,
  setCertificateOpen,
  handlePassbook,
  printDialogProps,
}: {
  form: any;
  onSubmit: any;
  certificateOpen: boolean;
  setCertificateOpen: (open: boolean) => void;
  handlePassbook: (data: any) => void;
  printDialogProps: any;
}) => {
  const certificateData = useSelector(
    (state: any) => state.printPassbookSlice.certificateData,
  );

  const type = useWatch({
    control: form.control,
    name: "type",
    defaultValue: "1",
  });

  return (
    <div className="w-full h-full flex justify-between bg-[#fefefe] rounded-lg">
      <div className="flex flex-col justify-start rounded-lg border-2 p-2 w-full gap-5 overflow-hidden">
        <PageHeader title="Print Passbook" />
        <ScrollArea className="w-full ">
          <div className="flex flex-col flex-1  gap-4">
            <ApprovedForm form={form} onSubmit={onSubmit} />
          </div>
          {/* Passbook form — policy (1) and SB/Current (3); same print dialog / PushLog */}
          {(type === "1" || type === "3") && (
            <div className="mt-4">
              <PassBookForm form={form} onSubmit={handlePassbook} />
            </div>
          )}
        </ScrollArea>
      </div>

      {certificateData && (
        <PreviewReport
          openDialog={certificateOpen}
          setOpenDialog={setCertificateOpen}
          data={certificateData}
        />
      )}

      <PassbookPrintDialog {...printDialogProps} />
    </div>
  );
};

export default PrintPassbookComponent;
