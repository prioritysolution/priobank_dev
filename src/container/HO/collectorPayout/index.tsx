"use client";

import CollectorPayoutComponent from "@/src/components/HO/collectorPayout";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CollectorPayoutHooks } from "./Hooks";

const CollectorPayoutContainer = () => {
  const {
    form,
    onSubmit,
    getPayoutDetailsApiCall,
    getAgentPayoutListApiCall,
    handelpostAgentPayoutApiCall,
    deleteAgentPayoutApiCall,
    getOperateBranchApiCall,
    getPayoutYearsApiCall,
    orgBranchId,
  } = CollectorPayoutHooks();

  const [initialLoaded, setInitialLoaded] = useState(false);

  useEffect(() => {
    if (orgBranchId && !initialLoaded) {
      getAgentPayoutListApiCall(orgBranchId.toString(), "", "1");
      getOperateBranchApiCall(orgBranchId.toString());
      getPayoutYearsApiCall();
      setInitialLoaded(true);
    }
  }, [orgBranchId, initialLoaded]);

  return (
    <CollectorPayoutComponent
      form={form}
      onSubmit={onSubmit}
      getAgentPayoutListApiCall={getAgentPayoutListApiCall}
      handelpostAgentPayoutApiCall={handelpostAgentPayoutApiCall}
      deleteAgentPayoutApiCall={deleteAgentPayoutApiCall}
      getPayoutDetailsApiCall={getPayoutDetailsApiCall}
    />
  );
};

export default CollectorPayoutContainer;
