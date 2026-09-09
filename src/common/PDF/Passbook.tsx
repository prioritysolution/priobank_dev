"use client";

import { useEffect } from "react";

interface PayDetail {
  id: number;
  receipt_num: string;
  emi_number: number;
  policy_amount: number;
  paid_date: string;
}

interface Details {
  pd_id?: string;
  last_index?: number;
  last_page_index?: number;
  balance?: number;
}

interface PassbookProps {
  payDetails?: PayDetail[];
  details?: Details;
  bgImage?: string;
}

function indianNumberFormat(num: number): string {
  return new Intl.NumberFormat("en-IN").format(num);
}

export default function Passbook({
  payDetails = [],
  details = {},
  bgImage,
}: PassbookProps) {
  const rowsPerPage = 20;

  const markId = details?.pd_id ? Number(details.pd_id) : 0;
  const globalOffset = Number(details?.last_index || 0);
  const pagePrintedRows = Number(details?.last_page_index || 0);
  let runningBalance = Number(details?.balance || 0);

  // filter rows
  const filtered = payDetails.filter((row) => row.id > markId);

  // slice data
  const remainingRows = filtered.slice(globalOffset);
  const pageData = remainingRows.slice(0, rowsPerPage);

  useEffect(() => {
    window.print();
    setTimeout(() => {
      window.location.href = "/";
    }, 500);
  }, []);

  return (
    <div
      className="relative w-[8in] h-[7in] bg-cover bg-center font-sans text-[11px]"
      style={{
        backgroundImage: `url(data:image/jpeg;base64,${bgImage})`,
      }}
    >
      {/* TOP HALF */}
      <div className="absolute left-[29px] top-[67px] w-[calc(100%-60px)]">
        {Array.from({ length: 10 }).map((_, i) => {
          if (i < pagePrintedRows) {
            return (
              <div key={i} className="mb-[6px]">
                &nbsp;
              </div>
            );
          }

          const dataIndex = i - pagePrintedRows;

          if (pageData[dataIndex]) {
            const row = pageData[dataIndex];

            runningBalance += row.policy_amount || 0;

            const date = row.paid_date
              ? (() => {
                  try {
                    const date = new Date(row.paid_date);
                    return isNaN(date.getTime())
                      ? ""
                      : date.toLocaleDateString("en-GB");
                  } catch {
                    return "";
                  }
                })()
              : "";

            const particulars = `${row.receipt_num} - deposit against Installment ${row.emi_number}`;
            const credit = row.policy_amount
              ? indianNumberFormat(row.policy_amount)
              : "";

            return (
              <div key={i} className="mb-[6px] whitespace-nowrap">
                <span className="inline-block w-[80px]">{date}</span>
                <span className="inline-block w-[300px]">{particulars}</span>
                <span className="inline-block w-[90px] text-right font-mono">
                  {credit}
                </span>
                <span className="inline-block w-[90px] text-right font-mono"></span>
                <span className="inline-block w-[90px] ml-[30px] font-bold text-right font-mono">
                  {indianNumberFormat(runningBalance)}
                </span>
              </div>
            );
          }

          return (
            <div key={i} className="mb-[6px]">
              &nbsp;
            </div>
          );
        })}
      </div>

      {/* BOTTOM HALF */}
      <div className="absolute left-[29px] top-[405px] w-[calc(100%-60px)]">
        {Array.from({ length: 10 }).map((_, i) => {
          const index = i + 10;

          if (index < pagePrintedRows) {
            return (
              <div key={index} className="mb-[6px]">
                &nbsp;
              </div>
            );
          }

          const dataIndex = index - pagePrintedRows;

          if (pageData[dataIndex]) {
            const row = pageData[dataIndex];

            runningBalance += row.policy_amount || 0;

            const date = row.paid_date
              ? (() => {
                  try {
                    const date = new Date(row.paid_date);
                    return isNaN(date.getTime())
                      ? ""
                      : date.toLocaleDateString("en-GB");
                  } catch {
                    return "";
                  }
                })()
              : "";

            const particulars = `${row.receipt_num} - deposit against Installment ${row.emi_number}`;
            const credit = row.policy_amount
              ? indianNumberFormat(row.policy_amount)
              : "";

            return (
              <div key={index} className="mb-[6px] whitespace-nowrap">
                <span className="inline-block w-[80px]">{date}</span>
                <span className="inline-block w-[300px]">{particulars}</span>
                <span className="inline-block w-[90px] text-right font-mono">
                  {credit}
                </span>
                <span className="inline-block w-[90px] text-right font-mono"></span>
                <span className="inline-block w-[90px] ml-[30px] font-bold text-right font-mono">
                  {indianNumberFormat(runningBalance)}
                </span>
              </div>
            );
          }

          return (
            <div key={index} className="mb-[6px]">
              &nbsp;
            </div>
          );
        })}
      </div>
    </div>
  );
}
