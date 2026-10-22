"use client";

import { useEffect } from "react";
import { useDispatch } from "react-redux";
import EligiblePayoutListComponent from "@/src/components/collectors/eligiblePayoutList";
import { useEligiblePayoutList } from "./Hooks";
import { clearEligiblePayoutRows } from "./EligiblePayoutReducer";

const EligiblePayoutListContainer = () => {
  const dispatch = useDispatch();
  const state = useEligiblePayoutList();
  const { orgBranchId, loadMasters } = state;

  useEffect(() => {
    if (orgBranchId) loadMasters(String(orgBranchId));
  }, [orgBranchId, loadMasters]);

  useEffect(() => {
    return () => {
      dispatch(clearEligiblePayoutRows());
    };
  }, [dispatch]);

  return <EligiblePayoutListComponent state={state} />;
};

export default EligiblePayoutListContainer;
