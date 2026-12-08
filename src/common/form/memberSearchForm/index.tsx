import { Button } from "@/src/components/ui/button";
import { Form } from "@/src/components/ui/form";
import React, { useEffect } from "react";
import { IoSearch } from "react-icons/io5";

import MemberSearchDialog from "./MemberSearchDialog";
import { useMemberSearchForm } from "./Hooks";
import InputField from "@/src/common/formFields/InputField";

const MemberSearchFormInput = ({
  formMethod,
  name,
  onOpenModal,
  setonOpenModal,
  isRequired = false,
  label = "Member No",
  disabled = false,
}: {
  formMethod: any;
  name: string;
  onOpenModal: boolean;
  setonOpenModal: (value: boolean) => void;
  isRequired?: boolean;
  label?: string;
  disabled?: boolean;
}) => {
  const handleSelectData = (data: any) => {
    // console.log("Selected member:", data);
    formMethod.setValue(name, data.Member_Code);
    setonOpenModal(false);
  };

  return (
    <div className="w-full">
      <Form {...formMethod}>
        <div
          className="
          grid
          grid-cols-1
          sm:grid-cols-[1fr_auto]
          items-end
          gap-2
        "
        >
          {/* Input takes all available space */}
          <div className="min-w-0">
            <InputField
              control={formMethod.control}
              name={name}
              label={label}
              placeholder="Enter member number"
              isBlurUpdate
              isRequired={isRequired}
              isUpper={true}
              disabled={disabled}
            />
          </div>

          {/* Button hugs its content width on sm+, full width on xs */}
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            onClick={() => setonOpenModal(true)}
            className="
              h-10
              w-full
              sm:w-auto
              px-4
              flex items-center justify-center gap-2
              whitespace-nowrap
              shrink-0
            "
          >
            <IoSearch className="h-3.5 w-3.5" />
            {/* Search */}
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

export default MemberSearchFormInput;
