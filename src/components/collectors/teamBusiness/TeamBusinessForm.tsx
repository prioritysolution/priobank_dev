


"use client";

import { Form } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";

import {
  Eye,
  CalendarDays,
  Loader2,
  UserRound,
} from "lucide-react";

import IntroducerSearchFormInput from "@/src/common/form/IntroducerSearchForm";

import { useState } from "react";

import { DatePicker } from "@/src/common/formFields/DatePicker";

import { cn } from "@/src/lib/utils";

interface TeamBusinessFormProps {
  form: any;
  onSubmit: (data: any) => void;
  loading?: boolean;
  onAgentSelect?: (agent: any) => void;
}

const TeamBusinessForm = ({
  form,
  onSubmit,
  loading = false,
  onAgentSelect,
}: TeamBusinessFormProps) => {
  const [onOpenModal, setonOpenModal] =
    useState(false);

  const errors =
    form?.formState?.errors || {};

  const hasErrors =
    Object.keys(errors).length > 0;

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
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
          ================================================== */}


          {/* ==================================================
              FORM BODY
          ================================================== */}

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
                gap-3
                md:grid-cols-2
                xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1fr)_auto]
                xl:items-end
              "
            >
              {/* =================================================
                  AGENT CODE
              ================================================= */}

              <div className="min-w-0">
                <div
                  className="
                    mb-1.5
                    flex
                    items-center
                    gap-1.5
                  "
                >
                  <UserRound
                    className="
                      h-3.5
                      w-3.5
                      text-slate-400
                    "
                  />

                  <span
                    className="
                      text-[11px]
                      font-semibold
                      text-slate-600
                    "
                  >
                    Agent
                  </span>

                  <span
                    className="
                      text-[10px]
                      text-red-500
                    "
                  >
                    *
                  </span>
                </div>

                <IntroducerSearchFormInput
                  formMethod={form}
                  name="agentCode"
                  onOpenModal={onOpenModal}
                  setonOpenModal={setonOpenModal}
                  isRequired
                  onSelectAgent={onAgentSelect}
                />
              </div>

              {/* =================================================
                  FROM DATE
              ================================================= */}

              <div className="min-w-0">
                <DatePicker
                  control={form.control}
                  name="fromDate"
                  label="From date"
                />
              </div>

              {/* =================================================
                  TO DATE
              ================================================= */}

              <div className="min-w-0">
                <DatePicker
                  control={form.control}
                  name="toDate"
                  label="To date"
                />
              </div>

              {/* =================================================
                  ACTION
              ================================================= */}

              <div
                className="
                  flex
                  min-w-0
                  items-end
                  md:col-span-2
                  xl:col-span-1
                "
              >
                <Button
                  type="submit"
                  disabled={loading}
                  aria-label="View Team Business"
                  className={cn(
                    `
                      h-10
                      w-full
                      rounded-lg
                      px-5
                      text-xs
                      font-semibold
                      shadow-sm
                      transition-all
                      duration-150
                    `,
                    `
                      bg-blue-600
                      text-white
                      hover:bg-blue-700
                      hover:shadow-md
                      active:bg-blue-800
                    `,
                    `
                      disabled:cursor-not-allowed
                      disabled:opacity-60
                    `,
                    `
                      sm:text-sm
                      xl:w-auto
                      xl:min-w-[130px]
                    `,
                  )}
                >
                  {loading ? (
                    <>
                      <Loader2
                        className="
                          mr-2
                          h-4 w-4
                          shrink-0
                          animate-spin
                        "
                      />

                      <span>
                        Loading...
                      </span>
                    </>
                  ) : (
                    <>
                      <Eye
                        className="
                          mr-2
                          h-4 w-4
                          shrink-0
                        "
                      />

                      <span>
                        Load Team Report
                      </span>
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* ==================================================
                VALIDATION MESSAGE
            ================================================== */}

            {hasErrors && (
              <div
                className="
                  mt-3
                  flex
                  items-start
                  gap-2
                  rounded-lg
                  border border-red-100
                  bg-red-50
                  px-3 py-2.5
                "
              >
                <span
                  className="
                    mt-1.5
                    h-1.5 w-1.5
                    shrink-0
                    rounded-full
                    bg-red-500
                  "
                />

                <p
                  className="
                    text-xs
                    leading-4
                    text-red-600
                  "
                >
                  Please correct the highlighted
                  fields before viewing the report.
                </p>
              </div>
            )}

            {/* ==================================================
                FOOTER HINT
            ================================================== */}

            {!hasErrors && (
              <div
                className="
                  mt-4
                  flex
                  items-start
                  gap-2
                  border-t
                  border-slate-100
                  pt-2.5
                "
              >
                <span
                  className="
                    mt-1.5
                    h-1.5 w-1.5
                    shrink-0
                    rounded-full
                    bg-blue-500
                  "
                />

                <p
                  className="
                    text-[11px]
                    leading-4
                    text-slate-400
                  "
                >
                  Select an agent and date range,
                  then click{" "}
                  <span className="font-medium text-slate-500">
                    Load Team Report
                  </span>{" "}
                  to load the team hierarchy and
                  business details.
                </p>
              </div>
            )}
          </div>
        </div>
      </form>
    </Form>
  );
};

export default TeamBusinessForm;