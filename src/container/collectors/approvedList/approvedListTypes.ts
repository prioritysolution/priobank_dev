import { Dispatch, SetStateAction } from "react";
import { format, isValid, parse } from "date-fns";

export interface membersPendingComponentProps {
  form: any;
  onSubmit: any;
  updateMemberProfileApiCall: any;
  approveRejectApiCall: any;
  showSuccessMessage: string;
  openSuccessMessage: boolean;
  setOpenSuccessMessage: Dispatch<SetStateAction<boolean>>;
}

export interface PendingFormProps {
  form: any;
  onSubmit: any;
}

// ─── memberTypes.ts ───────────────────────────────────────────────────────────

export interface MemberRow {
  Assoc_Id: number;
  Branch_Id: number;
  Org_Br_Name: string;
  Br_Code: string;
  Member_Code?: string;
  Coll_Code?: string;
  Name: string;
  Mobile: string;
  EMail?: string;
  Ref_Id?: number | null;
  Agent_Name?: string | null;
  Agent_Code?: string | null;
  Adm_Date: string;
  Mem_Fees?: number | null;
  Guardian_Name?: string;
  DoB?: string;
  Gender?: string;
  Occupation?: string;
  Annual_Income?: string | null;
  PAN_No?: string | null;
  Aadhaar_No?: string | null;
  Nominee_Name?: string;
  Nominee_Mobile?: string | null;
  Bank_IFSC?: string;
  Bank_Name?: string;
  Bank_Branch?: string;
  Holder_Name?: string;
  Account_No?: string | null;
  ind_Code?: string | null;
  Ind_Name?: string | null;
}

export interface CollectReceiptDetail {
  Id?: number;
  Rec_Type?: number | string;
  Rec_Type_Name?: string;
  Date?: string;
  Name?: string;
  Rank?: string | null;
  Br_Add?: string;
  Mobile?: string | null;
  Rec_No?: string;
  Br_Code?: string;
  Agent_Code?: string | null;
  Dep_Branch?: string;
  Member_Code?: string;
  Particular_Data?: Array<Record<string, unknown>>;
  Amount?: number | string;
  Pay_Mode?: string;
  Remarks?: string;
  Status?: string;
  [key: string]: unknown;
}

export type ReceiptOption = Record<string, unknown>;

export type ReceiptStatus = "Approved" | "Pending" | "";

export interface ReceiptChoice {
  id: number;
  label: string;
  kind: "member" | "collector";
  recNo: string;
  date: string;
  amount: number;
  status: ReceiptStatus;
}

export const getReceiptStatus = (
  src?: Record<string, unknown> | null,
): ReceiptStatus => {
  if (!src) return "";
  const raw =
    src.status ??
    src.Status ??
    src.Approval_Status ??
    src.approval_status ??
    src.Rec_Status ??
    src.is_approved ??
    src.Is_Approved ??
    src.approved;
  if (raw === true || raw === 1) return "Approved";
  if (raw === false || raw === 0) return "Pending";
  const s = String(raw ?? "").toLowerCase();
  if (s.includes("pend")) return "Pending";
  if (s.includes("approv")) return "Approved";
  return "";
};

export const getReceiptAmount = (receipt?: CollectReceiptDetail | null) => {
  const amount = Number(receipt?.Amount);
  return Number.isFinite(amount) ? amount : 0;
};

const RECEIPT_DATE_FORMATS = ["yyyy-MM-dd", "dd-MM-yyyy", "dd/MM/yyyy"];

export const formatReceiptDate = (value?: string | null) => {
  if (!value) return "";
  const day = String(value).slice(0, 10);
  for (const pattern of RECEIPT_DATE_FORMATS) {
    const parsed = parse(day, pattern, new Date(2000, 0, 1, 12));
    if (isValid(parsed)) return format(parsed, "dd MMM yyyy");
  }
  return String(value);
};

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
