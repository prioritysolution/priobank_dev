"use client";

import React, { useEffect } from "react";
import { useDesignation } from "./Hooks";
import DesignationComponent from "@/src/components/branches/designation";

const DesignationContainer = () => {
  const {
    form,
    getDegListApiCall,
    handeladdNewDegApiCall,
    handelupdateDegApiCall,
  } = useDesignation();

  useEffect(() => {
    getDegListApiCall();
  }, []);

  return (
    <DesignationComponent
      form={form}
      handeladdNewDegApiCall={handeladdNewDegApiCall}
      handelupdateDegApiCall={handelupdateDegApiCall}
    />
  );
};

export default DesignationContainer;
