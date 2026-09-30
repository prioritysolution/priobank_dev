import { Button } from "@/src/components/ui/button";
import { Form } from "@/src/components/ui/form";
import React, { useEffect } from "react";
import { IoSearch } from "react-icons/io5";

import InputField from "@/src/common/formFields/InputField";
import IntroducerSearchDialog from "./IntroducerSearchDialog";

const IntroducerSearchFormInput = ({
  formMethod,
  name,
  onOpenModal,
  setonOpenModal,
  isRequired = false,
  onSelectAgent,
}: {
  formMethod: any;
  name: string;
  onOpenModal: boolean;
  setonOpenModal: (value: boolean) => void;
  isRequired?: boolean;
  onSelectAgent?: (data: any) => void;
}) => {
  const handleSelectData = (data: any) => {
    formMethod.setValue(name, data.Agent_Code);
    onSelectAgent?.(data);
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
              label="Introducer Code"
              isUpper={true}
              placeholder="Enter Introducer Code"
              isBlurUpdate
              isRequired={isRequired}
            />
          </div>

          {/* Button hugs its content width on sm+, full width on xs */}
          <Button
            type="button"
            variant="outline"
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
            <span className="md:hidden ">Search</span>
          </Button>
        </div>
      </Form>

      <IntroducerSearchDialog
        isMemberModalOpen={onOpenModal}
        setIsMemberModalOpen={setonOpenModal}
        handleSelectData={handleSelectData}
      />
    </div>
  );
};

export default IntroducerSearchFormInput;
