"use client";

import {
  useEffect,
  useRef,
} from "react";

import {
  useReceiptPaymentSummery,
} from "./Hooks";

import ReceiptPaymentSummeryComponent from "@/src/components/accountingReports/receiptPaymentSummery";


const ReceiptPaymentSummeryContainer =
  () => {

    const {
      form,
      onSubmit,
      getOperateBranchApiCall,
      orgBranchId,
      loading,
      resetForm,
    } =
      useReceiptPaymentSummery();


    const initialLoad =
      useRef(true);


    useEffect(() => {

      if (
        orgBranchId === null
      ) {
        return;
      }


      const branchId =
        orgBranchId.toString();


      /* -------------------------------------------
         Load branch list
      ------------------------------------------- */

      getOperateBranchApiCall(
        branchId
      );


      /* -------------------------------------------
         Set logged-in branch
      ------------------------------------------- */

      form.setValue(
        "branchId",
        branchId,
        {
          shouldValidate: false,
          shouldDirty: false,
        }
      );


      /* -------------------------------------------
         Initial report
      ------------------------------------------- */

      if (
        initialLoad.current
      ) {

        const values =
          form.getValues();


        onSubmit({
          ...values,
          branchId,
        });


        initialLoad.current =
          false;
      }

    }, [
      orgBranchId,
    ]);


    return (

      <ReceiptPaymentSummeryComponent
        form={form}
        onSubmit={onSubmit}
        loading={loading}
        resetForm={resetForm}
      />

    );
  };


export default ReceiptPaymentSummeryContainer;