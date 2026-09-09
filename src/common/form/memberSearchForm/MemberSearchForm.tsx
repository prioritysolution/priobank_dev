"use client";

import { Button } from "@/src/components/ui/button";
import { IoSearch } from "react-icons/io5";
import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import { useSelector } from "react-redux";
import { useMemberSearchForm } from "./Hooks";
import { useEffect } from "react";

const MemberSearchForm = ({ form, handleSubmit }: any) => {
  const onSearch = () => {
    const values = form.getValues();
    handleSubmit(values);
  };

  return (
    <div className="w-full">
      <div className="grid grid-cols-[1fr_auto] items-end gap-2.5">
        <InputField
          control={form.control}
          name="keyword"
          label="Search Text"
          placeholder="Enter Keyword"
        />
        <Button type="button" onClick={onSearch} className="h-9 px-5">
          <IoSearch className="w-3.5 h-3.5 shrink-0" />
          <span>Search</span>
        </Button>
      </div>
    </div>
  );
};

export default MemberSearchForm;
