"use client";

import { LoginComponent } from "@/src/components/auth/login";
// import LoginComponent from "@/components/auth/login";
import { useLoginHooks } from "./Hooks";
import { useEffect } from "react";

const LoginContainer = () => {
  const {
    formMethods,
    getLoginFinYearAPICALL,
    getActiveBranchAPICALL,
    handleLoginSubmit,
  } = useLoginHooks();

  useEffect(() => {
    getLoginFinYearAPICALL();
    getActiveBranchAPICALL();
  }, []);

  return (
    <LoginComponent form={formMethods} handleLoginSubmit={handleLoginSubmit} />
  );
};

export default LoginContainer;
