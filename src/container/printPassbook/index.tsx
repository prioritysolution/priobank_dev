"use client";

import { useEffect } from "react";
import { usePrintPassbook } from "./Hooks";
import PrintPassbookComponent from "@/src/components/printPassbook";

const PrintPassbookContainer = () => {
  const {
    form,
    onSubmit,
    certificateOpen,
    setCertificateOpen,
    getConfigApiCall,
    getOptionsApiCall,
    handlePassbook,
    printDialogProps,
    getTransDataApiCall,
    pushLogApiCall,
  } = usePrintPassbook();

  const { type, poliId, poliDate, Last_Trans_Sl } = form.watch();

  // Passbook + SB/Current share GetConfig / GetOptions (Opt_Grp_Id = 20)
  useEffect(() => {
    if (type === "1" || type === "3") {
      getOptionsApiCall();
      getConfigApiCall();
    }
  }, [type]);

  useEffect(() => {
    if (poliId && poliDate) {
      getTransDataApiCall(poliId, poliDate);
    }
  }, [poliId, poliDate]);

  return (
    <PrintPassbookComponent
      form={form}
      onSubmit={onSubmit}
      certificateOpen={certificateOpen}
      setCertificateOpen={setCertificateOpen}
      handlePassbook={handlePassbook}
      printDialogProps={printDialogProps}
    />
  );
};

export default PrintPassbookContainer;
