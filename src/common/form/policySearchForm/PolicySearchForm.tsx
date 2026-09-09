"use client";

import { Button } from "@/src/components/ui/button";
import { IoSearch } from "react-icons/io5";
import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import { useSelector } from "react-redux";
// import { useMemberSearchForm } from "./Hooks";
import { useEffect } from "react";
import { usePolicySearchForm } from "./Hooks";

const PolicySearchForm = ({ form, handleSubmit }: any) => {
  const PolicyType = useSelector(
    (state: any) => state.PolicySearchFormSlice.PolicyType,
  );
  const policyPlan = useSelector(
    (state: any) => state.PolicySearchFormSlice.policyPlan,
  );
  const OperateBranch = useSelector(
    (state: any) => state.PolicySearchFormSlice.OperateBranch,
  );

  const { policyPlanApiCall } = usePolicySearchForm();

  const onSearch = () => {
    const values = form.getValues();
    console.log("onSearch=", values);
    handleSubmit(values);
  };

  const { dipoliType } = form?.watch() || {};

  useEffect(() => {
    if (dipoliType) {
      policyPlanApiCall(dipoliType);
    }
  }, [dipoliType, policyPlanApiCall]);

  return (
    <div className="w-full">
      {/* Filters: 1 col → 2 col (sm) → 4 col (lg) */}
      {/* grid-cols-1 sm:grid-cols-2*/}
      <div className="grid grid-cols-2  lg:grid-cols-4 gap-2.5 sm:gap-3">
        <DropdownField
          control={form.control}
          name="dipoliType"
          label="Policy Type"
          options={PolicyType}
          optionLabelKey="Opt_Description"
          optionValueKey="Opt_Code"
          isSearch
          sortValue="Opt_Code"
        />
        <DropdownField
          control={form.control}
          name="diPlan"
          label="Plan"
          options={policyPlan}
          optionLabelKey="Plan_Name"
          optionValueKey="Plan_Id"
          isSearch
          sortValue="Plan_Id"
        />
        <DropdownField
          control={form.control}
          name="diBranch"
          label="Branch"
          options={OperateBranch}
          optionLabelKey="Branch_Name"
          optionValueKey="Branch_Id"
          isSearch
          sortValue="Branch_Id"
        />
        <InputField
          control={form.control}
          name="disearch"
          label="Search Text"
          placeholder="Name, policy no, mobile…"
          // className="h-9 text-[12.5px] border-[#d0e4f5] rounded-xl focus:border-[#1560bd] transition-colors"
        />
      </div>

      {/* Search button: always right-aligned */}
      <div className="flex justify-end mt-3">
        {/* flex items-center gap-2 w-full sm:w-auto justify-center */}
        <Button type="button" onClick={onSearch} className="h-9 px-5 ">
          <IoSearch className="w-3.5 h-3.5 shrink-0" />
          <span>Search</span>
        </Button>
      </div>
    </div>
  );
};

export default PolicySearchForm;
