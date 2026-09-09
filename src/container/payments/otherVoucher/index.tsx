"use client";
import OtherVoucherComponent from "@/src/components/payments/otherVoucher";
import { useOtherVoucherHook } from "./Hooks";
import { useEffect } from "react";

const OtherVoucherContainer = () => {
  const { form, getVouchTypeApiCall, getPurposeApiCall, onSubmit } =
    useOtherVoucherHook();

  useEffect(() => {
    getVouchTypeApiCall();
    getPurposeApiCall();
  }, []);

  return <OtherVoucherComponent form={form} onSubmit={onSubmit} />;
};

export default OtherVoucherContainer;
