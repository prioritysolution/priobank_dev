import { Button } from "@/src/components/ui/button";
import { Form } from "@/src/components/ui/form";
import React, { useEffect } from "react";
import { IoSearch } from "react-icons/io5";

import MemberSearchDialog from "./PolicySearchDialog";
// import { useMemberSearchForm } from "./Hooks";
import InputField from "@/src/common/formFields/InputField";
import { PolicySearchMode, usePolicySearchForm } from "./Hooks";

const PolicySearchFormInput = ({
  formMethod,
  name,
  onOpenModal,
  setonOpenModal,
  isRequired = false,
  searchMode = "active",
}: {
  formMethod: any;
  name: string;
  onOpenModal: boolean;
  setonOpenModal: (value: boolean) => void;
  isRequired?: boolean;
  searchMode?: PolicySearchMode;
}) => {
  const handleSelectData = (data: any) => {
    formMethod.setValue(name, data.Policy_No);
    setonOpenModal(false);
  };

  const { getPolicyTypeApiCall, getOperateBranchApiCall, orgBranchId } =
    usePolicySearchForm(searchMode);

  useEffect(() => {
    getPolicyTypeApiCall();
  }, [getPolicyTypeApiCall]);

  useEffect(() => {
    if (orgBranchId) {
      getOperateBranchApiCall(orgBranchId.toString());
    }
  }, [orgBranchId, getOperateBranchApiCall]);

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
              label="Policy Number"
              placeholder="e.g. POL-2024-00123"
              isBlurUpdate
              isRequired={isRequired}
              isUpper={true}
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
            {/* Search */}
          </Button>
        </div>
      </Form>

      <MemberSearchDialog
        isMemberModalOpen={onOpenModal}
        setIsMemberModalOpen={setonOpenModal}
        handleSelectData={handleSelectData}
        searchMode={searchMode}
      />
    </div>
  );
};

export default PolicySearchFormInput;
