"use client";

import { useState } from "react";
import { IoSearch } from "react-icons/io5";
import InputField from "@/src/common/formFields/InputField";
import { Button } from "@/src/components/ui/button";
import AccountSearchDialog, {
  type DepositAccountRow,
} from "@/src/components/depositServices/AccountSearchDialog";
import { cn } from "@/src/lib/utils";

type Props = {
  formMethod: any;
  name?: string;
  label?: string;
  placeholder?: string;
  isRequired?: boolean;
  className?: string;
  /** Called after Account_No is written to the form field */
  onSelect?: (row: DepositAccountRow) => void;
};

const AccountSearchFormInput = ({
  formMethod,
  name = "accountNo",
  label = "Account No.",
  placeholder = "Enter account number",
  isRequired = false,
  className,
  onSelect,
}: Props) => {
  const [open, setOpen] = useState(false);

  const handleSelect = (row: DepositAccountRow) => {
    const accountNo = String(row.Account_No ?? "").trim();
    if (accountNo) {
      formMethod.setValue(name, accountNo, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
    onSelect?.(row);
    setOpen(false);
  };

  return (
    <>
      <div className={cn("flex min-w-0 w-full items-end gap-2", className)}>
        <InputField
          control={formMethod.control}
          name={name}
          label={label}
          placeholder={placeholder}
          isRequired={isRequired}
          digitsOnly
          formItemClassName="min-w-0 flex-1"
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => setOpen(true)}
          title="Search account"
          className="mb-0.5 h-10 w-10 shrink-0 border-[#d0e4f5] bg-white p-0 hover:border-[#1560bd] hover:bg-[#eaf3ff]"
        >
          <IoSearch className="h-4 w-4 text-[#1560bd]" />
        </Button>
      </div>

      <AccountSearchDialog
        open={open}
        setOpen={setOpen}
        onSelect={handleSelect}
      />
    </>
  );
};

export default AccountSearchFormInput;
export type { DepositAccountRow };
