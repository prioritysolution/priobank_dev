"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import { useForm, useWatch } from "react-hook-form";
import * as yup from "yup";
import { Form } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import DropdownField from "@/src/common/formFields/DropdownField";
import { cn } from "@/src/lib/utils";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import InputField from "@/src/common/formFields/InputField";
import { useEffect, useRef } from "react";
import { format } from "date-fns";
import {
  clearPassbookData,
  clearCertificateData,
} from "@/src/container/printPassbook/printPassbookReducer";

interface PassBookFormData {
  option: string;
  date: string;
  lastSi?: string;
}

const PassBookForm = ({ form, onSubmit }: any) => {
  const dispatch = useDispatch();

  const handleSubmit = (data: PassBookFormData) => {
    onSubmit(data);
  };
  const formSchema: yup.ObjectSchema<PassBookFormData> = yup.object({
    option: yup.string().required("Option is required"),
    date: yup.string().required("Date is required"),
    lastSi: yup.string().required("Last SI is required"),
  });

  const formMathord = useForm<PassBookFormData>({
    resolver: yupResolver(formSchema),
    defaultValues: { option: "", date: "", lastSi: "0" },
  });

  const printType = useWatch({
    control: form.control,
    name: "type",
    defaultValue: "",
  });

  const { poliDate, lineNo } = form.watch();

  const prevPoliDate = useRef(poliDate);
  /** Last date the user picked here — search / print-log updates keep the saved line no. */
  const pickedDate = useRef<string | null>(null);

  useEffect(() => {
    if (poliDate && !isNaN(new Date(poliDate).getTime())) {
      formMathord.setValue("date", format(new Date(poliDate), "yyyy-MM-dd"));
      const changedByPicker =
        prevPoliDate.current &&
        prevPoliDate.current !== poliDate &&
        poliDate === pickedDate.current;
      if (changedByPicker) {
        formMathord.setValue("lastSi", "");
      } else {
        formMathord.setValue("lastSi", lineNo);
      }
      prevPoliDate.current = poliDate;
    }
  }, [poliDate, formMathord, lineNo]);

  const { date } = formMathord.watch();

  useEffect(() => {
    if (date && !isNaN(new Date(date).getTime())) {
      const next = format(new Date(date), "yyyy-MM-dd");
      const current = form.getValues("poliDate");
      const currentYmd =
        current && !isNaN(new Date(current).getTime())
          ? format(new Date(current), "yyyy-MM-dd")
          : "";
      if (next !== currentYmd) pickedDate.current = next;
      form.setValue("poliDate", next);
    }
  }, [date, form]);

  const optionsData = useSelector(
    (state: any) => state.printPassbookSlice.optionsData,
  );
  const passbookData = useSelector(
    (state: any) => state.printPassbookSlice.passbookData,
  );

  const isSavingsAccount =
    String(printType) === "3" ||
    Number(passbookData?.Is_Savings) === 1 ||
    Number(passbookData?.Policy_Id) >= 1000000000;

  const accountNo =
    passbookData?.Account_No ?? passbookData?.Policy_No ?? "—";

  const sections = passbookData
    ? isSavingsAccount
      ? [
          {
            label: "Account Details",
            rows: [
              { key: "Account No.", value: accountNo },
              { key: "Type", value: passbookData.Pol_Type },
              { key: "Balance", value: passbookData.Policy_Amount },
              { key: "Plan", value: passbookData.Plan_Name },
              {
                key: "Open Date",
                value: passbookData.Policy_Date
                  ? format(new Date(passbookData.Policy_Date), "dd-MM-yyyy")
                  : "—",
              },
              {
                key: "Branch",
                value: passbookData.Branch_Name
                  ? `${passbookData.Branch_Code || ""} ${passbookData.Branch_Name}`.trim()
                  : passbookData.Branch_Code,
              },
            ],
          },
          {
            label: "Member Details",
            rows: [
              { key: "Member ID", value: passbookData.Member_Code },
              { key: "Mobile", value: passbookData.Mobile },
              { key: "Name", value: passbookData.Name },
            ],
          },
          {
            label: "Collector Details",
            rows: [
              { key: "Collector ID", value: passbookData.Col_Code },
              { key: "Mobile", value: passbookData.Col_Mobile },
              { key: "Name", value: passbookData.Col_Name },
              { key: "Rank", value: passbookData.Rank_Name },
            ],
          },
        ]
      : [
          {
            label: "Policy Details",
            rows: [
              { key: "Type", value: passbookData.Pol_Type },
              { key: "Amount", value: passbookData.Policy_Amount },
              { key: "Plan", value: passbookData.Plan_Name },
            ],
          },
          {
            label: "Member Details",
            rows: [
              { key: "Member ID", value: passbookData.Member_Code },
              { key: "Mobile", value: passbookData.Mobile },
              { key: "Name", value: passbookData.Name },
            ],
          },
          {
            label: "Collector Details",
            rows: [
              { key: "Collector ID", value: passbookData.Col_Code },
              { key: "Mobile", value: passbookData.Col_Mobile },
              { key: "Name", value: passbookData.Col_Name },
              { key: "Rank", value: passbookData.Rank_Name },
            ],
          },
        ]
    : [];

  // Cleanup Redux data when component unmounts
  useEffect(() => {
    return () => {
      dispatch(clearPassbookData());
      dispatch(clearCertificateData());
    };
  }, [dispatch]);

  return (
    <Form {...formMathord}>
      <form
        onSubmit={formMathord.handleSubmit(handleSubmit)}
        className="w-full space-y-4"
        autoComplete="off"
      >
        {/* Summary card */}
        {passbookData && (
          <div className="bg-white border border-slate-200/70 rounded-xl shadow-sm overflow-hidden">
            {/* Card header */}
            <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/60">
              <p className="text-[11px] font-semibold tracking-widest uppercase text-slate-400">
                {isSavingsAccount ? "Account Summary" : "Policy Summary"}
              </p>
            </div>

            {/* Data grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
              {sections.map((section) => (
                <div key={section.label} className="px-5 py-4 space-y-3">
                  <p className="text-[11px] font-semibold tracking-widest uppercase text-slate-400 pb-2 border-b border-slate-100">
                    {section.label}
                  </p>
                  <div className="space-y-2">
                    {section.rows.map(({ key, value }) => (
                      <div
                        key={key}
                        className="flex justify-between items-baseline gap-3"
                      >
                        <span className="text-xs text-slate-500 shrink-0">
                          {key}
                        </span>
                        <span className="text-xs font-medium text-slate-800 text-right truncate max-w-[140px]">
                          {value || "—"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* section field */}
            <div className="rounded-xl border border-border/40 bg-background overflow-hidden">
              {/* Optional header strip */}
              {passbookData.Last_Line_No && (
                <p className="px-4 py-2 border-b border-border/40 bg-slate-50/60 text-red-500">
                  Passbook Already Issued
                </p>
              )}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-border/40">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                <span className="text-[11px] font-medium tracking-wide uppercase text-muted-foreground">
                  Details
                </span>
              </div>

              <div className="p-4">
                <div
                  className={cn(
                    "grid gap-3 items-end",
                    "grid-cols-1", // mobile: stack
                    "sm:grid-cols-2", // tablet: 2-col fields + wrap
                    "lg:grid-cols-[1fr_1fr_1fr_auto]", // desktop: all inline
                  )}
                >
                  {/* <div className="flex flex-col gap-2"> */}
                  <div>
                    <DropdownField
                      label="Print Type"
                      control={formMathord.control}
                      name="option"
                      options={optionsData}
                      optionLabelKey="Opt_Description"
                      optionValueKey="Opt_Code"
                      isRequired
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <DatePicker
                      control={formMathord.control}
                      name="date"
                      label="Last Print Date"
                      isRequired={true}
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <InputField
                      control={formMathord.control}
                      name="lastSi"
                      label="Last Line No"
                      type="number"
                      isRequired={true}
                    />
                  </div>
                  {/* </div> */}

                  <Button
                    type="submit"
                    className={cn(
                      "h-9 px-4 gap-1.5 text-[13px] font-medium rounded-lg",
                      "bg-blue-600 hover:bg-blue-700 active:scale-[0.97] text-white",
                      "transition-all duration-150 w-full sm:w-auto",
                    )}
                  >
                    Next
                    <ArrowRight className="h-3 w-3 shrink-0" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </form>
    </Form>
  );
};

export default PassBookForm;
