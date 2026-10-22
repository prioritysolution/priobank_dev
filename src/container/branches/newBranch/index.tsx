"use client";

import NewBranchComponent from "@/src/components/branches/newBranch";
import { useNewBranch } from "./Hooks";
import { useEffect } from "react";

const NewBranchContainer = () => {
  const {
    form,
    getBranchListApiCall,
    getStateListApiCall,
    getDistListApiCall,
    orgBranchId,
    hendeladdBranchApiCall,
    hendelupdateBranchApiCall,
    deleteBranchApiCall,
  } = useNewBranch();

  useEffect(() => {
    if (orgBranchId) {
      getBranchListApiCall(orgBranchId.toString());
    }
    getStateListApiCall();
  }, [orgBranchId]);

  const { stateId } = form.watch();

  useEffect(() => {
    if (stateId) {
      getDistListApiCall(stateId);
    }
    form.setValue("districtId", "");
  }, [stateId]);

  return (
    <NewBranchComponent
      form={form}
      hendeladdBranchApiCall={hendeladdBranchApiCall}
      hendelupdateBranchApiCall={hendelupdateBranchApiCall}
      getDistListApiCall={getDistListApiCall}
      deleteBranchApiCall={deleteBranchApiCall}
    />
  );
};

export default NewBranchContainer;
