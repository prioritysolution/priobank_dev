import { Button } from "@/src/components/ui/button";
import { Form } from "@/src/components/ui/form";
import React from "react";
import { IoSearch } from "react-icons/io5";

import InputField from "@/src/common/formFields/InputField";

const AccountPassbookSearchForm = ({
  form,
  handleSelectClick,
  dialougeOpen,
  setDialougeOpen,
}: {
  form: any;
  handleSelectClick: () => void;
  dialougeOpen: boolean;
  setDialougeOpen: (open: boolean) => void;
}) => {
  return (
    <Form {...form}>
      <div className="flex gap-2 items-end">
        <div className="flex-1">
          <InputField
            control={form.control}
            name="accountNumber"
            placeholder="Enter account number"
            label="Account Number"
          />
        </div>
        <Button
          type="button"
          onClick={handleSelectClick}
          className="px-4 py-2 h-10"
        >
          <IoSearch className="w-4 h-4" />
        </Button>
      </div>
    </Form>
  );
};

export default AccountPassbookSearchForm;
