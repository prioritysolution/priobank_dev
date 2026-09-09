import { Form } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";
import { PendingFormProps } from "@/src/container/members/pending/PendingTypes";
import { ArrowBigRight, Search } from "lucide-react";
import IntroducerSearchFormInput from "@/src/common/form/IntroducerSearchForm";
import { useState } from "react";

const ApprovedForm = ({ form, onSubmit }: PendingFormProps) => {
  const [onOpenModal, setonOpenModal] = useState(false);

  const handleSubmit = (data: any) => {
    onSubmit(data);
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="w-full"
        autoComplete="off"
      >
        <div className="w-full bg-white border border-zinc-200 rounded-xl p-3 sm:p-4">
          <div className="flex gap-3 sm:gap-4 items-center lg:w-2/3">
            <div className="flex-1">
              <IntroducerSearchFormInput
                formMethod={form}
                name="agentCode"
                onOpenModal={onOpenModal}
                setonOpenModal={setonOpenModal}
                // className="pl-8"
                isRequired
              />
            </div>

            <Button
              type="submit"
              className="mt-8 cursor-pointer flex items-center gap-2 h-9 px-5 text-sm font-semibold bg-blue-600 hover:bg-blue-700 active:scale-95 text-white transition-all duration-150"
            >
              View
              <ArrowBigRight />
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
};

export default ApprovedForm;
