"use client";

import { Form } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";

import {
  RotateCcw,
  Search,
  Loader2,
  Filter,
} from "lucide-react";

import { DatePicker } from "@/src/common/formFields/DatePicker";

import DropdownField from "@/src/common/formFields/DropdownField";

import { useSelector } from "react-redux";


const EMPTY_ARRAY: any[] = [];


const ReceiptPaymentSummeryForm = ({
  form,
  onSubmit,
  loading,
  resetForm,
}: any) => {


  /* ==========================================================
     BRANCH OPTIONS
  ========================================================== */

  const branchOptions =
    useSelector(
      (state: any) =>
        state
          .receiptPaymentSummerySlice
          ?.operateBranch ||
        EMPTY_ARRAY
    );


  /* ==========================================================
     VALIDATION STATE
  ========================================================== */

  const errors =
    form.formState.errors || {};

  const hasErrors =
    Object.keys(errors).length > 0;


  return (
    <Form {...form}>

      <form
        onSubmit={form.handleSubmit(
          onSubmit
        )}
        className="w-full"
        autoComplete="off"
        noValidate
      >

        <div
          className="
            w-full
            overflow-hidden
            rounded-xl
            border border-slate-200
            bg-white
            shadow-sm
          "
        >

          {/* ==================================================
              HEADER
          =================================================== */}

          <div
            className="
              flex
              items-center
              gap-3
              border-b border-slate-200
              bg-slate-50/60
              px-4 py-3
              sm:px-5
            "
          >

            <div
              className="
                flex
                h-9 w-9
                shrink-0
                items-center
                justify-center
                rounded-lg
                border border-blue-100
                bg-blue-50
                text-blue-600
              "
            >

              <Filter className="h-4 w-4" />

            </div>


            <div className="min-w-0">

              <h2
                className="
                  text-sm
                  font-semibold
                  leading-5
                  text-slate-800
                "
              >
                Report Filters
              </h2>


              <p
                className="
                  mt-0.5
                  text-[11px]
                  leading-4
                  text-slate-500
                  sm:text-xs
                "
              >
                Select branch and reporting period
              </p>

            </div>

          </div>


          {/* ==================================================
              FORM BODY
          =================================================== */}

          <div
            className="
              px-4 py-4
              sm:px-5 sm:py-5
            "
          >

            <div
              className="
                grid
                grid-cols-1
                gap-4
                md:grid-cols-2
                xl:grid-cols-4
                xl:items-end
              "
            >

              {/* ==============================================
                  FROM DATE
              =============================================== */}

              <div className="min-w-0">

                <DatePicker
                  control={form.control}
                  name="fromDate"
                  label="From Date"
                />

              </div>


              {/* ==============================================
                  TO DATE
              =============================================== */}

              <div className="min-w-0">

                <DatePicker
                  control={form.control}
                  name="toDate"
                  label="To Date"
                />

              </div>


              {/* ==============================================
                  BRANCH
              =============================================== */}

              <div className="min-w-0">

                <DropdownField
                  control={form.control}
                  name="branchId"
                  label="Branch"
                  options={branchOptions}
                  optionLabelKey="Branch_Name"
                  sortValue="Branch_Id"
                  isSearch={true}
                />

              </div>


              {/* ==============================================
                  ACTION BUTTONS
              =============================================== */}

              <div
                className="
                  flex
                  w-full
                  min-w-0
                  items-end
                  gap-2
                  md:col-span-2
                  xl:col-span-1
                "
              >

                {/* RESET */}

                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                  disabled={loading}
                  title="Reset filters"
                  aria-label="Reset filters"
                  className="
                    h-9
                    w-9
                    shrink-0
                    rounded-lg
                    border-slate-300
                    bg-white
                    p-0
                    text-slate-600
                    shadow-sm
                    hover:bg-slate-50
                    hover:text-slate-800
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                  "
                >

                  <RotateCcw
                    className="h-4 w-4"
                  />

                  <span className="sr-only">
                    Reset
                  </span>

                </Button>


                {/* GENERATE REPORT */}

                <Button
                  type="submit"
                  disabled={loading}
                  className="
                    h-9
                    min-w-0
                    flex-1
                    rounded-lg
                    bg-blue-600
                    px-4
                    text-xs
                    font-semibold
                    text-white
                    shadow-sm
                    hover:bg-blue-700
                    hover:shadow-md
                    active:bg-blue-800
                    disabled:cursor-not-allowed
                    disabled:opacity-70
                    sm:text-sm
                  "
                >

                  {loading ? (

                    <Loader2
                      className="
                        mr-2
                        h-4 w-4
                        shrink-0
                        animate-spin
                      "
                    />

                  ) : (

                    <Search
                      className="
                        mr-2
                        h-4 w-4
                        shrink-0
                      "
                    />

                  )}


                  <span className="truncate">

                    {loading
                      ? "Loading..."
                      : "Generate Report"}

                  </span>

                </Button>

              </div>

            </div>


            {/* =================================================
                GENERAL VALIDATION MESSAGE
            ================================================== */}

            {hasErrors && (

              <div
                className="
                  mt-4
                  flex
                  items-start
                  gap-2
                  rounded-lg
                  border border-amber-200
                  bg-amber-50
                  px-3 py-2.5
                "
              >

                <span
                  className="
                    mt-1
                    h-1.5 w-1.5
                    shrink-0
                    rounded-full
                    bg-amber-500
                  "
                />

                <p
                  className="
                    text-xs
                    leading-4
                    text-amber-700
                  "
                >
                  Please review the highlighted
                  fields before generating the report.
                </p>

              </div>

            )}

          </div>

        </div>

      </form>

    </Form>
  );
};


export default ReceiptPaymentSummeryForm;