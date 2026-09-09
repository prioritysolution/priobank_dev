// ─── Types for New User Table ─────────────────────────────────────────────────────

export interface NewUserRow {
  User_Id: number | null;
  Branch_Id: number | null;
  Emp_Id: number | null;
  User_Name: string | null;
  UGrp_Id: number | null;
  UGrp_Name: string | null;
  Emp_Name: string | null;
  Branch_Name?: string | null;
  Is_Active?: number | null;
}

