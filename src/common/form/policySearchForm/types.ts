export interface PaidData {
  Amount: number;
  Branch: string;
  Paid_Id: number;
  Paid_Date: string;
  Branch_Code: string;
  Collector_Code: string;
  Collector_Name: string;
}

export interface NomineeData {
  Age: string | null;
  Name: string;
  Relation: string | null;
}

export interface Pagination {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
}

export interface PolicyData {
  Policy_Id: number;
  Branch_Id: number;
  Branch_Name: string;
  Branch_Code: string;
  Type_Cd: number;
  Type_Name: string;
  Plan_Id: number;
  Plan_Name: string;
  Member_Id: number;
  Policy_No: string;
  Certificate_No: string;
  Collector_Id: number;
  Policy_Amount: string;
  Maturity_Amount: string;
  Policy_Date: string;
  Maturity_Date: string;
  Member_Code: string;
  Name: string;
  Mobile: string;
  Ref_Code: string;
  Ref_Name: string;
  Ref_Mobile: string;
  Paid_Data: PaidData[];
  nom_data: NomineeData[];
  joint_data: any[];
  Is_Premature?: number;
  Roi?: string;
}
