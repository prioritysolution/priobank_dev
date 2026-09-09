export interface Pagination {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
}

export interface MemberRow {
  Assoc_Id: number;
  Branch_Id: number;
  Org_Br_Name: string;
  Br_Code: string;
  Member_Code: string;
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
}

// Using MemberRow as PolicyData for compatibility with the reducer
export type PolicyData = MemberRow;
