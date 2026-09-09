"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  FileText,
  IndianRupee,
} from "lucide-react";


interface ReceiptPaymentTableProps {
  summaryData: any;
  loading: boolean;
}


const formatCurrency = (
  amount: number | string
) => {

  return new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  ).format(
    Number(amount) || 0
  );
};


const ReceiptPaymentTable = ({
  summaryData,
  loading,
}: ReceiptPaymentTableProps) => {

  const receipts =
    summaryData?.receipts || [];

  const payments =
    summaryData?.payments || [];

  const totals =
    summaryData?.totals || {};


  /* ==========================================================
     EMPTY STATE
  ========================================================== */

  if (
    !loading &&
    !summaryData
  ) {

    return (

      <div
        className="
          flex
          min-h-[260px]
          items-center
          justify-center
          rounded-xl
          border border-slate-200
          bg-white
          shadow-sm
        "
      >

        <div className="text-center">

          <div
            className="
              mx-auto
              flex
              h-12 w-12
              items-center
              justify-center
              rounded-xl
              bg-slate-50
              text-slate-400
            "
          >

            <FileText
              className="h-5 w-5"
            />

          </div>


          <p
            className="
              mt-3
              text-sm
              font-medium
              text-slate-600
            "
          >
            No report generated
          </p>


          <p
            className="
              mt-1
              text-xs
              text-slate-400
            "
          >
            Select filters and generate
            the report.
          </p>

        </div>

      </div>
    );
  }


  /* ==========================================================
     LOADING
  ========================================================== */

  if (loading) {

    return (

      <div
        className="
          flex
          min-h-[260px]
          items-center
          justify-center
          rounded-xl
          border border-slate-200
          bg-white
          shadow-sm
        "
      >

        <div className="text-center">

          <div
            className="
              mx-auto
              h-8 w-8
              animate-spin
              rounded-full
              border-2
              border-slate-200
              border-t-blue-600
            "
          />


          <p
            className="
              mt-3
              text-sm
              font-medium
              text-slate-600
            "
          >
            Loading report...
          </p>

        </div>

      </div>
    );
  }


  return (

    <div className="space-y-4">

      {/* ======================================================
          TOTAL CARDS
      ======================================================= */}

      <div
        className="
          grid
          grid-cols-1
          gap-3
          sm:grid-cols-2
          xl:grid-cols-4
        "
      >

        {/* Receipt Cash */}

        <SummaryCard
          label="Receipt Cash"
          value={
            totals.Total_Receipt_Cash
          }
          icon={
            <ArrowDownLeft
              className="h-4 w-4"
            />
          }
          iconClass="text-emerald-600"
          valueClass="text-emerald-700"
        />


        {/* Receipt Bank */}

        <SummaryCard
          label="Receipt Bank"
          value={
            totals.Total_Receipt_Bank
          }
          icon={
            <IndianRupee
              className="h-4 w-4"
            />
          }
          iconClass="text-blue-600"
          valueClass="text-blue-700"
        />


        {/* Payment Cash */}

        <SummaryCard
          label="Payment Cash"
          value={
            totals.Total_Payment_Cash
          }
          icon={
            <ArrowUpRight
              className="h-4 w-4"
            />
          }
          iconClass="text-red-600"
          valueClass="text-red-700"
        />


        {/* Payment Bank */}

        <SummaryCard
          label="Payment Bank"
          value={
            totals.Total_Payment_Bank
          }
          icon={
            <IndianRupee
              className="h-4 w-4"
            />
          }
          iconClass="text-orange-600"
          valueClass="text-orange-700"
        />

      </div>


      {/* ======================================================
          RECEIPT + PAYMENT
      ======================================================= */}

      <div
        className="
          grid
          grid-cols-1
          gap-4
          xl:grid-cols-2
        "
      >

        <ReportSection
          title="Receipts"
          subtitle="Money received"
          type="receipt"
          rows={receipts}
        />


        <ReportSection
          title="Payments"
          subtitle="Money paid"
          type="payment"
          rows={payments}
        />

      </div>

    </div>
  );
};


/* ============================================================
   SUMMARY CARD
============================================================ */

