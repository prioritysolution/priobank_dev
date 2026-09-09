"use client";

import { useEffect } from "react";

interface PolicyDetails {
  policy_no?: string;
  polDuration?: number;
  polDurationType?: string;
  polDate?: string;
  polMatDate?: string;
  polPlan?: string;
  polAmount?: number;
  memCode?: string;
}

interface PolicyPrintProps {
  policyDetails?: PolicyDetails;
  bgImage?: string;
}

function indianNumberFormat(num: number): string {
  return new Intl.NumberFormat("en-IN").format(num);
}

export default function PolicyPrint({
  policyDetails = {},
  bgImage,
}: PolicyPrintProps) {
  const policyNumber = policyDetails?.policy_no || "---";
  const tenure = `${policyDetails?.polDuration || ""} ${policyDetails?.polDurationType || ""}`;
  const policyDate = policyDetails?.polDate
    ? (() => {
        try {
          const date = new Date(policyDetails.polDate);
          return isNaN(date.getTime())
            ? "---"
            : date.toLocaleDateString("en-GB");
        } catch {
          return "---";
        }
      })()
    : "---";
  const maturityDate = policyDetails?.polMatDate
    ? (() => {
        try {
          const date = new Date(policyDetails.polMatDate);
          return isNaN(date.getTime())
            ? "---"
            : date.toLocaleDateString("en-GB");
        } catch {
          return "---";
        }
      })()
    : "---";
  const planName = policyDetails?.polPlan || "---";
  const policyAmt = policyDetails?.polAmount
    ? indianNumberFormat(policyDetails.polAmount)
    : "0";
  const memCode = policyDetails?.memCode || "---";

  useEffect(() => {
    window.print();
    setTimeout(() => {
      window.location.href = "/";
    }, 500);
  }, []);

  return (
    <div
      className="w-full h-screen bg-no-repeat bg-center bg-cover font-sans text-[11px] font-bold"
      style={{
        backgroundImage: `url(${bgImage})`,
      }}
    >
      {/* Container */}
      <div className="text-black">
        {/* TOP BAR */}
        <div className="mt-[52px] w-full">
          <span className="inline-block ml-[105px]">{policyNumber}</span>

          <span className="inline-block ml-[323px]">{policyDate}</span>
        </div>

        {/* SCHEME BAR */}
        <div className="mt-[20px] w-full tracking-[1px]">
          <span className="inline-block ml-[90px] min-w-[180px] whitespace-nowrap">
            {planName}
          </span>

          <span className="inline-block min-w-[120px] text-right">
            {policyAmt}
          </span>

          <span className="inline-block ml-[170px] min-w-[110px] text-center">
            {maturityDate}
          </span>
        </div>

        {/* BOTTOM BAR */}
        <div className="mt-[23px] w-full tracking-[1px]">
          <span className="inline-block ml-[130px] min-w-[180px] whitespace-nowrap">
            {memCode}
          </span>

          <span className="inline-block ml-[92px] min-w-[120px] text-right">
            {tenure}
          </span>
        </div>
      </div>
    </div>
  );
}
