"use client";

import { Button } from "@/src/components/ui/button";
import { Form } from "@/src/components/ui/form";
import { IoSearch } from "react-icons/io5";
import InputField from "@/src/common/formFields/InputField";
import MemberSearchDialog from "@/src/common/form/memberSearchForm/MemberSearchDialog";

const ApplSearchFormInput = ({
  formMethod,
  name,
  onOpenModal,
  setonOpenModal,
  isRequired = false,
  label = "Member No.",
}: {
  formMethod: any;
  name: string;
  onOpenModal: boolean;
  setonOpenModal: (value: boolean) => void;
  excludeApplNos?: string[];
  isRequired?: boolean;
  label?: string;
}) => {
  const handleSelectData = (data: any) => {
    formMethod.setValue(name, String(data?.Member_Code || "").trim(), {
      shouldDirty: true,
      shouldValidate: true,
    });
    setonOpenModal(false);
  };

  return (
    <div className="w-full">
      <Form {...formMethod}>
        <div className="grid grid-cols-1 items-end gap-2 sm:grid-cols-[1fr_auto]">
          <div className="min-w-0">
            <InputField
              control={formMethod.control}
              name={name}
              label={label}
              placeholder="Enter member number"
              isBlurUpdate
              isRequired={isRequired}
              isUpper
            />
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => setonOpenModal(true)}
            className="flex h-10 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap px-4 sm:w-auto"
          >
            <IoSearch className="h-3.5 w-3.5" />
          </Button>
        </div>
      </Form>

      <MemberSearchDialog
        isMemberModalOpen={onOpenModal}
        setIsMemberModalOpen={setonOpenModal}
        handleSelectData={handleSelectData}
      />
    </div>
  );
};

export default ApplSearchFormInput;
