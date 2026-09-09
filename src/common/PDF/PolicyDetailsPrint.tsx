"use client";

import { useEffect } from "react";

interface PolicyDetails {
  polDuration?: number;
  polDurationType?: string;
  polMatDate?: string;
  polAmount?: number;
  polMaturity?: number;
  memName?: string;
  dob?: string;
  memFather?: string;
  address?: string;
  memMobile?: string;
}

interface Nominee {
  name?: string;
  relation?: string;
}

interface Details {
  passbook_num?: string;
}

interface PolicyDetailsPrintProps {
  policyDetails?: PolicyDetails;
  nominee?: Nominee;
  details?: Details;
  bgImage?: string;
}

function indianNumberFormat(num: number): string {
  return new Intl.NumberFormat("en-IN").format(num);
}

export default function PolicyDetailsPrint({
  policyDetails = {},
  nominee = {},
  details = {},
  bgImage,
}: PolicyDetailsPrintProps) {
  const tenure = `${policyDetails?.polDuration || ""} ${
    policyDetails?.polDurationType || ""
  }`;

  const maturityDate = policyDetails?.polMatDate
    ? (() => {
        try {
          const date = new Date(policyDetails.polMatDate);
          return isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-GB");
        } catch {
          return "";
        }
      })()
    : "";

  const month = policyDetails?.polDuration || 0;

  const policyAmt = policyDetails?.polAmount
    ? indianNumberFormat(policyDetails.polAmount)
    : "0";

  const principal =
    policyDetails?.polAmount && policyDetails?.polDuration
      ? policyDetails.polAmount * policyDetails.polDuration
      : 0;

  const maturity = policyDetails?.polMaturity || 0;
  const interest = maturity - principal;

  const principalAmt = indianNumberFormat(principal);
  const interestAmt = indianNumberFormat(interest);
  const maturityAmt = indianNumberFormat(maturity);

  const applicationNumber = "---";
  const passbookNumber = details?.passbook_num || "---";

  const name = policyDetails?.memName || "---";
  const moi = "---";

  const dob = policyDetails?.dob
    ? (() => {
        try {
          const date = new Date(policyDetails.dob);
          return isNaN(date.getTime())
            ? "---"
            : date.toLocaleDateString("en-GB");
        } catch {
          return "---";
        }
      })()
    : "---";

  let age = "---";
  if (policyDetails?.dob) {
    try {
      const birth = new Date(policyDetails.dob);
      if (!isNaN(birth.getTime())) {
        const today = new Date();
        let calculatedAge = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();

        if (
          monthDiff < 0 ||
          (monthDiff === 0 && today.getDate() < birth.getDate())
        ) {
          calculatedAge--;
        }

        age = calculatedAge.toString();
      }
    } catch {
      // Keep age as "---" if date parsing fails
    }
  }

  const fatherName = policyDetails?.memFather || "---";
  const address = policyDetails?.address || "---";
  const mobile = policyDetails?.memMobile || "---";

  const nomineeName = nominee?.name || "---";
  const nomineeRelation = nominee?.relation || "---";

  useEffect(() => {
    window.print();
    setTimeout(() => {
      window.location.href = "/";
    }, 500);
  }, []);

  return (
    <div
      className="w-[8in] h-[9in] bg-no-repeat bg-center bg-cover font-bold text-[11px]"
      style={{
        backgroundImage: `url(data:image/jpeg;base64,${bgImage})`,
      }}
    >
      {/* FIRST SECTION */}
      <div className="ml-[60px] mt-[42px] tracking-[1px]">
        <div className="ml-[60px] mt-[45px]">{tenure}</div>

        <div className="ml-[60px] mt-[9px]">{maturityDate}</div>

        <div className="mt-[75px]">
          <span className="ml-[40px]">{month}</span>
          <span className="ml-[70px]">{policyAmt}</span>
          <span className="ml-[80px]">{principalAmt}</span>
          <span className="ml-[85px]">{interestAmt}</span>
          <span className="ml-[90px]">{maturityAmt}</span>
        </div>
      </div>

      {/* SECOND SECTION */}
      <div className="ml-[37px] mt-[40px] tracking-[1px]">
        {/* TOP BAR */}
        <div className="mt-[140px]">
          <span className="ml-[79px]">{applicationNumber}</span>
          <span className="ml-[495px]">{passbookNumber}</span>
        </div>

        {/* NAME */}
        <div className="mt-[71px] ml-[170px] uppercase">{name}</div>

        {/* MOI */}
        <div className="mt-[13px] ml-[110px] uppercase">{moi}</div>

        {/* DOB + AGE */}
        <div className="mt-[14px]">
          <span className="ml-[75px]">{dob}</span>
          <span className="ml-[225px]">{age}</span>
        </div>

        {/* FATHER */}
        <div className="mt-[17px] ml-[145px] uppercase">{fatherName}</div>

        {/* ADDRESS */}
        <div className="mt-[16px] ml-[48px] uppercase">{address}</div>

        {/* MOBILE */}
        <div className="mt-[13px] ml-[162px]">{mobile}</div>

        {/* NOMINEE */}
        <div className="mt-[38px]">
          <span className="ml-[31px] uppercase">{nomineeName}</span>
          <span className="ml-[285px] uppercase">{nomineeRelation}</span>
        </div>
      </div>
    </div>
  );
}