const SummaryCard = ({
  label,
  value,
  icon,
  iconClass,
  valueClass,
}: any) => {

  return (

    <div
      className="
        rounded-xl
        border border-slate-200
        bg-white
        p-4
        shadow-sm
      "
    >

      <div
        className="
          flex
          items-center
          justify-between
          gap-2
        "
      >

        <span
          className="
            text-xs
            font-medium
            text-slate-500
          "
        >
          {label}
        </span>


        <span className={iconClass}>
          {icon}
        </span>

      </div>


      <p
        className={`
          mt-2
          text-lg
          font-bold
          ${valueClass}
        `}
      >
        {formatCurrency(value)}
      </p>

    </div>
  );
};


/* ============================================================
   REPORT SECTION
============================================================ */

const ReportSection = ({
  title,
  subtitle,
  type,
  rows,
}: any) => {

  const isReceipt =
    type === "receipt";


  return (

    <div
      className="
        overflow-hidden
        rounded-xl
        border border-slate-200
        bg-white
        shadow-sm
      "
    >

      {/* Header */}

      <div
        className={`
          flex
          items-center
          justify-between
          gap-3
          border-b
          px-4 py-3
          ${
            isReceipt
              ? "border-emerald-100 bg-emerald-50/70"
              : "border-red-100 bg-red-50/70"
          }
        `}
      >

        <div
          className="
            flex
            items-center
            gap-2.5
          "
        >

          <div
            className={`
              flex
              h-8 w-8
              items-center
              justify-center
              rounded-lg
              bg-white
              ${
                isReceipt
                  ? "text-emerald-600"
                  : "text-red-600"
              }
            `}
          >

            {isReceipt ? (
              <ArrowDownLeft
                className="h-4 w-4"
              />
            ) : (
              <ArrowUpRight
                className="h-4 w-4"
              />
            )}

          </div>


          <div>

            <h2
              className="
                text-sm
                font-semibold
                text-slate-800
              "
            >
              {title}
            </h2>


            <p
              className="
                text-[11px]
                text-slate-500
              "
            >
              {subtitle}
            </p>

          </div>

        </div>


        <span
          className="
            text-xs
            font-semibold
            text-slate-500
          "
        >
          {rows.length}{" "}
          {rows.length === 1
            ? "record"
            : "records"}
        </span>

      </div>


      {/* Body */}

      {rows.length === 0 ? (

        <div
          className="
            px-4 py-10
            text-center
          "
        >

          <FileText
            className="
              mx-auto
              h-7 w-7
              text-slate-300
            "
          />


          <p
            className="
              mt-2
              text-sm
              text-slate-500
            "
          >
            No {title.toLowerCase()} found
          </p>

        </div>

      ) : (

        <div className="divide-y divide-slate-100">

          {rows.map(
            (
              row: any,
              index: number
            ) => (

              <div
                key={
                  `${type}-${row.Purp_Id}-${index}`
                }
                className="
                  grid
                  grid-cols-[32px_minmax(0,1fr)_auto_auto]
                  items-center
                  gap-3
                  px-4 py-3
                  transition-colors
                  hover:bg-slate-50
                "
              >

                {/* Number */}

                <span
                  className="
                    text-xs
                    text-slate-400
                  "
                >
                  {index + 1}
                </span>


                {/* Purpose */}

                <div className="min-w-0">

                  <p
                    className="
                      truncate
                      text-sm
                      font-medium
                      text-slate-800
                    "
                  >
                    {row.Purpose ||
                      "N/A"}
                  </p>

                </div>


                {/* Cash */}

                <div className="text-right">

                  <p
                    className="
                      text-[9px]
                      uppercase
                      tracking-wide
                      text-slate-400
                    "
                  >
                    Cash
                  </p>

                  <p
                    className="
                      whitespace-nowrap
                      text-xs
                      font-semibold
                      text-slate-700
                    "
                  >
                    {formatCurrency(
                      row.Cash_Value
                    )}
                  </p>

                </div>


                {/* Bank */}

                <div className="text-right">

                  <p
                    className="
                      text-[9px]
                      uppercase
                      tracking-wide
                      text-slate-400
                    "
                  >
                    Bank
                  </p>

                  <p
                    className="
                      whitespace-nowrap
                      text-xs
                      font-semibold
                      text-slate-700
                    "
                  >
                    {formatCurrency(
                      row.Bank_Value
                    )}
                  </p>

                </div>

              </div>
            )
          )}

        </div>
      )}

    </div>
  );
};


export default ReceiptPaymentTable;