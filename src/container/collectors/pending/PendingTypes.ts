import { Dispatch, SetStateAction } from "react";

export interface membersPendingComponentProps {
  form: any;
  onSubmit: any;
  updateCollectorProfileApiCall: any;
  deleteCollectorApiCall: (row: CollectorRow) => Promise<boolean>;
  approveRejectApiCall: any;
  showSuccessMessage: string;
  openSuccessMessage: boolean;
  setOpenSuccessMessage: Dispatch<SetStateAction<boolean>>;
  loading: boolean;
  loadingUpdate: boolean;
  orgBranchId?: number | null;
}

export interface PendingFormProps {
  form: any;
  onSubmit: any;
}

// ─── memberTypes.ts ───────────────────────────────────────────────────────────

export interface CollectorRow {
  Assoc_Id: number;
  Branch_Id: number;
  Rank_Id: number;
  Org_Br_Name: string;
  Br_Code: string;
  Coll_Code: string;
  Member_Code: string;
  Join_Rank: string;
  Name: string;
  Mobile: string;
  EMail: string;
  Ref_Id: number;
  Agent_Name: string;
  Agent_Code: string;
  Adm_Date: string;
  Mem_Fees: number | null;
  Join_Fees: number | null;
  Guardian_Name: string;
  Village: string | null;
  PO: string | null;
  Dist_Cd: number;
  State_Cd: number;
  PIN: string | null;
  DoB: string;
  Age: string | null;
  Gender: string | number;
  Occupation: string;
  Annual_Income: string | null;
  PAN_No: string | null;
  Aadhaar_No: string | null;
  Nominee_Name: string;
  Relation_Cd: number | null;
  Nominee_Mobile: string | null;
  Bank_IFSC: string;
  Bank_Name: string;
  Bank_Branch: string;
  Holder_Name: string;
  Account_No: string | null;
  paid_mode?: string;
  ref_no?: string;
  [key: string]: any;
}

export const fmt = (v: string) =>
  v
    ? new Date(v).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

export const initials = (name: string) =>
  name
    ? name
        .split(" ")
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
    : "?";

export const avatarBg = (name: string) => {
  const palette = [
    "bg-rose-100 text-rose-700",
    "bg-amber-100 text-amber-700",
    "bg-emerald-100 text-emerald-700",
    "bg-sky-100 text-sky-700",
    "bg-violet-100 text-violet-700",
    "bg-teal-100 text-teal-700",
    "bg-fuchsia-100 text-fuchsia-700",
    "bg-orange-100 text-orange-700",
  ];
  let h = 0;
  for (let i = 0; i < name.length; i++)
    h = (h * 31 + name.charCodeAt(i)) & 0xff;
  return palette[h % palette.length];
};
